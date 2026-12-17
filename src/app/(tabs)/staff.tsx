import { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { queues as initialQueues } from "../../data/queues";
import { colors, commonStyles } from "../../styles/theme";

export default function StaffDashboardScreen() {
  const [currentNumber, setCurrentNumber] = useState(1);

  const formattedCurrent = `A${String(currentNumber).padStart(3, "0")}`;

  return (
    <SafeAreaView style={commonStyles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={commonStyles.container}>
        <Text style={commonStyles.title}>Dashboard Petugas</Text>
        <Text style={commonStyles.subtitle}>
          Kelola panggilan antrean dan pantau status layanan berjalan.
        </Text>

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
          <View style={[commonStyles.card, { flex: 1, marginBottom: 0 }]}>
            <Text style={commonStyles.cardText}>Total Antrean</Text>
            <Text style={[commonStyles.title, { fontSize: 22, color: colors.primary, marginTop: 4 }]}>
              {initialQueues.length + 8}
            </Text>
          </View>
          <View style={[commonStyles.card, { flex: 1, marginBottom: 0 }]}>
            <Text style={commonStyles.cardText}>Sedang Dilayani</Text>
            <Text style={[commonStyles.title, { fontSize: 22, marginTop: 4 }]}>
              {formattedCurrent}
            </Text>
          </View>
          <View style={[commonStyles.card, { flex: 1, marginBottom: 0 }]}>
            <Text style={commonStyles.cardText}>Menunggu</Text>
            <Text style={[commonStyles.title, { fontSize: 22, color: colors.accentYellow, marginTop: 4 }]}>
              11
            </Text>
          </View>
        </View>

        <View style={[commonStyles.cardElevated, { alignItems: "center", paddingVertical: 22 }]}>
          <Text style={commonStyles.cardText}>Nomor Yang Sedang Dilayani</Text>
          <Text
            style={{
              fontSize: 40,
              fontWeight: "800",
              color: colors.text,
              fontVariant: ["tabular-nums"],
              marginVertical: 8,
            }}
          >
            {formattedCurrent}
          </Text>
          <Pressable
            style={[commonStyles.button, { width: "100%" }]}
            onPress={() => setCurrentNumber((prev) => prev + 1)}
          >
            <Text style={commonStyles.buttonText}>Panggil Berikutnya</Text>
          </Pressable>
        </View>

        <Text style={[commonStyles.sectionTitle, { marginTop: 8, marginBottom: 10 }]}>
          Daftar Antrean
        </Text>

        {initialQueues.map((item, idx) => (
          <View key={item.id} style={commonStyles.card}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text style={commonStyles.cardTitle}>
                  {idx + 1}. {item.number} • {item.placeName}
                </Text>
                <Text style={commonStyles.cardText}>{item.serviceName}</Text>
              </View>
              <Text style={{ color: colors.primary, fontSize: 12.5, fontWeight: "700" }}>
                {item.status}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}