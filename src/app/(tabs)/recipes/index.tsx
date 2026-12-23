import { FavoriteRecipeButton } from "@/components/FavoriteRecipeButton";
import RecipeSelectionsModal from "@/components/RecipeSelectionsModal";
import { RemoveRecipeButton } from "@/components/RemoveRecipeButton";
import { SearchBar } from "@/components/SearchBar";
import { useAuth } from "@/context/AuthContext";
import useRecipes from "@/utils/hooks/useRecipes";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Recipes() {
  const router = useRouter();
  const { userId, loading } = useAuth();

  const { recipes, setRecipes } = useRecipes();

  const [searchQuery, setSearchQuery] = useState("");
  const [favoritesVisible, setFavoritesVisible] = useState(false);

  const filteredRecipes = recipes.filter((r) =>
    r.name.toLowerCase().trim().includes(searchQuery.toLowerCase().trim()),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Recepten</Text>
      </View>
      <View style={styles.headerActions}>
        <View style={{ flex: 1 }}>
          <SearchBar
            search={searchQuery}
            setSearch={setSearchQuery}
            placeholder="Zoek recepten..."
          />
        </View>

        <TouchableOpacity
          style={styles.favoritesButton}
          onPress={() => setFavoritesVisible(true)}
        >
          <Ionicons name="heart" size={22} color="#6C4DF6" />
        </TouchableOpacity>
      </View>
      <FlatList
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        data={filteredRecipes}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={60} color="#B8B5D1" />

            <Text style={styles.emptyTitle}>Nog geen recepten!</Text>

            <Text style={styles.emptyDescription}>
              Voeg je eerste recept toe en begin je eigen receptenboek te
              vullen.
            </Text>

            <TouchableOpacity
              style={styles.emptyAddButton}
              onPress={() => router.push("/recipes/new")}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.emptyAddButtonText}>Recept toevoegen</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.recipeCard}
            activeOpacity={0.7}
            onPress={() => router.push(`/recipes/${item.id}`)}
          >
            <View style={styles.imageContainer}>
              {item.image_url ? (
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.recipeImage}
                />
              ) : (
                <View style={styles.recipeImagePlaceholder} />
              )}

              <FavoriteRecipeButton item={item} setRecipes={setRecipes}></FavoriteRecipeButton>
              <RemoveRecipeButton item={item} setRecipes={setRecipes}></RemoveRecipeButton>
            </View>

            <View style={styles.recipeInfo}>
              <Text style={styles.recipeName}>{item.name}</Text>

              <View style={styles.recipeDetails}>
                <Text>{item.prep_time_min} min</Text>
                <Text>{item.servings} pers</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      ></FlatList>

      {recipes.length > 0 && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/recipes/new")}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      <RecipeSelectionsModal
        selectedRecipes={[]}
        isMealPlanning={false}
        recipes={recipes}
        modalVisible={favoritesVisible}
        setModalVisible={setFavoritesVisible}
        title="Favorieten"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF9FF",
    paddingHorizontal: 20,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F1B3A",
    marginTop: 16,
  },

  emptyDescription: {
    fontSize: 14,
    color: "#8A88A3",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },

  emptyAddButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#6C4DF6",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 20,
  },

  emptyAddButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  imageContainer: {
    position: "relative",
  },

  addButton: {
    position: "absolute",
    bottom: 100, 
    right: 20,
    zIndex: 10,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#6C4DF6",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  recipeImagePlaceholder: {
    width: "100%",
    height: 130,
    backgroundColor: "#E8E5F2",
  },

  recipeCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8E5F2",
  },

  recipeImage: {
    width: "100%",
    height: 130,
    resizeMode: "cover",
  },

  recipeInfo: {
    padding: 12,
    gap: 8,
  },

  recipeName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F1B3A",
  },

  recipeDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  header: {
    marginTop: 16,
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1F1B3A",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  favoritesButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E5F2",
    alignItems: "center",
    justifyContent: "center",
  },
});
