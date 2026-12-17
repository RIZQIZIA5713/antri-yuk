import { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, commonStyles } from "../styles/theme";

type StaffQueueRow = {
  no: number;
  code: string;
  service: string;
  status: "Menunggu" | "Dilayani" | "Selesai";
};

const INITIAL_STAFF_ROWS: StaffQueueRow[] = [
  { no: 1, code: "A002", service: "Pemeriksaan Umum", status: "Menunggu" },
  { no: 2, code: "A003", service: "Pemeriksaan Gigi", status: "Menunggu" },
  { no: 3, code: "A004", service: "Pemeriksaan Anak", status: "Menunggu" },
  { no: 4, code: "A005", service: "Konsultasi Spesialis", status: "Menunggu" },
  { no: 5, code: "A006", service: "Pemeriksaan Umum", status: "Menunggu" },
  { no: 6, code: "A007", service: "Pemeriksaan Gigi", status: "Menunggu" },
];

export default function StaffDashboardScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const [navSection, setNavSection] = useState<"Dashboard" | "Antrean" | "Pengaturan">("Dashboard");
  const [currentServing, setCurrentServing] = useState("A001");
  const [currentServiceLabel, setCurrentServiceLabel] = useState("Pemeriksaan Umum");
  const [rows, setRows] = useState<StaffQueueRow[]>(INITIAL_STAFF_ROWS);
  const [statusFilter, setStatusFilter] = useState<"Menunggu" | "Dilayani" | "Selesai">("Menunggu");

  const waitingCount = useMemo(
    () => rows.filter((r) => r.status === "Menunggu").length,
    [rows]
  );
  const servedCount = useMemo(
    () => rows.filter((r) => r.status === "Selesai").length + 1,
    [rows]
  );
  const totalCount = waitingCount + servedCount + 1;

  const handleCallNext = () => {
    const nextIdx = rows.findIndex((r) => r.status === "Menunggu");
    if (nextIdx === -1) return;

    const nextItem = rows[nextIdx];
    setCurrentServing(nextItem.code);
    setCurrentServiceLabel(nextItem.service);

    setRows((prev) =>
      prev.map((item, idx) =>
        idx === nextIdx ? { ...item, status: "Dilayani" } : item
      )
    );
  };

  const visibleRows = rows.filter((r) => r.status === statusFilter);

  return (
    <SafeAreaView style={commonStyles.screen} edges={["top"]}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1, flexDirection: isWide ? "row" : "column" }}>
        {/* Sidebar Hijau Pine */}
        <View
          style={{
            width: isWide ? 220 : "100%",
            backgroundColor: colors.primary,
            padding: 16,
            justifyContent: "space-between",
          }}
        >
          <View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                marginBottom: 24,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 7,
                  backgroundColor: "rgba(255,255,255,0.16)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>A</Text>
              </View>
              <Text style={{ color: "#FFFFFF", fontSize: 17, fontWeight: "800" }}>
                AntriYuk
              </Text>
            </View>

            <View style={{ flexDirection: isWide ? "column" : "row", gap: 6 }}>
              {(["Dashboard", "Antrean", "Pengaturan"] as const).map((item) => {
                const active = navSection === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setNavSection(item)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderRadius: 10,
                      backgroundColor: active
                        ? "rgba(255,255,255,0.14)"
                        : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        color: active ? "#FFFFFF" : "#C7D4C8",
                        fontSize: 13.5,
                        fontWeight: active ? "700" : "500",
                      }}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Konten Utama */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
          {/* Top Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
              gap: 12,
            }}
          >
            <View>
              <Text style={{ fontSize: 22, fontWeight: "800", color: colors.text }}>
                Dashboard Petugas
              </Text>
              <Text style={{ fontSize: 12.5, color: colors.textSecondary, marginTop: 2 }}>
                Klinik Sehat Prima
              </Text>
            </View>

            <View
              style={[
                commonStyles.card,
                { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
              ]}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: colors.text }}>
                Petugas • Admin
              </Text>
            </View>
          </View>

          {/* 3 Kartu KPI */}
          <View
            style={{
              flexDirection: isWide ? "row" : "column",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: colors.primary,
                borderRadius: 14,
                padding: 16,
              }}
            >
              <Text style={{ color: "#D6E2D7", fontSize: 12 }}>Total Antrean</Text>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 24,
                  fontWeight: "800",
                  marginTop: 6,
                }}
              >
                {totalCount}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: "#1E7A46",
                borderRadius: 14,
                padding: 16,
              }}
            >
              <Text style={{ color: "#DCFCE7", fontSize: 12 }}>Sedang Dilayani</Text>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 24,
                  fontWeight: "800",
                  marginTop: 6,
                }}
              >
                {currentServing}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: colors.accentCream,
                borderRadius: 14,
                padding: 16,
              }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Menunggu</Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: "800",
                  marginTop: 6,
                }}
              >
                {waitingCount}
              </Text>
            </View>
          </View>

          {/* Panel Panggil Berikutnya */}
          <View
            style={[
              commonStyles.card,
              { alignItems: "center", paddingVertical: 22, marginBottom: 18 },
            ]}
          >
            <Text style={{ fontSize: 12.5, color: colors.textSecondary }}>
              Nomor yang Sedang Dilayani
            </Text>
            <Text
              style={{
                fontSize: 32,
                fontWeight: "800",
                color: colors.text,
                marginTop: 8,
              }}
            >
              {currentServing}
            </Text>
            <Text style={{ fontSize: 12.5, color: colors.textSecondary, marginTop: 4 }}>
              {currentServiceLabel}
            </Text>

            <Pressable
              onPress={handleCallNext}
              style={[
                commonStyles.button,
                { borderRadius: 10, paddingVertical: 11, paddingHorizontal: 18, marginTop: 16 },
              ]}
            >
              <Text style={[commonStyles.buttonText, { fontSize: 13.5 }]}>
                🔊 Panggil Berikutnya
              </Text>
            </Pressable>
          </View>

          {/* Daftar Antrean */}
          <View style={commonStyles.card}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <Text style={commonStyles.cardTitle}>Daftar Antrean</Text>

              <View style={{ flexDirection: "row", gap: 14 }}>
                {(["Menunggu", "Dilayani", "Selesai"] as const).map((tab) => {
                  const active = statusFilter === tab;
                  const count =
                    tab === "Menunggu"
                      ? waitingCount
                      : tab === "Dilayani"
                      ? rows.filter((r) => r.status === "Dilayani").length
                      : servedCount;
                  return (
                    <Pressable
                      key={tab}
                      onPress={() => setStatusFilter(tab)}
                      style={{
                        paddingBottom: 6,
                        borderBottomWidth: 2,
                        borderBottomColor: active ? colors.primary : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12.5,
                          fontWeight: active ? "700" : "500",
                          color: active ? colors.text : colors.textLight,
                        }}
                      >
                        {tab} ({count})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ gap: 10 }}>
              {visibleRows.map((row) => (
                <View
                  key={row.code}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  }}
                >
                  <Text style={{ width: 36, fontSize: 12.5, color: colors.textLight }}>
                    {row.no}
                  </Text>
                  <Text style={{ flex: 1, fontSize: 13, fontWeight: "700", color: colors.text }}>
                    {row.code}
                  </Text>
                  <Text style={{ flex: 2, fontSize: 13, color: colors.textSecondary }}>
                    {row.service}
                  </Text>
                  <View
                    style={{
                      backgroundColor: colors.accentCream,
                      paddingHorizontal: 10,
                      paddingVertical: 3,
                      borderRadius: 999,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: "700",
                        color: "#8A6518",
                      }}
                    >
                      {row.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}