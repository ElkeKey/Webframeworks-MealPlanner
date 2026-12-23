import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export const AuthHeader = ({ title, sub }: { title: string; sub: string }) => {
  return (
    <>
      <View style={styles.logo}>
        <Ionicons name="restaurant" size={32} color="#6C4DF6" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{sub}</Text>
    </>
  );
};

const styles = StyleSheet.create({
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: "#EFEBFF", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "700", color: "#1E1B3A" },
  sub: { fontSize: 15, color: "#8A88A3", marginTop: 6 },
});