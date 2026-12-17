import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";
import type { Session } from "@supabase/supabase-js";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";
import Constants from "expo-constants";
import { supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80";

export type UserRole = "super_admin" | "admin" | "user";

type AuthResult = {
  error: string | null;
  needsEmailConfirmation?: boolean;
};

type AuthContextType = {
  isReady: boolean;
  isLoggedIn: boolean;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  userPhone: string | null;
  userRole: UserRole;
  isSuperAdmin: boolean;
  isAdminOrAbove: boolean;
  avatarUri: string;
  login: (identifier?: string, customName?: string, phone?: string) => void;
  loginWithEmail: (email: string, password: string) => Promise<AuthResult>;
  loginWithGoogle: () => Promise<AuthResult>;
  registerWithEmail: (params: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<AuthResult>;
  updateProfile: (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let cachedIp: string | null = null;

async function getClientIp(): Promise<string | null> {
  if (cachedIp) return cachedIp;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const json = await res.json();
    if (typeof json?.ip === "string") {
      cachedIp = json.ip;
      return cachedIp;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeAudit(params: {
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  description: string;
}) {
  try {
    const ip = await getClientIp();
    await supabase.from("audit_logs").insert({
      actor_id: params.actorId ?? null,
      actor_name: params.actorName ?? null,
      actor_email: params.actorEmail ?? null,
      actor_role: params.actorRole ?? "user",
      action: params.action,
      target_type: "auth",
      description: params.description,
      ip_address: ip,
    });
  } catch {
    // Abaikan jika gagal agar alur auth tidak terganggu
  }
}

function formatNameFromIdentifier(identifier: string): string {
  const clean = identifier.trim();
  if (!clean) return "Pengguna AntriYuk";

  const prefix = clean.includes("@") ? clean.split("@")[0] : clean;
  const words = prefix
    .replace(/[._-]+/g, " ")
    .replace(/\d+/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "Pengguna AntriYuk";

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau password salah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Cek kotak masuk email Anda atau matikan 'Confirm email' di Supabase.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
  }
  if (lower.includes("password should be at least")) {
    return "Password minimal 6 karakter.";
  }
  if (lower.includes("unable to validate email address")) {
    return "Format email tidak valid.";
  }
  return message;
}

function extractParamsFromUrl(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const queryIndex = url.indexOf("?");
  const hashIndex = url.indexOf("#");

  const queryPart =
    queryIndex !== -1
      ? url.slice(queryIndex + 1, hashIndex !== -1 ? hashIndex : undefined)
      : "";
  const hashPart = hashIndex !== -1 ? url.slice(hashIndex + 1) : "";

  for (const part of [queryPart, hashPart]) {
    if (!part) continue;
    for (const pair of part.split("&")) {
      const [rawKey, rawValue] = pair.split("=");
      if (rawKey && rawValue !== undefined) {
        params[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue);
      }
    }
  }

  return params;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("user");
  const [avatarUri, setAvatarUri] = useState<string>(DEFAULT_AVATAR);

  const isSuperAdmin = userRole === "super_admin";
  const isAdminOrAbove = userRole === "super_admin" || userRole === "admin";

  const applySupabaseSession = async (session: Session | null) => {
    if (!session?.user) return;

    const user = session.user;
    setIsLoggedIn(true);
    setUserId(user.id);
    setUserEmail(user.email ?? null);

    const meta = user.user_metadata ?? {};
    const metaName =
      typeof meta.name === "string"
        ? meta.name
        : typeof meta.full_name === "string"
          ? meta.full_name
          : undefined;
    const metaPhone = typeof meta.phone === "string" ? meta.phone : undefined;
    const metaAvatar =
      typeof meta.avatar_url === "string"
        ? meta.avatar_url
        : typeof meta.picture === "string"
          ? meta.picture
          : undefined;

    setUserName(
      metaName || formatNameFromIdentifier(user.email || "Pengguna AntriYuk"),
    );
    setUserPhone(metaPhone || null);
    if (metaAvatar) setAvatarUri(metaAvatar);

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, email, phone, avatar_url, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        if (profile.name) setUserName(profile.name);
        if (profile.email) setUserEmail(profile.email);
        if (profile.phone !== undefined) setUserPhone(profile.phone);
        if (profile.avatar_url) setAvatarUri(profile.avatar_url);
        if (
          profile.role === "super_admin" ||
          profile.role === "admin" ||
          profile.role === "user"
        ) {
          setUserRole(profile.role);
        }
      }
    } catch {
      // Abaikan jika tabel profiles belum tersedia
    }
  };

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        if (data.session) {
          await applySupabaseSession(data.session);
        }
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        void applySupabaseSession(session);
      } else {
        setIsLoggedIn(false);
        setUserId(null);
        setUserEmail(null);
        setUserName(null);
        setUserPhone(null);
        setUserRole("user");
        setAvatarUri(DEFAULT_AVATAR);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = (identifier?: string, customName?: string, phone?: string) => {
    const trimmed = identifier?.trim() || "pengguna@antriyuk.id";
    setIsLoggedIn(true);
    setUserId(null);
    setUserEmail(trimmed);
    setUserName(customName?.trim() || formatNameFromIdentifier(trimmed));
    setUserPhone(phone?.trim() || null);
    setUserRole("user");
  };

  const loginWithEmail = async (
    email: string,
    password: string,
  ): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) return { error: translateAuthError(error.message) };

    if (data.session) {
      await applySupabaseSession(data.session);
      void writeAudit({
        actorId: data.session.user.id,
        actorEmail: data.session.user.email,
        action: "login",
        description: `Login email: ${data.session.user.email}`,
      });
    }

    return { error: null };
  };

  const loginWithGoogle = async (): Promise<AuthResult> => {
    if (Platform.OS === "web") {
      const redirectTo = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) return { error: translateAuthError(error.message) };
      return { error: null };
    }

    const hostUri =
      Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
    const scheme = hostUri?.includes("on.expo.app") ? "exps" : "exp";
    const redirectTo = hostUri ? `${scheme}://${hostUri}` : makeRedirectUri();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, skipBrowserRedirect: true },
    });

    if (error || !data?.url) {
      return {
        error: translateAuthError(
          error?.message || "Gagal memulai login Google.",
        ),
      };
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== "success" || !result.url) {
      return { error: null };
    }

    const params = extractParamsFromUrl(result.url);
    if (params.error_description || params.error) {
      return { error: params.error_description || params.error };
    }

    if (params.code) {
      const { data: sessionData, error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(params.code);
      if (exchangeError) {
        return { error: translateAuthError(exchangeError.message) };
      }
      if (sessionData.session) {
        await applySupabaseSession(sessionData.session);
        void writeAudit({
          actorId: sessionData.session.user.id,
          actorEmail: sessionData.session.user.email,
          action: "login_google",
          description: `Login Google: ${sessionData.session.user.email}`,
        });
      }
      return { error: null };
    }

    if (params.access_token && params.refresh_token) {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.setSession({
          access_token: params.access_token,
          refresh_token: params.refresh_token,
        });
      if (sessionError) {
        return { error: translateAuthError(sessionError.message) };
      }
      if (sessionData.session) {
        await applySupabaseSession(sessionData.session);
        void writeAudit({
          actorId: sessionData.session.user.id,
          actorEmail: sessionData.session.user.email,
          action: "login_google",
          description: `Login Google: ${sessionData.session.user.email}`,
        });
      }
      return { error: null };
    }

    return { error: "Sesi login Google tidak ditemukan. Coba lagi." };
  };

  const registerWithEmail = async ({
    name,
    email,
    phone,
    password,
  }: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<AuthResult> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone?.trim() || null;

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { name: cleanName, phone: cleanPhone } },
    });

    if (error) return { error: translateAuthError(error.message) };

    void writeAudit({
      actorId: data.user?.id,
      actorName: cleanName,
      actorEmail: cleanEmail,
      action: "register",
      description: `Registrasi akun baru: ${cleanEmail}`,
    });

    if (!data.session) {
      return { error: null, needsEmailConfirmation: true };
    }

    await applySupabaseSession(data.session);
    return { error: null, needsEmailConfirmation: false };
  };

  const updateProfile = async (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  }) => {
    const nextName = data.name !== undefined ? data.name.trim() : undefined;
    const nextEmail = data.email !== undefined ? data.email.trim() : undefined;
    const nextPhone =
      data.phone !== undefined ? data.phone.trim() || null : undefined;
    const nextAvatar = data.avatar !== undefined ? data.avatar : undefined;

    if (nextName !== undefined) setUserName(nextName);
    if (nextEmail !== undefined) setUserEmail(nextEmail);
    if (nextPhone !== undefined) setUserPhone(nextPhone);
    if (nextAvatar !== undefined) setAvatarUri(nextAvatar);

    if (userId) {
      const updates: Record<string, string | null> = {};
      if (nextName !== undefined) updates.name = nextName;
      if (nextEmail !== undefined) updates.email = nextEmail;
      if (nextPhone !== undefined) updates.phone = nextPhone;
      if (nextAvatar !== undefined) updates.avatar_url = nextAvatar;

      if (Object.keys(updates).length > 0) {
        await supabase.from("profiles").update(updates).eq("id", userId);
      }
    }
  };

  const logout = async () => {
    if (userId) {
      void writeAudit({
        actorId: userId,
        actorName: userName,
        actorEmail: userEmail,
        actorRole: userRole,
        action: "logout",
        description: `Logout: ${userEmail || userName}`,
      });
    }
    try {
      await supabase.auth.signOut();
    } finally {
      setIsLoggedIn(false);
      setUserId(null);
      setUserEmail(null);
      setUserName(null);
      setUserPhone(null);
      setUserRole("user");
      setAvatarUri(DEFAULT_AVATAR);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isReady,
        isLoggedIn,
        userId,
        userEmail,
        userName,
        userPhone,
        userRole,
        isSuperAdmin,
        isAdminOrAbove,
        avatarUri,
        login,
        loginWithEmail,
        loginWithGoogle,
        registerWithEmail,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}
