export interface Recipe {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  prep_time_min: number | null;
  servings: number | null;
  image_url: string | null;
  is_favorite: boolean;
  created_at: string;
}

export interface RecipeStep {
  id: string;
  user_id: string;
  recipe_id: string;
  position: number;
  instruction: string;
}

export interface RecipeIngredient {
  id: string;
  user_id: string;
  recipe_id: string;
  name: string;
  amount: number;
  unit: string;
  position: number;
}

export interface TemporaryRecipeIngredient {
    id?: string;
    user_id: string;
    name: string;
    amount: number;
    unit: string;
    position: number;
}

export interface TemporaryRecipeStep {
  id?: string;
  user_id: string;
  position: number;
  instruction: string;
}

export interface TemporaryRecipe{
    user_id: string;
    name: string;
    description: string | null;
    prep_time_min: number | null;
    servings: number | null;
    image_url: string | null;
    is_favorite: boolean;
    created_at: string;
}

export interface RecipeWithIngredients{
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  prep_time_min: number | null;
  servings: number | null;
  image_url: string | null;
  is_favorite: boolean;
  created_at: string;
  ingredients: RecipeIngredient[];
}