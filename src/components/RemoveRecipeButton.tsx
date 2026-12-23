import supabase from "@/lib/supabase";
import { PlannedMeals } from "@/types/plannedMeals";
import { Recipe } from "@/types/recipe";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleProp, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";

export const removeRecipe = async (recipeId: string, setRecipes: () => void) => {
    if(supabase === undefined){
        return;
    }
    const { error : recipeError } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId);

    const {error : ingredientError } = await supabase
        .from("ingredients")
        .delete()
        .eq("recipe_id", recipeId);

    const { error : stepError } = await supabase
        .from("recipe_steps")
        .delete()
        .eq("recipe_id", recipeId)


    if (recipeError) {
        console.error(recipeError.message);
        return;
    }
    else if (ingredientError) {
        console.error(ingredientError.message);
        return;
    }
        if (stepError) {
        console.error(stepError.message);
        return;
    }

    setRecipes();
};

interface RemoveRecipeButtonProps{
    item?: Recipe;
    meal?: PlannedMeals;
    removePlannedMeal?: (mealId: string, mealType: string) => void;
    setRecipes?: React.Dispatch<React.SetStateAction<Recipe[]>>;
    setRecipe?: React.Dispatch<React.SetStateAction<Recipe | undefined>>;
    style?: StyleProp<ViewStyle>;
}


export const RemoveRecipeButton = ({item, meal, style, removePlannedMeal, setRecipes, setRecipe}:RemoveRecipeButtonProps) => {
    const router = useRouter();
    return (
        <TouchableOpacity
            style={[styles.deleteIcon, style]}
            onPress={() => {
            if (setRecipes && item) {
                removeRecipe(item.id, () => {
                setRecipes((prev) => prev.filter((r) => r.id !== item.id));
                });
            }

            if (setRecipe && item) {
                removeRecipe(item.id, () => {
                setRecipe(undefined);
                router.back();
                });
            }

            if(removePlannedMeal && meal){
                removePlannedMeal(meal.recipe_id, meal.meal_type);
            }
            }}
        >
            <Ionicons name="trash-outline" size={20} color="#8A88A3" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    deleteIcon: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
})