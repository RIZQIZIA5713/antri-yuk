import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Platform,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { colors, commonStyles } from "../styles/theme";
import { useAuth, type UserRole } from "../context/AuthContext";
import {
  clearAuditLogsSuperAdmin,
  createPlaceWithService,
  deleteAuditLogSuperAdmin,
  deleteQueueTicket,
  fetchAllProfiles,
  fetchAllQueuesAdmin,
  fetchAuditLogs,
  fetchPlacesWithServices,
  togglePlaceOpen,
  updateQueueStatusAdmin,
  updateUserRoleSuperAdmin,
  type AuditLogRecord,
  type ProfileRecord,
} from "../services/antriyukApi";
import type { PlaceItem } from "../data/places";
import type { Queue, QueueStatus } from "../data/queues";

type AdminTab = "ringkasan" | "antrean" | "tempat" | "pengguna" | "audit";

type QueueWithUser = Queue & { userName?: string; userEmail?: string };

const ROLE_BADGE: Record<string, { bg: string; text: string; label: string }> = {
  super_admin: { bg: "#263B28", text: "#FFFFFF", label: "SUPER ADMIN" },
  admin: { bg: "#DBEAFE", text: "#1E40AF", label: "ADMIN" },
  user: { bg: "#F3ECD8", text: "#526054", label: "USER" },
};

