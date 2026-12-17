import { View, Text, Pressable } from "react-native";
import { colors, commonStyles } from "../styles/theme";
import { Queue } from "../data/queues";
import StatusPill from "./StatusPill";

export interface QueueTicketCardProps {
  queue: Queue;
  onOpenTicket: (queue: Queue) => void;
  onCancelQueue?: (queue: Queue) => void;
}

export default function QueueTicketCard({
  queue,
  onOpenTicket,
  onCancelQueue,
}: QueueTicketCardProps) {
  const isActive = queue.status === "Menunggu" || queue.status === "Dipanggil";

  return (
    <View style={isActive ? commonStyles.cardElevated : commonStyles.card}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <StatusPill status={queue.status} />
        <Text
          style={{
            color: colors.textLight,
            fontSize: 12,
            fontWeight: "600",
          }}
        >
          {queue.createdAt}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={commonStyles.cardTitle} numberOfLines={1}>
            {queue.placeName}
          </Text>
          <Text style={commonStyles.cardText} numberOfLines={1}>
            {queue.serviceName}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: isActive ? "rgba(255, 255, 0, 0.45)" : colors.border,
            borderRadius: 14,
            paddingHorizontal: 14,
            paddingVertical: 10,
            alignItems: "center",
            minWidth: 84,
          }}
        >
          <Text
            style={{
              color: colors.textLight,
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 0.6,
            }}
          >
            NOMOR
          </Text>
          <Text
            style={{
              color: isActive ? colors.accentYellow : colors.text,
              fontSize: 22,
              fontWeight: "800",
              fontVariant: ["tabular-nums"],
            }}
          >
            {queue.number}
          </Text>
        </View>
      </View>

      {isActive ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 14,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: 12.5,
              fontWeight: "600",
              fontVariant: ["tabular-nums"],
            }}
          >
            Antrean di depan: {queue.position}
          </Text>
          <Text
            style={{
              color: colors.accentYellow,
              fontSize: 12.5,
              fontWeight: "700",
              fontVariant: ["tabular-nums"],
            }}
          >
            Estimasi ~{queue.estimatedTime} mnt
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
        <Pressable
          style={[commonStyles.button, { flex: 1, marginTop: 0 }]}
          onPress={() => onOpenTicket(queue)}
        >
          <Text style={commonStyles.buttonText}>Detail Tiket</Text>
        </Pressable>

        {queue.status === "Menunggu" && onCancelQueue ? (
          <Pressable
            style={[
              commonStyles.secondaryButton,
              {
                marginTop: 0,
                backgroundColor: colors.dangerLight,
                borderColor: "rgba(239, 68, 68, 0.35)",
              },
            ]}
            onPress={() => onCancelQueue(queue)}
          >
            <Text
              style={{
                color: colors.danger,
                fontSize: 13.5,
                fontWeight: "700",
              }}
            >
              Batalkan
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
