import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, commonStyles } from "../styles/theme";
import { useAuth } from "../context/AuthContext";
import { GoogleIcon } from "../components/GoogleIcon";

const GOOGLE_ACCOUNTS = [
  {
    name: "Ikmal Maulana",
    email: "ikmal.maulana@gmail.com",
    phone: "+62 812 3456 7890",
  },
  {
    name: "Akun AntriYuk",
    email: "akun.antriyuk@gmail.com",
    phone: "+62 852 6000 1234",
  },
];

export default function GoogleLoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [customName, setCustomName] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  const [customPhone, setCustomPhone] = useState("");
  const [showOtherInput, setShowOtherInput] = useState(false);

  const handleSelectAccount = (
    email: string,
    name?: string,
    phone?: string,
  ) => {
    login(email, name, phone);
    router.replace("/(tabs)/home");
  };

  const handleUseOtherAccount = () => {
    const trimmedEmail = customEmail.trim();
    if (!trimmedEmail) {
      Alert.alert("Email Kosong", "Masukkan alamat email Google Anda.");
      return;
    }
    const formattedEmail = trimmedEmail.includes("@")
      ? trimmedEmail
      : `${trimmedEmail}@gmail.com`;

    login(
      formattedEmail,
      customName.trim() || undefined,
      customPhone.trim() || undefined,
    );
    router.replace("/(tabs)/home");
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
          <View style={commonStyles.card}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <GoogleIcon size={20} />
              </View>
              <View>
                <Text style={[commonStyles.cardTitle, { fontSize: 17 }]}>
                  Login dengan Google
                </Text>
                <Text style={[commonStyles.cardText, { fontSize: 12 }]}>
                  Pilih akun untuk melanjutkan ke AntriYuk
                </Text>
              </View>
            </View>

            <View style={{ gap: 10, marginTop: 14 }}>
              {GOOGLE_ACCOUNTS.map((acc) => (
                <Pressable
                  key={acc.email}
                  onPress={() =>
                    handleSelectAccount(acc.email, acc.name, acc.phone)
                  }
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      backgroundColor: colors.primary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      {acc.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[commonStyles.cardTitle, { fontSize: 14.5 }]}>
                      {acc.name}
                    </Text>
                    <Text style={[commonStyles.cardText, { fontSize: 12.5 }]}>
                      {acc.email}
                    </Text>
                  </View>

                  <GoogleIcon size={16} />
                </Pressable>
              ))}

              <Pressable
                onPress={() => setShowOtherInput((prev) => !prev)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                }}
              >
                <GoogleIcon size={17} />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 14,
                    fontWeight: "600",
                  }}
                >
                  Gunakan akun Google lain
                </Text>
              </Pressable>

              {showOtherInput ? (
                <View style={{ gap: 10, marginTop: 4 }}>
                  <TextInput
                    value={customName}
                    onChangeText={setCustomName}
                    placeholder="Nama Lengkap (opsional)"
                    placeholderTextColor={colors.textLight}
                    autoCapitalize="words"
                    style={commonStyles.input}
                  />
                  <TextInput
                    value={customEmail}
                    onChangeText={setCustomEmail}
                    placeholder="Email Google (contoh: nama@gmail.com)"
                    placeholderTextColor={colors.textLight}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={commonStyles.input}
                  />
                  <TextInput
                    value={customPhone}
                    onChangeText={setCustomPhone}
                    placeholder="Nomor HP (opsional)"
                    placeholderTextColor={colors.textLight}
                    keyboardType="phone-pad"
                    style={commonStyles.input}
                  />
                  <Pressable
                    style={commonStyles.button}
                    onPress={handleUseOtherAccount}
                  >
                    <Text style={commonStyles.buttonText}>
                      Lanjutkan dengan Akun Ini
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>

          <Pressable
            style={[commonStyles.secondaryButton, { marginTop: 14 }]}
            onPress={() => router.back()}
          >
            <Text style={commonStyles.secondaryButtonText}>
              Kembali ke Halaman Masuk
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
