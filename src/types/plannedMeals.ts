export interface PlannedMeals{
    id: string;
    user_id: string;
    recipe_id: string;
    date: string;
    meal_type: string;
}


export interface TemporaryPlannedMeals{
    user_id: string;
    recipe_id: string;
    date: string;
    meal_type: string;
}