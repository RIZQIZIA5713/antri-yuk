import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { colors } from "../styles/theme";
import { AuthProvider, useAuth } from "../context/AuthContext";

function RootNavigator() {
  const { isReady, isLoggedIn, userId, isAdminOrAbove } = useAuth();
  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
    }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Protected guard={isLoggedIn && Boolean(userId)} redirectTo="login">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="detail" />
        <Stack.Screen name="booking" />
        <Stack.Screen name="ticket" />
        <Stack.Protected guard={isAdminOrAbove}>
          <Stack.Screen name="super-admin" />
        </Stack.Protected>
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}
