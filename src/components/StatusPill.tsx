import { View, Text } from "react-native";
import { colors } from "../styles/theme";
import { QueueStatus } from "../data/queues";

export interface StatusPillProps {
  status: QueueStatus;
}

export default function StatusPill({ status }: StatusPillProps) {
  const config = (() => {
    switch (status) {
      case "Dipanggil":
        return {
          bg: colors.accentYellowSoft,
          border: "rgba(255, 255, 0, 0.5)",
          text: colors.accentYellow,
          label: "DIPANGGIL",
        };
      case "Menunggu":
        return {
          bg: colors.secondary,
          border: colors.borderStrong,
          text: colors.primaryBright,
          label: "MENUNGGU",
        };
      case "Selesai":
        return {
          bg: colors.successLight,
          border: "rgba(34, 197, 94, 0.3)",
          text: colors.success,
          label: "SELESAI",
        };
      case "Dibatalkan":
      default:
        return {
          bg: colors.dangerLight,
          border: "rgba(239, 68, 68, 0.3)",
          text: colors.danger,
          label: "DIBATALKAN",
        };
    }
  })();

  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: config.bg,
        borderColor: config.border,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
      }}
    >
      <Text
        style={{
          color: config.text,
          fontSize: 11,
          fontWeight: "800",
          letterSpacing: 0.5,
        }}
      >
        {config.label}
      </Text>
    </View>
  );
}
