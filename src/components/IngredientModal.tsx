import BottomModal from "@/components/BottomModal";
import { useState } from "react";
import { Alert, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface Props {
  visible: boolean;
  userId: string | null;
  onClose: () => void;
  onAdd: (name: string, amount: number, unit: string, userId: string) => void;
}

export const IngredientModal = ({ visible, userId, onClose, onAdd }: Props) => {
  const [name, setName] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [unit, setUnit] = useState<string>("");

const addIngredient = () => {
  const number = Number(amount.replace(",", "."));

  if (name.length <= 0 || amount.length <= 0 || unit.length <= 0) {
    Alert.alert("Lege velden.", "Vul alle vereiste velden in.");
    return;
  } 
  else if (!number && amount != "0") {
    Alert.alert("Geen nummer.", "De hoeveelheid ingevoerd is geen geldig nummer.");
    return;
  } 
  else if (userId === null) {
    Alert.alert("Geen geldige gebruiker", "We konden geen geldige gebruikers id vinden. Gelieve uit en opnieuw in te loggen.");
    return;
  }

  onAdd(name, number, unit, userId);

  setName("");
  setAmount("");
  setUnit("");
  onClose();
  Keyboard.dismiss();
};

  return (
    <BottomModal visible={visible} title="Ingrediënt toevoegen" onClose={onClose}>
      <Text style={styles.label}>Ingrediënt *</Text>
      <TextInput
        autoFocus
        style={styles.input}
        placeholder="Bijv. pasta"
        placeholderTextColor="#B8B5D1"
        value={name}
        onChangeText={setName}
      />

      <View style={styles.twoCols}>
        <View style={styles.col}>
          <Text style={styles.label}>Hoeveelheid *</Text>
          <TextInput
            style={styles.input}
            placeholder="300"
            placeholderTextColor="#B8B5D1"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>
        <View style={styles.col}>
          <Text style={styles.label}>Eenheid *</Text>
          <TextInput
            style={styles.input}
            placeholder="g"
            placeholderTextColor="#B8B5D1"
            value={unit}
            onChangeText={setUnit}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={addIngredient}>
        <Text style={styles.saveText}>Toevoegen</Text>
      </TouchableOpacity>
    </BottomModal>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: "600", color: "#1F1B3A", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E6F4",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1F1B3A",
    marginBottom: 16,
  },
  twoCols: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },
  saveButton: {
    marginTop: 24,
    backgroundColor: "#6C4DF6",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});