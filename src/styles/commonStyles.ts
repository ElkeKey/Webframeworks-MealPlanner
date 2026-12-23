import { StyleSheet } from "react-native";
import { colors, radius } from "./theme";

export const common = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenPadded: { flex: 1, backgroundColor: colors.bg, padding: 20 },

  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.text },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 14,
  },

  row: { flexDirection: "row", alignItems: "center" },

  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
});