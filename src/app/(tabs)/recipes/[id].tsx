import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRecipe } from "@/utils/hooks/useRecipe";
import { FavoriteRecipeButton } from "@/components/FavoriteRecipeButton";
import { RemoveRecipeButton } from "@/components/RemoveRecipeButton";
import { CookModeControls } from "@/components/CookModeControls";

const RecipePage = () => {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const { recipe, setRecipe, ingredients, setIngredients, steps, setSteps } =
    useRecipe(id);

  const [cookMode, setCookMode] = useState(false);

  const router = useRouter();


  if (!recipe) {
    return null;
  }

  const editRecipe = () => {
    if (recipe) {
      router.push({
        pathname: "/recipes/new",
        params: {
          recipeId: recipe.id,
        },
      });
    }
  };

  

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          {recipe.image_url ? (
            <Image
              source={{ uri: recipe.image_url }}
              style={styles.recipeImage}
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color="#1F1B3A" />
          </TouchableOpacity>

          <FavoriteRecipeButton item={recipe} setRecipe={setRecipe}></FavoriteRecipeButton>
          <RemoveRecipeButton style={styles.deleteButton} item={recipe} setRecipe={setRecipe}></RemoveRecipeButton>

        </View>

        <View style={styles.content}>
          <Text style={styles.recipeName}>{recipe.name}</Text>

          <View style={styles.recipeDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={17} color="#6C4DF6" />
              <Text style={styles.detailText}>{recipe.prep_time_min} min</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="people-outline" size={17} color="#6C4DF6" />
              <Text style={styles.detailText}>{recipe.servings} pers</Text>
            </View>
          </View>

          {recipe.description && (
            <Text style={styles.recipeDescription}>{recipe.description}</Text>
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.cookingButton}
              onPress={() => setCookMode((prev) => !prev)}
            >
              <Ionicons name="play" size={18} color="#FFFFFF" />
              <Text style={styles.cookingButtonText}>Kookmodus</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.editButton} onPress={editRecipe}>
              <Ionicons name="pencil-outline" size={18} color="#6C4DF6" />
              <Text style={styles.editButtonText}>Bewerken</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Ingrediënten</Text>

          <View style={styles.ingredientList}>
            {ingredients.map((item) => (
              <View key={item.id} style={styles.ingredientRow}>
                <View style={styles.ingredientBullet} />

                <Text style={styles.ingredientText}>
                  {item.amount} {item.unit} {item.name}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Bereiding</Text>

          <View style={styles.stepsList}>
            {steps.map((step, index) => (
              <View key={step.id} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>

                <Text style={styles.stepInstruction}>{step.instruction}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <CookModeControls visible={cookMode} recipe={recipe} ingredients={ingredients} steps={steps} />
    </SafeAreaView>
  );
};

export default RecipePage;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  stepsList: {
    gap: 18,
    marginBottom: 30,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  recipeDescription: {
    fontSize: 13,
    color: "#8A88A3",
    lineHeight: 19,
    marginTop: -8,
    marginBottom: 18,
  },

  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#6C4DF6",
    alignItems: "center",
    justifyContent: "center",
  },

  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  stepInstruction: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: "#55536B",
    paddingTop: 4,
  },

  ingredientList: {
    gap: 12,
    marginBottom: 22,
  },

  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  ingredientBullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#6C4DF6",
  },

  ingredientText: {
    fontSize: 14,
    color: "#55536B",
  },

  imageContainer: {
    height: 190,
    width: "100%",
    position: "relative",
    backgroundColor: "#E8E8ED",
  },

  recipeImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    backgroundColor: "#E8E8ED",
  },

  backButton: {
    position: "absolute",
    top: 15,
    left: 15,
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButton: {
    position: "absolute",
    top: 10,
    left: "auto",
    right: 54,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    padding: 18,
  },

  recipeName: {
    fontSize: 23,
    fontWeight: "700",
    color: "#1F1B3A",
    marginBottom: 8,
  },

  recipeDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    marginBottom: 18,
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  detailText: {
    fontSize: 13,
    color: "#77758F",
  },

  actionButtons: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },

  cookingButton: {
    flex: 1,
    height: 44,
    backgroundColor: "#6C4DF6",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  cookingButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  editButton: {
    flex: 1,
    height: 44,
    borderWidth: 1.5,
    borderColor: "#6C4DF6",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  editButtonText: {
    color: "#6C4DF6",
    fontSize: 14,
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F1B3A",
    marginBottom: 10,
    marginTop: 5,
  },
});
