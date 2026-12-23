import { Recipe, TemporaryRecipeIngredient, TemporaryRecipeStep } from "@/types/recipe";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

interface Props {
  visible: boolean;
  recipe: Recipe;
  ingredients: TemporaryRecipeIngredient[];
  steps: TemporaryRecipeStep[];
}

export const CookModeControls = ({ visible, recipe, ingredients, steps }: Props) => {
  const currentSection = useRef<number>(0);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<boolean>(false);

  const speeches = [
    {
      position: 0,
      speech: `Welkom bij het recept voor ${recipe.name}. Dit recept is gemaakt voor ${recipe.servings} personen, en is klaargemaakt in ${recipe.prep_time_min} minuten.`,
    },
    ...ingredients.map((ingredient, index) => ({
      position: ingredient.position + 1,
      speech: `${index === 0 ? "De ingrediënten voor dit recept zijn: " : ""}${ingredient.position + 1}. ${ingredient.amount} ${ingredient.unit} ${ingredient.name}`,
    })),
    ...steps.map((step, index) => ({
      position: ingredients.length + 1 + index,
      speech: `${index === 0 ? "De stappen voor dit recept zijn: " : ""}${step.position + 1}. ${step.instruction}`,
    })),
  ];

  const changeCurrentSpeech = () => {
    const nextSpeech = speeches.find((s) => s.position === currentSection.current);

    if (nextSpeech) {
      console.log(nextSpeech.speech);
    }
  };

  const cookModeBack = () => {
    if (currentSection.current > 0) {
      currentSection.current--;
      changeCurrentSpeech();
    }
  };

  const cookModeForward = () => {
    if (currentSection.current < speeches.length - 1) {
      currentSection.current++;
      changeCurrentSpeech();
    }
  };

  const speak = (text: string) => {
    Speech.speak(text, {
      language: "nl-BE",
      onDone: () => setCurrentlyPlaying(false),
      onStopped: () => setCurrentlyPlaying(false),
      onError: () => setCurrentlyPlaying(false),
    });
  };

  const cookModePlay = async () => {
    const speech = speeches.find((s) => s.position === currentSection.current);

    if (speech && !(await Speech.isSpeakingAsync())) {
      speak(speech.speech);
      setCurrentlyPlaying(true);
    } else if (speech && (await Speech.isSpeakingAsync())) {
      Speech.stop();
      setCurrentlyPlaying(false);
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.floatingCookMode}>
      <TouchableOpacity onPress={cookModeBack} style={styles.floatingCookModeButton}>
        <Ionicons name="chevron-back-circle-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
      <TouchableOpacity onPress={cookModePlay} style={styles.floatingCookModeButton}>
        <Ionicons name={currentlyPlaying ? "stop-outline" : "play-outline"} size={24} color="#FFFFFF" />
      </TouchableOpacity>
      <TouchableOpacity onPress={cookModeForward} style={styles.floatingCookModeButton}>
        <Ionicons name="chevron-forward-circle-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingCookMode: {
    flexDirection: "row",
    position: "absolute",
    bottom: 100,
    alignSelf: "center",
    width: "50%",
    height: 60,
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 8,
    zIndex: 10,
  },
  floatingCookModeButton: {
    backgroundColor: "#6C4DF6",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
});