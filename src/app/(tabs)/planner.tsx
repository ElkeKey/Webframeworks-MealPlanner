import { RecipeInfo } from "@/components/RecipeInfo";
import RecipeSelectionsModal from "@/components/RecipeSelectionsModal";
import { RemoveRecipeButton } from "@/components/RemoveRecipeButton";
import { useAuth } from "@/context/AuthContext";
import supabase from "@/lib/supabase";
import { TemporaryPlannedMeals } from "@/types/plannedMeals";
import { Recipe } from "@/types/recipe";
import { usePlannedMeals } from "@/utils/hooks/usePlannedMeals";
import useRecipes from "@/utils/hooks/useRecipes";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const weeks = ["Week 1", "Week 2"];
const dayLabels = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];
const mealTypes = ["Ontbijt", "Lunch", "Avondeten"];

function toDbDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const Planner = () => {
  const { userId, loading } = useAuth();

  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([]);

  const [selectedWeek, setSelectedWeek] = useState<number>(0);
  const [selectedDay, setSelectedDay] = useState<number>(0);

  const [showMealsModal, setShowMealsModal] = useState<boolean>(false);

  const { recipes, setRecipes } = useRecipes();
  const [availableRecipes, setAvailableRecipes] = useState<Recipe[]>([]);

  const currentMealType = useRef<string>("");

  // de datum van vandaag
  const today = new Date();

  // 0 = maandag ... 6 = zondag (JavaScript telt zondag als 0, dus we schuiven het op)
  const daysSinceMonday = (today.getDay() + 6) % 7;

  // geeft de volledige datum terug van de dag op positie index (0 = maandag)
  function getDateForDay(index: number) {
    const date = new Date();
    date.setDate(today.getDate() - daysSinceMonday + selectedWeek * 7 + index);
    return date;
  }

  // de datum van de geselecteerde dag als tekst, bv. 2026-12-07 (voor de database)
  const selectedDate = toDbDate(getDateForDay(selectedDay));

  const { plannedMeals, getPlannedMeals } = usePlannedMeals(selectedDate);

  const getFormattedDate = (index: number) => {
    return getDateForDay(index).toLocaleDateString("nl-BE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const addMeal = (mealType: string) => {
    currentMealType.current = mealType;

    setAvailableRecipes(
      recipes.filter(
        (r) =>
          !plannedMeals.some(
            (p) => p.recipe_id === r.id && p.meal_type === mealType,
          ),
      ),
    );

    setShowMealsModal(true);
  };

  const selectRecipe = (selectedRecipe: Recipe) => {
    let updatedRecipes: string[];

    if (!selectedRecipes.includes(selectedRecipe.id)) {
      updatedRecipes = [...selectedRecipes, selectedRecipe.id];
    } else {
      updatedRecipes = selectedRecipes.filter((r) => r !== selectedRecipe.id);
    }

    setSelectedRecipes(updatedRecipes);
  };

  const addRecipesToDay = async () => {
    const client = supabase;
    if (client && userId && !loading) {
      selectedRecipes.forEach(async (recipe) => {
        const temporaryMeal: TemporaryPlannedMeals = {
          user_id: userId,
          recipe_id: recipe,
          date: selectedDate,
          meal_type: currentMealType.current,
        };

        const { error } = await client
          .from("planned_meals")
          .insert(temporaryMeal);

        if (error) {
          console.error(error.message);
        } else {
          await getPlannedMeals();
        }
      });
    }

    setShowMealsModal(false);
    setSelectedRecipes([]);
  };

  const removePlannedMeal = async (recipeId: string, mealType: string) => {
    const client = supabase;

    if (client && userId && !loading) {
      const { error } = await client
        .from("planned_meals")
        .delete()
        .eq("user_id", userId)
        .eq("recipe_id", recipeId)
        .eq("date", selectedDate)
        .eq("meal_type", mealType);

      if (error) {
        console.error(error.message);
      } else {
        await getPlannedMeals();
      }
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Weekplanner</Text>

        <View style={styles.weekRow}>
          {weeks.map((week, index) => (
            <TouchableOpacity
              key={week}
              style={[
                styles.weekButton,
                selectedWeek === index && styles.weekButtonActive,
              ]}
              onPress={() => setSelectedWeek(index)}
            >
              <Text
                style={[
                  styles.weekText,
                  selectedWeek === index && styles.weekTextActive,
                ]}
              >
                {week}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={dayLabels}
          horizontal
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayRow}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={[styles.day, selectedDay === index && styles.dayActive]}
              onPress={() => setSelectedDay(index)}
            >
              <Text
                style={[
                  styles.dayLabel,
                  selectedDay === index && styles.dayTextActive,
                ]}
              >
                {item}
              </Text>
              <Text
                style={[
                  styles.dayDate,
                  selectedDay === index && styles.dayTextActive,
                ]}
              >
                {getDateForDay(index).getDate()}
              </Text>
            </TouchableOpacity>
          )}
        />

        <FlatList
          style={{ flexGrow: 1 }}
          data={mealTypes}
          keyExtractor={(item) => item}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item}</Text>
              <FlatList
                data={plannedMeals.filter((meal) => meal.meal_type === item)}
                keyExtractor={(meal) => meal.id}
                scrollEnabled={true}
                renderItem={({ item: meal }) => {
                  const recipe = recipes.find((r) => r.id === meal.recipe_id);
                  if (!recipe) return null;

                  return (
                    <TouchableOpacity
                      style={styles.favoriteRecipeCard}
                      onPress={() => router.push(`/recipes/${recipe.id}`)}
                    >
                      <RecipeInfo recipe={recipe} />
                      <RemoveRecipeButton
                        meal={meal}
                        removePlannedMeal={removePlannedMeal}
                        style={styles.removeMealButton}
                      />
                    </TouchableOpacity>
                  );
                }}
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => addMeal(item)}
              >
                <Ionicons name="add" size={18} color="#6C4DF6" />
                <Text style={styles.addText}>Voeg maaltijd toe</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </ScrollView>
      <RecipeSelectionsModal
        onClose={() => setSelectedRecipes([])}
        addRecipesToDay={addRecipesToDay}
        selectedRecipes={selectedRecipes}
        selectRecipe={selectRecipe}
        isMealPlanning={true}
        title={`${currentMealType.current} voor ${getFormattedDate(selectedDay)}`}
        recipes={availableRecipes}
        modalVisible={showMealsModal}
        setModalVisible={setShowMealsModal}
      ></RecipeSelectionsModal>
    </SafeAreaView>
  );
};

export default Planner;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF9FF" },
  content: { padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1F1B3A",
    marginBottom: 16,
  },

    removeMealButton: {
    position: "relative",
    top: 0,
    left: 0,
  },

  favoriteRecipeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    gap: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E8E5F2",
  },

  weekRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  weekButton: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E6F4",
  },
  weekButtonActive: { backgroundColor: "#6C4DF6", borderColor: "#6C4DF6" },
  weekText: { fontWeight: "600", color: "#8A88A3" },
  weekTextActive: { color: "#fff" },

  dayRow: {
    flexGrow: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  day: { width: 44, padding: 8, borderRadius: 12, alignItems: "center" },
  dayActive: { backgroundColor: "#F1EEFF" },
  dayLabel: { fontSize: 12, color: "#8A88A3" },
  dayDate: { fontSize: 16, fontWeight: "700", color: "#1F1B3A" },
  dayTextActive: { color: "#6C4DF6" },

  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E6F4",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8A88A3",
    marginBottom: 10,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#CFC6FB",
  },
  addText: { fontWeight: "600", color: "#6C4DF6" },
});
