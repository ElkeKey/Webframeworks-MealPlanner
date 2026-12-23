
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet, Alert, Image, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {useEffect, useState } from 'react';
import {TemporaryRecipeIngredient, TemporaryRecipeStep } from '@/types/recipe';
import { useAuth } from '@/context/AuthContext';
import supabase from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { getImageUrl } from '@/utils/getImageUrl';
import { IngredientModal } from '@/components/IngredientModal';
import { StepModal } from '@/components/StepModal';


const NewRecipe = () => {
    const {recipeId } = useLocalSearchParams<{ recipeId?: string }>();
    const isEditingRecipe : boolean = !!recipeId;


    const [recipeName, setRecipeName] = useState<string>("");
    const [recipeDescription, setRecipeDescription] = useState<string>("");
    const [recipeDuration, setRecipeDuration] = useState<string>("30");
    const [recipeServings, setRecipeServings] = useState<string>("2");

    const {userId, loading} = useAuth();
    
    const [ingredients, setIngredients] = useState<TemporaryRecipeIngredient[]>([]);
    const [steps, setSteps] = useState<TemporaryRecipeStep[]>([]);

    const [showIngredientModal, setShowIngredientModal] = useState(false);
    const [showStepModal, setShowStepModal] = useState(false);

    const [defaultServings, setDefaultServings] = useState<number>(2);

    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [newImageUrl, setNewImageUrl] = useState<string | null>(null);


    const getDefaultServings = async (): Promise<number> => {
        if(supabase === undefined || userId === null){
            return 2;
        }

        const {data, error} = await supabase
            .from("user_settings")
            .select("default_servings")
            .eq("user_id", userId)
            .single();

        if (error || !data || data.default_servings == null) {
            console.log("Unable to fetch default servings. Defaulting to 2.");
            return 2;
        }

        return data.default_servings;
    };


    const loadRecipeToEdit = async() => {
        if(!isEditingRecipe || !supabase || !userId || !recipeId){
            return;
        }

        const {data: recipeData, error: recipeError} = await supabase
            .from("recipes")
            .select("*")
            .eq("id", recipeId)
            .single();

        if(recipeError || !recipeData){
            console.error("Error loading recipe:", recipeError);
            Alert.alert("Fout", "Het recept kon niet worden geladen.");
            return;
        }

        const {data: ingredientsData, error: ingredientsError} = await supabase
            .from("ingredients")
            .select("*")
            .eq("recipe_id", recipeId)
            .order("position");

        const {data: stepsData, error: stepsError} = await supabase
            .from("recipe_steps")
            .select("*")
            .eq("recipe_id", recipeId)
            .order("position");

        if(ingredientsError || stepsError){
            console.error("Error loading recipe contents:", ingredientsError || stepsError);
            Alert.alert("Fout", "De ingrediënten of stappen konden niet worden geladen.");
            return;
        }

        setRecipeName(recipeData.name);
        setRecipeDescription(recipeData.description ?? "");
        setRecipeDuration(recipeData.prep_time_min?.toString() ?? "30");
        setRecipeServings(recipeData.servings?.toString() ?? defaultServings.toString());

        setIngredients(ingredientsData ?? []);
        setSteps(stepsData ?? []);

        if(recipeData.image_url){
            const signedUrl : string | undefined= await getImageUrl(recipeData.image_url);

            if(signedUrl){
                setImageUrl(signedUrl);
            }
        }
    };


    useEffect(() => {
        if(loading || !userId){
            return;
        }

        let canceled = false;

        const initialize = async () => {
            const servings = await getDefaultServings();

            if(canceled){
              return;
            }

            setDefaultServings(servings);

            if(!isEditingRecipe){
                setRecipeServings(servings.toString());
            }
            else{
                await loadRecipeToEdit();
            }
        };

        initialize();

        return () => {
            canceled = true;
        };

    }, [userId, loading, recipeId]);


    const removeIngredient = (ingredientIndex: number) => {
        setIngredients(prev => prev.filter((_, index) => index !== ingredientIndex)
        .map((ingredient, i) => ({...ingredient, position: i})));
    };

    const removeStep = (stepIndex: number) => {
        setSteps(prev => prev.filter((_, index) => index !== stepIndex)
        .map((step, index) => ({...step, position: index})));
    };


    const saveRecipe = async() => {

        const client = supabase;

        if(userId === null){
            Alert.alert("Geen geldige gebruiker", "We konden geen geldige gebruikers id vinden. Gelieve uit en opnieuw in te loggen.");
            return;
        }
        else if(!Number(recipeServings) || !Number(recipeDuration)){
            Alert.alert("Geen nummer.", "Het aantal personen of het aantal minuten bereidingstijd zijn geen geldige nummers.");
            return;
        }
        else if(recipeName.length <= 0){
            Alert.alert("Leeg veld.", "Vul de naam in van het recept.");
            return;
        }
        else if(ingredients.length <= 0 || steps.length <= 0){
            Alert.alert("Geen Ingrediënten of stappen toegevoegd.", "Voeg teminste een ingrediënt en/of stap toe.");
            return;
        }

        if(!client){
            return;
        }

        try {

            let savedRecipeId: string;

            if(isEditingRecipe && recipeId){

                const {error: recipeError} = await client
                    .from("recipes")
                    .update({
                        name: recipeName,
                        description: recipeDescription,
                        prep_time_min: Number(recipeDuration),
                        servings: Number(recipeServings)
                    })
                    .eq("id", recipeId);

                if(recipeError){
                    console.error(recipeError);
                    Alert.alert("Error", "Er is iets misgegaan bij het aanpassen van het recept.");
                    return;
                }

                savedRecipeId = recipeId;

            }
            else{

                const newRecipe = {
                    name: recipeName,
                    description: recipeDescription,
                    prep_time_min: Number(recipeDuration),
                    servings: Number(recipeServings),
                    user_id: userId,
                    created_at: new Date().toISOString(),
                    image_url: null,
                    is_favorite: false
                };

                const {data, error: recipeError} = await client
                    .from("recipes")
                    .insert(newRecipe)
                    .select()
                    .single();

                if(recipeError || !data){
                    console.error(recipeError);
                    Alert.alert("Error", "Er is iets misgegaan bij het opslaan van dit recept.");
                    return;
                }

                savedRecipeId = data.id;
            }

            if(newImageUrl){
                const imagePath = await uploadRecipeImage();

                if(imagePath){
                    const {error: imageError} = await client
                        .from("recipes")
                        .update({image_url: imagePath})
                        .eq("id", savedRecipeId);

                    if(imageError){
                        console.error(imageError);
                        Alert.alert("Waarschuwing", "Recept opgeslagen, maar de afbeelding kon niet worden gekoppeld.");
                        return;
                    }
                }
            }


            if(isEditingRecipe){

                const {error: deleteIngredientsError} = await client
                    .from("ingredients")
                    .delete()
                    .eq("recipe_id", savedRecipeId);

                if(deleteIngredientsError){
                    console.error(deleteIngredientsError);
                    Alert.alert("Error", "De bestaande ingrediënten konden niet worden vervangen.");
                    return;
                }

                const {error: deleteStepsError} = await client
                    .from("recipe_steps")
                    .delete()
                    .eq("recipe_id", savedRecipeId);

                if(deleteStepsError){
                    console.error(deleteStepsError);
                    Alert.alert("Error", "De bestaande stappen konden niet worden vervangen.");
                    return;
                }
            }


            const newIngredients = ingredients.map((ingredient, index) => ({
                name: ingredient.name,
                amount: ingredient.amount,
                unit: ingredient.unit,
                position: index,
                user_id: userId,
                recipe_id: savedRecipeId
            }));

            const {error: ingredientsError} = await client
                .from("ingredients")
                .insert(newIngredients);

            if(ingredientsError){
                console.error(ingredientsError);
                Alert.alert("Error", "Er is iets misgegaan bij het opslaan van de ingrediënten.");
                return;
            }


            const newSteps = steps.map((step, index) => ({
                instruction: step.instruction,
                position: index,
                user_id: userId,
                recipe_id: savedRecipeId
            }));

            const {error: stepsError} = await client
                .from("recipe_steps")
                .insert(newSteps);

            if(stepsError){
                console.error(stepsError);
                Alert.alert("Error", "Er is iets misgegaan bij het opslaan van de stappen.");
                return;
            }

            Alert.alert(
                isEditingRecipe ? "Recept succesvol aangepast!" : "Recept succesvol aangemaakt!"
            );

            router.back();

        } catch (error) {
            console.log(error);
            Alert.alert("Error", "Er is iets misgegaan bij het opslaan van het recept.");
        }
    };


    const pickImage = async() => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if(!permission.granted){
            Alert.alert(
                'Toestemming vereist',
                'We hebben toegang tot je foto’s nodig zodat je een afbeelding aan je recept kunt toevoegen.'
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.8
        });

        if(!result.canceled){
            setImageUrl(result.assets[0].uri);
            setNewImageUrl(result.assets[0].uri);
        }
    };


    const uploadRecipeImage = async () => {
        if (!supabase || !userId || !newImageUrl){
            return null;
        }

        const response = await fetch(newImageUrl);
        const file = await response.blob();

        const filePath = `${userId}/${Date.now()}.jpg`;

        const { error } = await supabase.storage
            .from('recipe-images')
            .upload(filePath, file, {
                contentType: 'image/jpeg',
            });

        if (error){
            throw error;
        }

        return filePath;
    };


    return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <TouchableOpacity
        style={styles.imageBox}
        activeOpacity={0.7}
        onPress={pickImage}
        >
        {imageUrl ? (
            <Image
            source={{ uri: imageUrl }}
            style={styles.recipeImage}
            />
        ) : (
            <>
            <Ionicons name="image-outline" size={32} color="#B8B5D1" />
            <Text style={styles.imageText}>Foto toevoegen</Text>
            </>
        )}
        </TouchableOpacity>

          <Text style={styles.label}>Naam *</Text>
          <TextInput
            style={styles.input}
            placeholder="Bijv. Pasta met pesto"
            placeholderTextColor="#B8B5D1"
            value={recipeName}
            onChangeText={setRecipeName}
          />

          <Text style={styles.label}>Beschrijving</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Korte beschrijving..."
            placeholderTextColor="#B8B5D1"
            multiline
            value={recipeDescription}
            onChangeText={setRecipeDescription}
          />

          <View style={styles.twoCols}>
            <View style={styles.col}>
              <Text style={styles.label}>Bereidingstijd (min)</Text>
              <TextInput
                style={styles.input}
                placeholder="30"
                placeholderTextColor="#B8B5D1"
                keyboardType="number-pad"
                value={recipeDuration}
                onChangeText={setRecipeDuration}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Aantal personen</Text>
              <TextInput
                style={styles.input}
                placeholder={defaultServings.toString()}
                placeholderTextColor="#B8B5D1"
                keyboardType="number-pad"
                value={recipeServings}
                onChangeText={setRecipeServings}
              />
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingrediënten</Text>
            <TouchableOpacity style={styles.smallButton} onPress={() => setShowIngredientModal(true)}>
              <Ionicons name="add" size={16} color="#6C4DF6" />
              <Text style={styles.smallButtonText}>Ingrediënt toevoegen</Text>
            </TouchableOpacity>
          </View>

          {ingredients.map((item, index) => (
            <View key={index} style={styles.row}>
            <TextInput
            key={`amount-${index}-${ingredients.length}`}
            style={[styles.rowInput, styles.amountInput]}
            defaultValue={item.amount.toString()}
            placeholder="Hoev."
            placeholderTextColor="#B8B5D1"
            keyboardType="decimal-pad"
            onChangeText={(text) => {
                const amount = Number(text.replace(",", "."));
                if (Number.isNaN(amount)) return;
                setIngredients(prev => prev.map((ingredient, i) => i === index ? {...ingredient, amount} : ingredient));
            }}
            />
              <TextInput
                style={[styles.rowInput, styles.unitInput]}
                value={item.unit.toString()}
                placeholder="Eenh."
                placeholderTextColor="#B8B5D1"
                onChangeText={(text) => {setIngredients(prev => prev.map((ingredient, i) => i === index ? {...ingredient, unit: text} : ingredient))}}
              />
              <TextInput
                style={[styles.rowInput, styles.flex]}
                value={item.name}
                placeholder="Ingrediënt"
                placeholderTextColor="#B8B5D1"
                onChangeText={(text) => setIngredients(prev => prev.map((ingredient, i) => i === index ? {...ingredient, name: text} : ingredient))}
              />
              <TouchableOpacity hitSlop={8} onPress={() => removeIngredient(index)}>
                <Ionicons name="trash-outline" size={20} color="#8A88A3" />
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bereidingsstappen</Text>
            <TouchableOpacity style={styles.smallButton} onPress={() => setShowStepModal(true)}>
              <Ionicons name="add" size={16} color="#6C4DF6" />
              <Text style={styles.smallButtonText}>Stap toevoegen</Text>
            </TouchableOpacity>
          </View>

          {steps.map((step, index) => (
            <View key={index} style={styles.row}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <TextInput
                style={[styles.rowInput, styles.flex]}
                value={step.instruction}
                placeholder="Beschrijf de stap..."
                placeholderTextColor="#B8B5D1"
                multiline
                onChangeText={(text) => setSteps(prev => prev.map((step, i) => i === index ? {...step, instruction: text} : step))}
              />
              <TouchableOpacity hitSlop={8} onPress={() => removeStep(index)}>
                <Ionicons name="trash-outline" size={20} color="#8A88A3" />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity style={styles.saveButton} onPress={saveRecipe}>
            <Text style={styles.saveText}>Opslaan</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <IngredientModal
        visible={showIngredientModal}
        userId={userId}
        onClose={() => setShowIngredientModal(false)}
        onAdd={(name, amount, unit, user_id) =>
          setIngredients((prev) => [...prev, { name, amount, unit, position: prev.length, user_id }])
        }
      />
      <StepModal
        visible={showStepModal}
        userId={userId}
        onClose={() => setShowStepModal(false)}
        onAdd={(instruction, user_id) =>
          setSteps((prev) => [...prev, { instruction, position: prev.length, user_id }])
        }
      />
    </SafeAreaView>
  );
};

export default NewRecipe;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF9FF' },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  recipeImage: {
  width: '100%',
  height: '100%',
  borderRadius: 12,
  },

  imageBox: {
    height: 150,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CFC6FB',
    backgroundColor: '#F1EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 20,
  },
  imageText: { fontSize: 14, fontWeight: '600', color: '#6C4DF6' },

  label: { fontSize: 13, fontWeight: '600', color: '#1F1B3A', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E6F4',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F1B3A',
    marginBottom: 16,
  },
  textArea: { height: 90, textAlignVertical: 'top' },

  twoCols: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1F1B3A' },
  smallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#6C4DF6',
    backgroundColor: '#fff',
  },
  smallButtonText: { fontSize: 13, fontWeight: '600', color: '#6C4DF6' },

  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  rowInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E6F4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F1B3A',
  },
  amountInput: { width: 64 },
  unitInput: { width: 64 },

  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#6C4DF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  saveButton: {
    marginTop: 24,
    backgroundColor: '#6C4DF6',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});


