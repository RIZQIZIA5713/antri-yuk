import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors, commonStyles } from "../styles/theme";
import { getPlaceById } from "../data/places";

export default function TakeQueueScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    placeId?: string;
    serviceId?: string;
    serviceName?: string;
    queueCount?: string;
    estimatedMinutes?: string;
  }>();

  const place = getPlaceById(params.placeId);
  const matchedService =
    place.services.find(
      (s) => s.id === params.serviceId || s.name === params.serviceName,
    ) ?? place.services[0];

  const serviceName = params.serviceName || matchedService.name;
  const queueCount = Number(params.queueCount ?? matchedService.queueCount);
  const estimatedMinutes = Number(
    params.estimatedMinutes ?? matchedService.estimatedMinutes,
  );
  const position = queueCount + 1;

  const [note, setNote] = useState("");

  const handleTakeQueue = () => {
    Alert.alert(
      "Antrean Diambil",
      `Nomor posisi ke-${position} untuk ${serviceName} di ${place.name} berhasil dicatat.`,
      [
        {
          text: "OK",
          onPress: () => router.replace("/(tabs)/queues"),
        },
      ],
    );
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
            { paddingBottom: 28 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => router.back()}
            style={{
              alignSelf: "flex-start",
              paddingVertical: 6,
              marginBottom: 10,
            }}
          >
            <Text
              style={{ fontSize: 16, color: colors.text, fontWeight: "600" }}
            >
              ← Ambil Antrean
            </Text>
          </Pressable>

          {/* Kartu Tempat & Layanan (Gambar Sinkron dengan Tempat) */}
          <View
            style={[
              commonStyles.card,
              { flexDirection: "row", alignItems: "center", gap: 14 },
            ]}
          >
            <Image
              key={place.id}
              source={{ uri: place.imageUrl }}
              style={{
                width: 68,
                height: 68,
                borderRadius: 12,
                backgroundColor: colors.secondary,
              }}
              resizeMode="cover"
            />
            <View style={{ flex: 1 }}>
              <Text style={[commonStyles.cardTitle, { fontSize: 17 }]}>
                {place.name}
              </Text>
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 14,
                  fontWeight: "700",
                  marginTop: 3,
                }}
              >
                {serviceName}
              </Text>
            </View>
          </View>

          {/* Detail Layanan */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: colors.text,
              marginTop: 20,
              marginBottom: 10,
            }}
          >
            Detail Layanan
          </Text>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <View
              style={[
                commonStyles.card,
                { flex: 1, alignItems: "center", paddingVertical: 14 },
              ]}
            >
              <Text style={[commonStyles.cardText, { fontSize: 12.5 }]}>
                Estimasi
              </Text>
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 18,
                  fontWeight: "800",
                  marginTop: 4,
                }}
              >
                ±{estimatedMinutes} mnt
              </Text>
            </View>

            <View
              style={[
                commonStyles.card,
                { flex: 1, alignItems: "center", paddingVertical: 14 },
              ]}
            >
              <Text style={[commonStyles.cardText, { fontSize: 12.5 }]}>
                Antrean
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 18,
                  fontWeight: "800",
                  marginTop: 4,
                }}
              >
                {queueCount} orang
              </Text>
            </View>

            <View
              style={[
                commonStyles.card,
                { flex: 1, alignItems: "center", paddingVertical: 14 },
              ]}
            >
              <Text style={[commonStyles.cardText, { fontSize: 12.5 }]}>
                Posisi
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 18,
                  fontWeight: "800",
                  marginTop: 4,
                }}
              >
                {position}
              </Text>
            </View>
          </View>

          {/* Ringkasan */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: colors.text,
              marginTop: 20,
              marginBottom: 10,
            }}
          >
            Ringkasan
          </Text>

          <View style={[commonStyles.card, { gap: 12 }]}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={commonStyles.cardText}>Tempat</Text>
              <Text style={{ fontWeight: "700", color: colors.text }}>
                {place.name}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={commonStyles.cardText}>Layanan</Text>
              <Text style={{ fontWeight: "700", color: colors.text }}>
                {serviceName}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={commonStyles.cardText}>Estimasi Waktu</Text>
              <Text style={{ fontWeight: "700", color: colors.primary }}>
                ±{estimatedMinutes} menit
              </Text>
            </View>
          </View>

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Catatan tambahan (opsional)"
            placeholderTextColor={colors.textLight}
            style={[commonStyles.input, { marginTop: 16 }]}
          />

          <Pressable
            style={[commonStyles.button, { marginTop: 14 }]}
            onPress={handleTakeQueue}
          >
            <Text style={commonStyles.buttonText}>Ambil Antrean</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
