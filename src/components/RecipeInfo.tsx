import { Recipe } from "@/types/recipe";
import { Image, StyleSheet, Text, View } from "react-native";

export const RecipeInfo =({ recipe }: { recipe: Recipe }) => {
  return (
    <>
      {recipe.image_url ? (
        <Image source={{ uri: recipe.image_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}

      <View style={styles.info}>
        <Text style={styles.name}>{recipe.name}</Text>
        <View style={styles.details}>
          <Text>{recipe.prep_time_min} min</Text>
          <Text>{recipe.servings} pers</Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  image: { width: 65, height: 65, borderRadius: 10 },
  placeholder: { backgroundColor: "#E8E5F2" },
  info: { flex: 1, gap: 8 },
  name: { fontSize: 15, fontWeight: "600", color: "#1F1B3A" },
  details: { flexDirection: "row", gap: 12 },
});