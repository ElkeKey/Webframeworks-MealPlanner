import supabase from "@/lib/supabase";
import { PlannedMeals } from "@/types/plannedMeals";
import { RecipeIngredient, RecipeWithIngredients } from "@/types/recipe";

export const getIngredients = async (recipeId: string) => {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .eq("recipe_id", recipeId);

  if (error) {
    console.error(error.message);
    return [];
  }

  return data ?? [];
};

export const getLatestWeek1Date = () => {
  const date = new Date();

  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + 6);

  return date;
};

export const filterDuplicateMeals = (
  meals: PlannedMeals[],
  recipesWithIngredients: RecipeWithIngredients[],
) => {
  const combinedIngredients: RecipeIngredient[] = [];

  for (const meal of meals) {
    const recipeForMeal = recipesWithIngredients.find(
      (r) => r.id === meal.recipe_id,
    );

    if (recipeForMeal) {
      for (const ingredient of recipeForMeal.ingredients) {
        if (
          !combinedIngredients.some(
            (ci) =>
              ci.name.trim().toLowerCase() ===
                ingredient.name.trim().toLowerCase() &&
              ci.unit.trim().toLowerCase() ===
                ingredient.unit.trim().toLowerCase(),
          )
        ) {
          combinedIngredients.push({ ...ingredient });
        } else {
          const combinedIngredientExisting: RecipeIngredient | undefined =
            combinedIngredients.find(
              (ci) =>
                ci.name.trim().toLowerCase() ===
                  ingredient.name.trim().toLowerCase() &&
                ci.unit.trim().toLowerCase() ===
                  ingredient.unit.trim().toLowerCase(),
            );

          if (combinedIngredientExisting) {
            combinedIngredientExisting.amount += ingredient.amount;
          }
        }
      }
    }
  }

  return combinedIngredients;
};
