import { useAuth } from "@/context/AuthContext";
import { PlannedMeals } from "@/types/plannedMeals";
import useRecipes from "./useRecipes";
import { RecipeIngredient, RecipeWithIngredients } from "@/types/recipe";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { filterDuplicateMeals, getIngredients, getLatestWeek1Date } from "../shoppingHelper";


export const useIngredients = (
  plannedMeals: PlannedMeals[],
  selectedWeek: number,
) => {
  const { userId, loading } = useAuth();

  const { recipes } = useRecipes();

  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const loadRecipeIngredients = async () => {
        if (!userId || loading) {
          return;
        }

        const sundayWeek1 = getLatestWeek1Date();

        const mondayWeek1 = getLatestWeek1Date();
        mondayWeek1.setDate(mondayWeek1.getDate() - 6);

        const sundayWeek2 = getLatestWeek1Date();
        sundayWeek2.setDate(sundayWeek2.getDate() + 7);

        const latestWeek1Date = sundayWeek1.toLocaleDateString("en-CA");
        const mondayWeek1Date = mondayWeek1.toLocaleDateString("en-CA");
        const sundayWeek2Date = sundayWeek2.toLocaleDateString("en-CA");

        const recipesWithIngredients: RecipeWithIngredients[] = [];

        const plannedMealsForWeek: PlannedMeals[] = [];

        for (const rec of recipes) {
          const recipeIngredients = await getIngredients(rec.id);
          recipesWithIngredients.push({
            ...rec,
            ingredients: recipeIngredients,
          });
        }

        for (const meal of plannedMeals) {
          if (selectedWeek === -1 && meal.date >= mondayWeek1Date && meal.date <= sundayWeek2Date) {
            //Show everything
            plannedMealsForWeek.push(meal);
          } else if (selectedWeek === 0 && meal.date <= latestWeek1Date && meal.date >= mondayWeek1Date) {
            //show week 1
            plannedMealsForWeek.push(meal);
          } else if (selectedWeek === 1 && meal.date > latestWeek1Date && meal.date >= mondayWeek1Date && meal.date <= sundayWeek2Date) {
            //Show week 2
            plannedMealsForWeek.push(meal);
          }
        }

        const combinedIngredients: RecipeIngredient[] = filterDuplicateMeals(
          plannedMealsForWeek,
          recipesWithIngredients,
        );

        if (!cancelled) {
          setIngredients(combinedIngredients);
        }
      };

      loadRecipeIngredients();

      return () => {
        cancelled = true;
      };
    }, [userId, loading, recipes, selectedWeek]),
  );

  return { ingredients, setIngredients };
};