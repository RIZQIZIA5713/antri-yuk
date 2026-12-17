import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors, commonStyles } from "../../styles/theme";
import { getPlaceById, type ServiceItem } from "../../data/places";

export default function PlaceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [activeTab, setActiveTab] = useState<"layanan" | "informasi">(
    "layanan",
  );

  const place = getPlaceById(id);

  const handleSelectService = (service: ServiceItem) => {
    router.push({
      pathname: "/take-queue",
      params: {
        placeId: place.id,
        serviceId: service.id,
        serviceName: service.name,
        queueCount: String(service.queueCount),
        estimatedMinutes: String(service.estimatedMinutes),
      },
    });
  };

  return (
    <SafeAreaView style={commonStyles.screen} edges={["top"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={[commonStyles.container, { paddingBottom: 28 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          style={{
            alignSelf: "flex-start",
            paddingVertical: 6,
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 18, color: colors.text, fontWeight: "600" }}>
            ←
          </Text>
        </Pressable>

        <View style={[commonStyles.card, { padding: 0, overflow: "hidden" }]}>
          <Image
            key={place.id}
            source={{ uri: place.imageUrl }}
            style={{
              width: "100%",
              height: 190,
              backgroundColor: colors.secondary,
            }}
            resizeMode="cover"
          />

          <View style={{ padding: 16 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text style={[commonStyles.cardTitle, { fontSize: 20, flex: 1 }]}>
                {place.name}
              </Text>
              <View
                style={{
                  backgroundColor: "#DCFCE7",
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "#15803D",
                    fontSize: 12,
                    fontWeight: "700",
                  }}
                >
                  {place.isOpen ? "Buka" : "Tutup"}
                </Text>
              </View>
            </View>

            <Text
              style={[commonStyles.cardText, { marginTop: 6, fontSize: 13 }]}
            >
              {place.category} • {place.address}
            </Text>
          </View>
        </View>

        {/* Tab Layanan / Informasi */}
        <View
          style={{
            flexDirection: "row",
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            marginTop: 18,
            marginBottom: 14,
          }}
        >
          <Pressable
            onPress={() => setActiveTab("layanan")}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 12,
              borderBottomWidth: 2,
              borderBottomColor:
                activeTab === "layanan" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color:
                  activeTab === "layanan"
                    ? colors.primary
                    : colors.textSecondary,
              }}
            >
              Layanan
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab("informasi")}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 12,
              borderBottomWidth: 2,
              borderBottomColor:
                activeTab === "informasi" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color:
                  activeTab === "informasi"
                    ? colors.primary
                    : colors.textSecondary,
              }}
            >
              Informasi
            </Text>
          </Pressable>
        </View>

        {activeTab === "layanan" ? (
          <View style={{ gap: 12 }}>
            {place.services.map((service) => (
              <View
                key={service.id}
                style={[
                  commonStyles.card,
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[commonStyles.cardTitle, { fontSize: 16 }]}>
                    {service.name}
                  </Text>
                  <Text
                    style={[
                      commonStyles.cardText,
                      { marginTop: 4, fontSize: 13 },
                    ]}
                  >
                    {service.queueCount} antrean • ±{service.estimatedMinutes}{" "}
                    menit
                  </Text>
                </View>

                <Pressable
                  onPress={() => handleSelectService(service)}
                  style={[
                    commonStyles.button,
                    {
                      marginTop: 0,
                      paddingVertical: 10,
                      paddingHorizontal: 18,
                    },
                  ]}
                >
                  <Text style={[commonStyles.buttonText, { fontSize: 14 }]}>
                    Pilih
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <View style={commonStyles.card}>
            <Text style={commonStyles.cardTitle}>Tentang {place.name}</Text>
            <Text style={[commonStyles.cardText, { marginTop: 8 }]}>
              Kategori: {place.category}
            </Text>
            <Text style={[commonStyles.cardText, { marginTop: 4 }]}>
              Lokasi: {place.address}
            </Text>
            <Text style={[commonStyles.cardText, { marginTop: 8 }]}>
              Ambil nomor antrean terlebih dahulu untuk memantau estimasi waktu
              pelayanan secara langsung.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
