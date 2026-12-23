import supabase from "@/lib/supabase";
import { Recipe } from "@/types/recipe";
import { Ionicons } from "@expo/vector-icons"
import { StyleSheet, TouchableOpacity } from "react-native"

export const toggleFavorite = async (recipeId: string, isFavorite: boolean, setRecipes: () => void) => {
    if(supabase === undefined){
        return;
    }

  const { error } = await supabase
    .from('recipes')
    .update({ is_favorite: !isFavorite })
    .eq('id', recipeId);


  if (error) {
    console.error(error.message);
    return;
  }

  setRecipes();

};

interface FavoriteRecipeButtonProps{
    item: Recipe;
    setRecipes?: React.Dispatch<React.SetStateAction<Recipe[]>>;
    setRecipe?: React.Dispatch<React.SetStateAction<Recipe | undefined>>;
}

export const FavoriteRecipeButton = ({item, setRecipes, setRecipe}: FavoriteRecipeButtonProps) => {
    return(

    <TouchableOpacity
      style={styles.favoriteIcon}
      onPress={() =>
        toggleFavorite(item.id, item.is_favorite, () => {
          if (setRecipes) {
            setRecipes((prev) =>
              prev.map((rec) =>
                rec.id === item.id
                  ? { ...rec, is_favorite: !item.is_favorite }
                  : rec
              )
            );
          }

          if (setRecipe) {
            setRecipe((prev) =>
              prev ? { ...prev, is_favorite: !item.is_favorite } : prev
            );
          }
        })
      }
    >
      <Ionicons
        name={item.is_favorite ? "heart" : "heart-outline"}
        size={20}
        color="#6C4DF6"
      />
    </TouchableOpacity>
    )
}



const styles = StyleSheet.create({
  favoriteIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
})