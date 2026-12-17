import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, commonStyles } from "../styles/theme";
import { useAuth } from "../context/AuthContext";
import { GoogleIcon } from "../components/GoogleIcon";

export default function LoginScreen() {
  const router = useRouter();
  const { isLoggedIn, login, loginWithEmail, loginWithGoogle } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focused, setFocused] = useState<"identifier" | "password" | null>(
    null,
  );

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/(tabs)/home");
    }
  }, [isLoggedIn, router]);

  const notify = (title: string, message: string) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLogin = async () => {
    setErrorMsg(null);
    const trimmed = identifier.trim();
    if (!trimmed || !password.trim()) {
      const msg = "Masukkan email atau nomor HP dan password.";
      setErrorMsg(msg);
      notify("Lengkapi data", msg);
      return;
    }

    const isPhoneOnly = /^[+\d][\d\s-]{6,}$/.test(trimmed);
    if (isPhoneOnly) {
      login("pengguna@antriyuk.id", "Pengguna AntriYuk", trimmed);
      router.replace("/(tabs)/home");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginWithEmail(trimmed, password);
      if (result.error) {
        setErrorMsg(result.error);
        notify("Gagal Masuk", result.error);
        return;
      }

      router.replace("/(tabs)/home");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const result = await loginWithGoogle();
      if (result.error) {
        setErrorMsg(result.error);
        notify("Gagal Masuk dengan Google", result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen} edges={["top"]}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            commonStyles.container,
            { flexGrow: 1, justifyContent: "center" },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{ color: "#FFFFFF", fontSize: 19, fontWeight: "800" }}
              >
                A
              </Text>
            </View>
            <Text
              style={{
                color: colors.primary,
                fontSize: 26,
                fontWeight: "800",
                letterSpacing: -0.4,
              }}
            >
              AntriYuk
            </Text>
          </View>
          <Text
            style={[commonStyles.cardText, { marginTop: 6, marginBottom: 24 }]}
          >
            Antrean lebih mudah, waktu lebih berarti.
          </Text>

          <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text }}>
            Masuk ke akun Anda
          </Text>
          <Text style={commonStyles.subtitle}>
            Nikmati kemudahan mengambil antrean dan mengelola layanan.
          </Text>

          {errorMsg ? (
            <View
              style={{
                backgroundColor: "#FEF2F2",
                borderWidth: 1,
                borderColor: "#FECACA",
                borderRadius: 10,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <Text style={{ color: "#B91C1C", fontSize: 13 }}>{errorMsg}</Text>
            </View>
          ) : null}

          <View style={{ gap: 12 }}>
            <TextInput
              value={identifier}
              onChangeText={setIdentifier}
              onFocus={() => setFocused("identifier")}
              onBlur={() => setFocused(null)}
              placeholder="Email atau Nomor HP"
              placeholderTextColor={colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
              style={[
                commonStyles.input,
                focused === "identifier" && { borderColor: colors.primary },
              ]}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused(null)}
              placeholder="Password"
              placeholderTextColor={colors.textLight}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
              style={[
                commonStyles.input,
                focused === "password" && { borderColor: colors.primary },
              ]}
            />

            <Pressable
              style={[commonStyles.button, isSubmitting && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={isSubmitting}
            >
              <Text style={commonStyles.buttonText}>
                {isSubmitting ? "Memproses..." : "Masuk"}
              </Text>
            </Pressable>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 18,
            }}
          >
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.border }}
            />
            <Text
              style={{
                marginHorizontal: 12,
                color: colors.textLight,
                fontSize: 12,
              }}
            >
              atau
            </Text>
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.border }}
            />
          </View>

          <Pressable
            style={[
              commonStyles.secondaryButton,
              {
                marginTop: 0,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                opacity: isSubmitting ? 0.7 : 1,
              },
            ]}
            onPress={handleGoogleLogin}
            disabled={isSubmitting}
          >
            <GoogleIcon size={19} />
            <Text style={commonStyles.secondaryButtonText}>
              {isSubmitting ? "Menghubungkan..." : "Masuk dengan Google"}
            </Text>
          </Pressable>

          <Pressable
            style={{ marginTop: 22, alignItems: "center" }}
            onPress={() => router.push("/register")}
            disabled={isSubmitting}
          >
            <Text style={commonStyles.cardText}>
              Belum punya akun?{" "}
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                Daftar
              </Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
