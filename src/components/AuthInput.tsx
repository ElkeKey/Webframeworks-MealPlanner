import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

export const AuthInput = ({ label, ...inputProps }: TextInputProps & { label: string }) => {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#B5B3C6" {...inputProps} />
    </View>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: "600", color: "#1E1B3A" },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#E8E6F4", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: "#1E1B3A" },
});