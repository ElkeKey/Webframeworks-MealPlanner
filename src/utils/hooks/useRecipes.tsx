import { useAuth } from "@/context/AuthContext";
import supabase from "@/lib/supabase";
import { Recipe } from "@/types/recipe";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { getImageUrl } from "../getImageUrl";

const useRecipes = () => {
  const { userId, loading } = useAuth();
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const fetchRecipes = async () => {
        const client = supabase;

        if (client && userId && !loading) {
          const { data, error } = await client
            .from("recipes")
            .select("*")
            .eq("user_id", userId);

          if (error) {
            Alert.alert(
              "Recepten zoeken.",
              "Er ging iets fout bij het zoeken van de recepten.",
            );
            return;
          }

          if (data) {
            const recipesWithImages = await Promise.all(
              data.map(async (recipe) => {
                if (!recipe.image_url) {
                  return recipe;
                }

                const signedUrl: string | undefined = await getImageUrl(
                  recipe.image_url,
                );

                if (signedUrl === undefined) {
                  return recipe;
                }

                return {
                  ...recipe,
                  image_url: signedUrl,
                };
              }),
            );

            if (!cancelled) {
              setRecipes(recipesWithImages);
            }
          }
        }
      };

      fetchRecipes();

      return () => {
        cancelled = true;
      };
    }, [userId, loading]),
  );

  return { recipes, setRecipes };
};

export default useRecipes;
