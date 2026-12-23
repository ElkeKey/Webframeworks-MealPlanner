import BottomModal from "@/components/BottomModal";
import { useState } from "react";
import { Alert, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";

interface Props {
  visible: boolean;
  userId: string | null;
  onClose: () => void;
  onAdd: (instruction: string, userId: string) => void;
}

export const StepModal = ({ visible, userId, onClose, onAdd }: Props) => {
  const [instruction, setInstruction] = useState<string>("");

  const addStep = () => {
    if (instruction.length <= 0) {
      Alert.alert("Leeg veld.", "Vul de beschrijving in.");
      return;
    } else if (userId === null) {
      Alert.alert("Geen geldige gebruiker", "We konden geen geldige gebruikers id vinden. Gelieve uit en opnieuw in te loggen.");
      return;
    }

    onAdd(instruction, userId);

    setInstruction("");
    onClose();
    Keyboard.dismiss();
  };

  return (
    <BottomModal visible={visible} title="Stap toevoegen" onClose={onClose}>
      <TextInput
        autoFocus
        multiline
        style={styles.input}
        placeholder="Beschrijf de stap..."
        placeholderTextColor="#B8B5D1"
        value={instruction}
        onChangeText={setInstruction}
      />
      <TouchableOpacity style={styles.saveButton} onPress={addStep}>
        <Text style={styles.saveText}>Toevoegen</Text>
      </TouchableOpacity>
    </BottomModal>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 90,
    textAlignVertical: "top",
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
  saveButton: {
    marginTop: 24,
    backgroundColor: "#6C4DF6",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});