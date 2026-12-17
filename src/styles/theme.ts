import { StyleSheet } from "react-native";

export const colors = {
  background: "#FAF6EE",
  surface: "#FFFFFF",
  secondary: "#F3ECD8",
  accentCream: "#F7EBB8",
  primary: "#263B28",
  primarySoft: "#E6EFE7",
  successBg: "#E3F5EA",
  successText: "#1E7A46",
  dangerBg: "#FDECEC",
  dangerText: "#C53030",
  text: "#182219",
  textSecondary: "#526054",
  textLight: "#879489",
  border: "#E6DFCE",
  borderStrong: "#D5CCB6",
};

export const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  cardText: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  subtitle: {
    fontSize: 14.5,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
});
