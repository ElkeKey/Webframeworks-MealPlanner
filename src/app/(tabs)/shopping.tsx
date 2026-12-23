import { SearchBar } from "@/components/SearchBar";
import { WeekTabs } from "@/components/WeekTabs";
import { useIngredients } from "@/utils/hooks/useIngredients";
import { usePlannedMeals } from "@/utils/hooks/usePlannedMeals";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Shopping() {
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);

  const [selectedWeek, setSelectedWeek] = useState<number>(-1);
  const [search, setSearch] = useState<string>("");

  const { plannedMeals } = usePlannedMeals();
  const { ingredients } = useIngredients(plannedMeals, selectedWeek);

  const toggleIngredient = (ingredientKey: string) => {
    setCheckedIngredients((prev) =>
      prev.includes(ingredientKey)
        ? prev.filter((key) => key !== ingredientKey)
        : [...prev, ingredientKey],
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Boodschappenlijst</Text>
      <WeekTabs selectedWeek={selectedWeek} setSelectedWeek={setSelectedWeek} />
      
      <SearchBar search={search} setSearch={setSearch} placeholder={"Zoek een ingredient..."}></SearchBar>

      <FlatList
        data={ingredients.filter((i) =>
          i.name.toLowerCase().includes(search.toLowerCase()),
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.iconCircle}>
              <Ionicons name="cart-outline" size={36} color="#6C4DF6" />
            </View>
            <Text style={styles.emptyTitle}>Nog geen boodschappen</Text>
            <Text style={styles.emptyText}>
              Plan eerst een maaltijd, dan verschijnt je lijstje hier.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const ingredientKey = `${item.name.trim().toLowerCase()}-${item.unit.trim().toLowerCase()}`;

          return (
            <View style={styles.ingredientCard}>
              <View style={styles.ingredientIcon}>
                <Ionicons name="nutrition-outline" size={22} color="#6C4DF6" />
              </View>

              <Text style={styles.ingredientName}>{item.name.trim()}</Text>

              <View style={styles.amountContainer}>
                <Text style={styles.amountText}>
                  {item.amount} {item.unit}
                </Text>
              </View>

              <TouchableOpacity onPress={() => toggleIngredient(ingredientKey)}>
                <Ionicons
                  name={
                    checkedIngredients.includes(ingredientKey)
                      ? "checkbox"
                      : "square-outline"
                  }
                  size={24}
                  color="#6C4DF6"
                />
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF9FF", padding: 20 },
  title: { fontSize: 26, fontWeight: "700", color: "#1F1B3A" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 60,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F1EEFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F1B3A",
    marginBottom: 6,
  },
  emptyText: { fontSize: 14, color: "#8A88A3", textAlign: "center" },

  listContent: {
    paddingTop: 20,
    paddingBottom: 30,
    gap: 10,
  },

  ingredientCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#E8E5F2",
  },

  ingredientIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F1EEFF",
    alignItems: "center",
    justifyContent: "center",
  },

  ingredientName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#1F1B3A",
  },

  amountContainer: {
    backgroundColor: "#F1EEFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },

  amountText: {
    color: "#6C4DF6",
    fontWeight: "700",
    fontSize: 13,
  },
});
