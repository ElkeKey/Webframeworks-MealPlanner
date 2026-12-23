import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const options = [
  { label: "Beide weken", value: -1 },
  { label: "Week 1", value: 0 },
  { label: "Week 2", value: 1 },
];

interface Props {
  selectedWeek: number;
  setSelectedWeek: (week: number) => void;
}

export const WeekTabs = ({ selectedWeek, setSelectedWeek }: Props) => {
  return (
    <View style={styles.weekTabs}>
      {options.map(({ label, value }) => (
        <TouchableOpacity
          key={value}
          style={[styles.weekTab, selectedWeek === value && styles.activeWeekTab]}
          onPress={() => setSelectedWeek(value)}
        >
          <Text style={[styles.weekTabText, selectedWeek === value && styles.activeWeekTabText]}>
            {label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  weekTabs: { flexDirection: "row", backgroundColor: "#EFEDF6", borderRadius: 14, padding: 4, marginTop: 20, marginBottom: 16 },
  weekTab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: 11 },
  activeWeekTab: { backgroundColor: "#6C4DF6" },
  weekTabText: { color: "#8A88A3", fontSize: 13, fontWeight: "600" },
  activeWeekTabText: { color: "#FFFFFF" },
});