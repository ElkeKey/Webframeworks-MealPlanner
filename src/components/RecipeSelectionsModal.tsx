import { Recipe } from "@/types/recipe";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, Modal, TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { RecipeInfo } from "./RecipeInfo";

interface RecipeSelectionsModalProps{

    title: string;
    recipes: Recipe[];
    selectedRecipes?: string[];
    modalVisible: boolean;
    isMealPlanning : boolean;
    setModalVisible: (visible: boolean) => void;
    selectRecipe?: (selectedRecipe : Recipe) => void;
    addRecipesToDay?: () => void;
    onClose?: () => void;
}


const RecipeSelectionsModal = ({
  title,
  recipes,
  selectedRecipes,
  modalVisible,
  isMealPlanning,
  setModalVisible,
  selectRecipe,
  addRecipesToDay,
  onClose
}: RecipeSelectionsModalProps) => {

    const router = useRouter();

    const closeModal = () => {
      onClose?.();
      setModalVisible(false);
    };

    return(
    <Modal
      visible={modalVisible}
      animationType='fade'
      transparent={true}
      onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={closeModal}
              >
                <Ionicons name="close" size={22} color="#1F1B3A" />
              </TouchableOpacity>
            </View>
          <FlatList
          ListEmptyComponent={
            <View style={{ alignItems: 'center', padding: 30 }}>
              <Ionicons name="restaurant-outline" size={40} color="#8A88A3" />
              <Text style={{ color: '#8A88A3', marginTop: 12, fontSize: 15 }}>
                Geen recepten gevonden
              </Text>
            </View>
          }
            data={isMealPlanning ? recipes : recipes.filter(r => r.is_favorite)}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.favoriteRecipeCard, selectedRecipes?.includes(item.id) && styles.selectedRecipeCard]} onPress={!isMealPlanning ? () => {router.push(`/recipes/${item.id}`); setModalVisible(false)} : selectRecipe ? () => selectRecipe(item) : () => {}}>

                <RecipeInfo recipe={item} />

                {item.is_favorite ? <Ionicons name="heart" size={20} color="#6C4DF6" /> : <Ionicons name="heart-outline" size={20} color="#6C4DF6" />}
              </TouchableOpacity>
            )}
          />
          </View>
        </View>
        {isMealPlanning && selectedRecipes && selectedRecipes.length > 0 && (
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity style={styles.bottomButton} onPress={addRecipesToDay}>
              <Text style={styles.bottomButtonText}>
                Voeg {selectedRecipes?.length} recept(en) toe
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </Modal>
    )
}

export default RecipeSelectionsModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 15, 40, 0.4)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    height: '75%',
    backgroundColor: '#FAF9FF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F1B3A',
  },

  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  favoriteRecipeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    gap: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E5F2',
  },

  selectedRecipeCard: {
    borderColor: '#6C4DF6',
    borderWidth: 2,
  },

  bottomButtonContainer: {
    paddingTop: 16,
    paddingBottom: 30,
    backgroundColor: '#FAF9FF',
  },

  bottomButton: {
    width: '85%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#6C4DF6',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    shadowColor: '#6C4DF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  bottomButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
})