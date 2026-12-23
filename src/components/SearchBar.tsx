import { Ionicons } from "@expo/vector-icons"
import { TextInput, TouchableOpacity, View, StyleSheet } from "react-native"

interface SearchBarProps{
    search: string;
    placeholder: string;
    setSearch: (search: string) => void;
}


export const SearchBar = ({search, placeholder, setSearch}: SearchBarProps) => {
    return(
        <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color="#8A88A3" />

            <TextInput
            style={styles.searchInput}
            placeholder={placeholder}
            placeholderTextColor="#8A88A3"
            value={search}
            onChangeText={setSearch}
            />

            {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color="#8A88A3" />
            </TouchableOpacity>
            )}
      </View>
    )
}

const styles = StyleSheet.create({
    searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
    borderWidth: 1,
    borderColor: "#E8E5F2",
    marginBottom: 8,
  },

  searchInput: {
    flex: 1,
    color: "#1F1B3A",
    fontSize: 14,
  },
})