export default function SuperAdminScreen() {
  const router = useRouter();
  const { userId, userEmail, userRole, isSuperAdmin, isAdminOrAbove } = useAuth();
  const [tab, setTab] = useState<AdminTab>("ringkasan");
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [queues, setQueues] = useState<QueueWithUser[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [busyId, setBusyId] = useState<string | number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form tambah tempat & layanan
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newCategory, setNewCategory] = useState("Kesehatan");
  const [newAddress, setNewAddress] = useState("");
  const [newHours, setNewHours] = useState("08.00 - 17.00 WIB");
  const [newServiceName, setNewServiceName] = useState("");
  const [newPrefix, setNewPrefix] = useState("A");

  useEffect(() => {
    if (!isAdminOrAbove) {
      router.replace("/(tabs)/profile");
    }
  }, [isAdminOrAbove, router]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [pList, placeList, qList] = await Promise.all([
        fetchAllProfiles(),
        fetchPlacesWithServices(),
        fetchAllQueuesAdmin(),
      ]);
      setProfiles(pList);
      setPlaces(placeList);
      setQueues(qList);

      if (isSuperAdmin) {
        const lList = await fetchAuditLogs();
        setLogs(lList);
      } else {
        setLogs([]);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal memuat data panel.");
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useFocusEffect(
    useCallback(() => {
      if (isAdminOrAbove) {
        void loadAll();
      }
    }, [isAdminOrAbove, loadAll]),
  );

  const notify = (title: string, msg: string) => {
    if (Platform.OS === "web") window.alert(`${title}\n\n${msg}`);
    else Alert.alert(title, msg);
  };

  const confirmAction = (title: string, msg: string, onYes: () => void) => {
    if (Platform.OS === "web") {
      if (window.confirm(msg)) onYes();
      return;
    }
    Alert.alert(title, msg, [
      { text: "Batal", style: "cancel" },
      { text: "Lanjutkan", style: "destructive", onPress: onYes },
    ]);
  };

  const actor = { id: userId, email: userEmail, role: userRole };

  const handleQueueStatus = async (q: QueueWithUser, status: QueueStatus) => {
    setBusyId(`q-${q.id}`);
    try {
      await updateQueueStatusAdmin(q.id, status, actor);
      setQueues((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? {
                ...item,
                status,
                position: status === "Dipanggil" ? 1 : status === "Selesai" || status === "Dibatalkan" ? 0 : item.position,
              }
            : item,
        ),
      );
      if (isSuperAdmin) setLogs(await fetchAuditLogs());
    } catch (err: any) {
      notify("Gagal", err?.message || "Gagal mengubah status antrean.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteQueue = (q: QueueWithUser) => {
    confirmAction(
      "Hapus Tiket",
      `Hapus permanen tiket ${q.number} (${q.placeName}) dari database?`,
      async () => {
        setBusyId(`qd-${q.id}`);
        try {
          await deleteQueueTicket(q.id);
          setQueues((prev) => prev.filter((item) => item.id !== q.id));
          if (isSuperAdmin) setLogs(await fetchAuditLogs());
        } catch (err: any) {
          notify("Gagal Hapus", err?.message || "Gagal menghapus tiket.");
        } finally {
          setBusyId(null);
        }
      },
    );
  };

  const handleTogglePlace = async (p: PlaceItem) => {
    setBusyId(`p-${p.id}`);
    try {
      await togglePlaceOpen(String(p.id), !p.isOpen, actor);
      setPlaces((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, isOpen: !item.isOpen } : item,
        ),
      );
      if (isSuperAdmin) setLogs(await fetchAuditLogs());
    } catch (err: any) {
      notify("Gagal", err?.message || "Gagal mengubah status tempat.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreatePlace = async () => {
    if (!newPlaceName.trim() || !newAddress.trim() || !newServiceName.trim()) {
      notify("Lengkapi Form", "Nama tempat, alamat, dan nama layanan wajib diisi.");
      return;
    }
    setBusyId("create-place");
    try {
      await createPlaceWithService({
        name: newPlaceName,
        category: newCategory,
        address: newAddress,
        hours: newHours,
        serviceName: newServiceName,
        prefix: newPrefix,
        actor,
      });
      setNewPlaceName("");
      setNewAddress("");
      setNewServiceName("");
      setNewPrefix("A");
      await loadAll();
      notify("Berhasil", "Tempat pelayanan & layanan baru berhasil ditambahkan.");
    } catch (err: any) {
      notify("Gagal", err?.message || "Gagal menambah tempat pelayanan.");
    } finally {
      setBusyId(null);
    }
  };

  const handleChangeRole = async (target: ProfileRecord, newRole: UserRole) => {
    if (!isSuperAdmin || target.role === newRole) return;
    setBusyId(target.id);
    try {
      const updated = await updateUserRoleSuperAdmin(target.id, newRole);
      setProfiles((prev) =>
        prev.map((p) => (p.id === target.id ? { ...p, role: updated.role } : p)),
      );
      setLogs(await fetchAuditLogs());
      notify(
        "Role Diperbarui",
        `${target.email || target.name} sekarang memiliki role ${newRole.toUpperCase()}.`,
      );
    } catch (err: any) {
      notify("Gagal", err?.message || "Tidak dapat mengubah role.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLog = (logId: number) => {
    if (!isSuperAdmin) return;
    confirmAction("Hapus Audit Log", `Hapus permanen catatan audit #${logId}?`, async () => {
      setBusyId(`l-${logId}`);
      try {
        await deleteAuditLogSuperAdmin(logId);
        setLogs((prev) => prev.filter((l) => l.id !== logId));
      } catch (err: any) {
        notify("Gagal Hapus", err?.message || "Gagal menghapus audit log.");
      } finally {
        setBusyId(null);
      }
    });
  };

  const handleClearLogs = () => {
    if (!isSuperAdmin || logs.length === 0) return;
    confirmAction(
      "Bersihkan Audit Log",
      "Hapus SEMUA catatan audit log secara permanen?",
      async () => {
        setBusyId("clear");
        try {
          await clearAuditLogsSuperAdmin();
          setLogs([]);
        } catch (err: any) {
          notify("Gagal", err?.message || "Gagal membersihkan audit log.");
        } finally {
          setBusyId(null);
        }
      },
    );
  };

  if (!isAdminOrAbove) return null;

  const activeQueuesCount = queues.filter(
    (q) => q.status === "Menunggu" || q.status === "Dipanggil",
  ).length;
  const doneQueuesCount = queues.filter((q) => q.status === "Selesai").length;

  const tabs: { key: AdminTab; label: string }[] = [
    { key: "ringkasan", label: "Ringkasan" },
    { key: "antrean", label: `Antrean (${queues.length})` },
    { key: "tempat", label: "Tempat" },
    { key: "pengguna", label: "User" },
    ...(isSuperAdmin ? [{ key: "audit" as const, label: "Audit" }] : []),
  ];

  return (
    <SafeAreaView style={commonStyles.screen} edges={["top"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={[commonStyles.container, { paddingBottom: 36 }]}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Pressable
              onPress={() => router.back()}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>
                ←
              </Text>
            </Pressable>
            <Text style={{ fontSize: 19, fontWeight: "800", color: colors.text }}>
              {isSuperAdmin ? "Panel Super Admin" : "Panel Admin"}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: isSuperAdmin ? colors.primary : "#DBEAFE",
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
            }}
          >
            <Text
              style={{
                color: isSuperAdmin ? "#FFFFFF" : "#1E40AF",
                fontSize: 11,
                fontWeight: "800",
              }}
            >
              {isSuperAdmin ? "SUPER ADMIN" : "ADMIN"}
            </Text>
          </View>
        </View>

        {errorMsg ? (
          <View
            style={{
              backgroundColor: colors.dangerBg,
              borderWidth: 1,
              borderColor: "#F5C2C2",
              borderRadius: 12,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: colors.dangerText, fontSize: 13 }}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 16 }}
        >
          <View style={{ flexDirection: "row", gap: 8 }}>
            {tabs.map((t) => {
              const active = tab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTab(t.key)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primary : colors.surface,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: "700",
                      color: active ? "#FFFFFF" : colors.textSecondary,
                    }}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {loading ? (
          <View style={[commonStyles.card, { alignItems: "center", paddingVertical: 28 }]}>
            <Text style={commonStyles.cardText}>Memuat data...</Text>
          </View>
        ) : null}

        {/* RINGKASAN */}
        {!loading && tab === "ringkasan" ? (
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={[commonStyles.card, { flex: 1 }]}>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Pengguna</Text>
                <Text style={{ fontSize: 26, fontWeight: "800", color: colors.primary, marginTop: 4 }}>
                  {profiles.length}
                </Text>
              </View>
              <View style={[commonStyles.card, { flex: 1 }]}>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Tempat</Text>
                <Text style={{ fontSize: 26, fontWeight: "800", color: colors.primary, marginTop: 4 }}>
                  {places.length}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={[commonStyles.card, { flex: 1 }]}>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Antrean Aktif</Text>
                <Text style={{ fontSize: 26, fontWeight: "800", color: "#92400E", marginTop: 4 }}>
                  {activeQueuesCount}
                </Text>
              </View>
              <View style={[commonStyles.card, { flex: 1 }]}>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Antrean Selesai</Text>
                <Text style={{ fontSize: 26, fontWeight: "800", color: colors.successText, marginTop: 4 }}>
                  {doneQueuesCount}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* ANTREAN (Super Admin & Admin) */}
        {!loading && tab === "antrean" ? (
          <View style={{ gap: 10 }}>
            {queues.length === 0 ? (
              <View style={[commonStyles.card, { alignItems: "center", paddingVertical: 28 }]}>
                <Text style={commonStyles.cardText}>Belum ada antrean di database.</Text>
              </View>
            ) : (
              queues.map((q) => (
                <View key={q.id} style={commonStyles.card}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontWeight: "800", color: colors.text }}>
                        {q.number} · {q.placeName}
                      </Text>
                      <Text style={{ fontSize: 12.5, color: colors.textSecondary }}>
                        {q.serviceName} · {q.userEmail || q.userName || "Tanpa akun"}
                      </Text>
                    </View>
                    <View
                      style={{
                        backgroundColor: q.status === "Dibatalkan" ? colors.dangerBg : colors.successBg,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 999,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: q.status === "Dibatalkan" ? colors.dangerText : colors.successText,
                        }}
                      >
                        {q.status}
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                    {q.status === "Menunggu" ? (
                      <Pressable
                        onPress={() => void handleQueueStatus(q, "Dipanggil")}
                        disabled={busyId === `q-${q.id}`}
                        style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.primary }}
                      >
                        <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>Panggil</Text>
                      </Pressable>
                    ) : null}
                    {q.status === "Menunggu" || q.status === "Dipanggil" ? (
                      <>
                        <Pressable
                          onPress={() => void handleQueueStatus(q, "Selesai")}
                          disabled={busyId === `q-${q.id}`}
                          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.successBg }}
                        >
                          <Text style={{ color: colors.successText, fontSize: 12, fontWeight: "700" }}>Selesai</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => void handleQueueStatus(q, "Dibatalkan")}
                          disabled={busyId === `q-${q.id}`}
                          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: "#FEF3C7" }}
                        >
                          <Text style={{ color: "#92400E", fontSize: 12, fontWeight: "700" }}>Batalkan</Text>
                        </Pressable>
                      </>
                    ) : null}
                    <Pressable
                      onPress={() => handleDeleteQueue(q)}
                      disabled={busyId === `qd-${q.id}`}
                      style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.dangerBg, borderWidth: 1, borderColor: "#F5C2C2" }}
                    >
                      <Text style={{ color: colors.dangerText, fontSize: 12, fontWeight: "700" }}>Hapus</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}

        {/* TEMPAT & LAYANAN (Super Admin & Admin) */}
        {!loading && tab === "tempat" ? (
          <View style={{ gap: 14 }}>
            <View style={[commonStyles.card, { gap: 10 }]}>
              <Text style={commonStyles.cardTitle}>Tambah Tempat & Layanan Baru</Text>
              <TextInput
                value={newPlaceName}
                onChangeText={setNewPlaceName}
                placeholder="Nama tempat (mis. Puskesmas Banda Raya)"
                placeholderTextColor={colors.textLight}
                style={commonStyles.input}
              />
              <TextInput
                value={newCategory}
                onChangeText={setNewCategory}
                placeholder="Kategori (Kesehatan / Kecantikan / Otomotif)"
                placeholderTextColor={colors.textLight}
                style={commonStyles.input}
              />
              <TextInput
                value={newAddress}
                onChangeText={setNewAddress}
                placeholder="Alamat lengkap"
                placeholderTextColor={colors.textLight}
                style={commonStyles.input}
              />
              <TextInput
                value={newHours}
                onChangeText={setNewHours}
                placeholder="Jam buka (mis. 08.00 - 17.00 WIB)"
                placeholderTextColor={colors.textLight}
                style={commonStyles.input}
              />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  value={newServiceName}
                  onChangeText={setNewServiceName}
                  placeholder="Layanan pertama (mis. Poli Umum)"
                  placeholderTextColor={colors.textLight}
                  style={[commonStyles.input, { flex: 1 }]}
                />
                <TextInput
                  value={newPrefix}
                  onChangeText={(t) => setNewPrefix(t.slice(0, 1).toUpperCase())}
                  placeholder="A"
                  placeholderTextColor={colors.textLight}
                  maxLength={1}
                  style={[commonStyles.input, { width: 52, textAlign: "center" }]}
                />
              </View>
              <Pressable
                style={[commonStyles.button, { paddingVertical: 12, opacity: busyId === "create-place" ? 0.6 : 1 }]}
                disabled={busyId === "create-place"}
                onPress={() => void handleCreatePlace()}
              >
                <Text style={commonStyles.buttonText}>
                  {busyId === "create-place" ? "Menyimpan..." : "Tambah Tempat"}
                </Text>
              </Pressable>
            </View>

            {places.map((p) => (
              <View key={String(p.id)} style={[commonStyles.card, { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[commonStyles.cardTitle, { fontSize: 14.5 }]}>{p.name}</Text>
                  <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                    {p.category} · {p.services.length} layanan
                  </Text>
                </View>
                <Pressable
                  onPress={() => void handleTogglePlace(p)}
                  disabled={busyId === `p-${p.id}`}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: p.isOpen ? colors.successBg : colors.dangerBg,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: p.isOpen ? colors.successText : colors.dangerText }}>
                    {p.isOpen ? "Buka" : "Tutup"}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {/* PENGGUNA (Admin hanya lihat; Super Admin bisa ubah role) */}
        {!loading && tab === "pengguna" ? (
          <View style={{ gap: 10 }}>
            {profiles.map((p) => {
              const badge = ROLE_BADGE[p.role] ?? ROLE_BADGE.user;
              return (
                <View key={p.id} style={commonStyles.card}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={[commonStyles.cardTitle, { fontSize: 14.5 }]}>{p.name || "Pengguna"}</Text>
                      <Text style={{ fontSize: 12.5, color: colors.textSecondary }}>{p.email || "-"}</Text>
                      {p.phone ? (
                        <Text style={{ fontSize: 11.5, color: colors.textLight }}>{p.phone}</Text>
                      ) : null}
                    </View>
                    <View style={{ backgroundColor: badge.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                      <Text style={{ color: badge.text, fontSize: 10.5, fontWeight: "800" }}>{badge.label}</Text>
                    </View>
                  </View>

                  {isSuperAdmin ? (
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 8,
                        marginTop: 12,
                        paddingTop: 10,
                        borderTopWidth: 1,
                        borderTopColor: colors.border,
                        flexWrap: "wrap",
                      }}
                    >
                      {(
                        [
                          { role: "user", label: "User" },
                          { role: "admin", label: "Admin" },
                          { role: "super_admin", label: "Super Admin" },
                        ] as const
                      ).map((opt) => {
                        const selected = p.role === opt.role;
                        return (
                          <Pressable
                            key={opt.role}
                            disabled={selected || busyId === p.id}
                            onPress={() => void handleChangeRole(p, opt.role)}
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 6,
                              borderRadius: 999,
                              borderWidth: 1,
                              borderColor: selected ? colors.primary : colors.borderStrong,
                              backgroundColor: selected ? colors.primary : colors.surface,
                              opacity: busyId === p.id ? 0.5 : 1,
                            }}
                          >
                            <Text style={{ fontSize: 12, fontWeight: "700", color: selected ? "#FFFFFF" : colors.text }}>
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {/* AUDIT LOG (KHUSUS SUPER ADMIN) */}
        {!loading && isSuperAdmin && tab === "audit" ? (
          <View style={{ gap: 10 }}>
            {logs.length > 0 ? (
              <View style={{ alignItems: "flex-end" }}>
                <Pressable
                  onPress={handleClearLogs}
                  disabled={busyId === "clear"}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: colors.dangerBg,
                    borderWidth: 1,
                    borderColor: "#F5C2C2",
                  }}
                >
                  <Text style={{ color: colors.dangerText, fontSize: 12, fontWeight: "700" }}>
                    Bersihkan Semua Log
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {logs.length === 0 ? (
              <View style={[commonStyles.card, { alignItems: "center", paddingVertical: 28 }]}>
                <Text style={commonStyles.cardText}>Belum ada catatan aktivitas.</Text>
              </View>
            ) : (
              logs.map((log) => (
                <View key={log.id} style={commonStyles.card}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ backgroundColor: colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                      <Text style={{ fontSize: 10.5, fontWeight: "800", color: colors.primary }}>
                        {log.action.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: colors.textLight }}>
                      {new Date(log.created_at).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>

                  <Text style={{ fontSize: 13.5, fontWeight: "600", color: colors.text, marginTop: 8 }}>
                    {log.description}
                  </Text>

                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6, alignItems: "center" }}>
                    <Text style={{ fontSize: 11.5, color: colors.textSecondary }}>
                      Oleh: {log.actor_email || log.actor_name || "Sistem"}
                    </Text>
                    <View style={{ backgroundColor: colors.primarySoft, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                      <Text style={{ fontSize: 10.5, color: colors.primary, fontWeight: "700" }}>
                        IP: {log.ip_address || "tidak tercatat"}
                      </Text>
                    </View>
                  </View>

                  {log.old_values || log.new_values ? (
                    <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 6, backgroundColor: "#FAF6EE", padding: 6, borderRadius: 6 }}>
                      {log.old_values ? `${JSON.stringify(log.old_values)} → ` : ""}
                      {log.new_values ? JSON.stringify(log.new_values) : ""}
                    </Text>
                  ) : null}

                  <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border, alignItems: "flex-end" }}>
                    <Pressable
                      onPress={() => handleDeleteLog(log.id)}
                      disabled={busyId === `l-${log.id}`}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 999,
                        backgroundColor: colors.dangerBg,
                        borderWidth: 1,
                        borderColor: "#F5C2C2",
                      }}
                    >
                      <Text style={{ color: colors.dangerText, fontSize: 11.5, fontWeight: "700" }}>
                        Hapus Log
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
