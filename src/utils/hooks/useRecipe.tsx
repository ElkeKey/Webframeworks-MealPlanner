import { useAuth } from "@/context/AuthContext";
import supabase from "@/lib/supabase";
import { Recipe, RecipeIngredient, RecipeStep } from "@/types/recipe";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { getImageUrl } from "../getImageUrl";

export const useRecipe = (id: string | undefined) => {
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [steps, setSteps] = useState<RecipeStep[]>([]);
  const [recipe, setRecipe] = useState<Recipe>();
  const { userId, loading } = useAuth();

  useFocusEffect(
    useCallback(() => {
      if (!id || !userId || loading || !supabase) {
        return;
      }

      let canceled = false;

      const findRecipe = async () => {
        if (supabase && userId && !loading) {
          const { data, error } = await supabase
            .from("recipes")
            .select("*")
            .eq("id", id)
            .single();

          if (error) {
            Alert.alert(
              "Recept zoeken.",
              "Er ging iets fout bij het zoeken van het recept.",
            );
            return;
          }

          if (!canceled && data) {
            const { data: ingredientData, error: ingredientError } =
              await supabase
                .from("ingredients")
                .select("*")
                .eq("recipe_id", id)
                .order("position");

            const { data: stepData, error: stepError } = await supabase
              .from("recipe_steps")
              .select("*")
              .eq("recipe_id", id)
              .order("position");

            let recipeWithImage = data;

            if (recipeWithImage.image_url) {
              const signedUrl: string | undefined = await getImageUrl(
                recipeWithImage.image_url,
              );

              if (signedUrl === undefined) {
                console.log("No image url found for this image.");
              } else {
                recipeWithImage = {
                  ...data,
                  image_url: signedUrl,
                };
              }
            }

            if (!canceled) {
              if (ingredientError || stepError) {
                Alert.alert(
                  "Error",
                  "Ingrediënten of bereiding konden niet worden opgehaald.",
                );
                return;
              }

              setRecipe(recipeWithImage);
              setIngredients(ingredientData ?? []);
              setSteps(stepData ?? []);
            }
          }
        }
      };

      findRecipe();

      return () => {
        canceled = true;
      };
    }, [id, userId, loading]),
  );

  return { recipe, setRecipe, ingredients, setIngredients, steps, setSteps };
};
