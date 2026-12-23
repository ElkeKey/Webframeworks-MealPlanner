import { useAuth } from "@/context/AuthContext";
import supabase from "@/lib/supabase";
import { PlannedMeals } from "@/types/plannedMeals";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export const usePlannedMeals = (date?: string) => {
    const {userId, loading} = useAuth();
    const [plannedMeals, setPlannedMeals] = useState<PlannedMeals[]>([]);

    const getPlannedMeals = useCallback(async () => {
        if (!supabase || !userId || loading) {
            return;
        }

        let query = supabase
            .from("planned_meals")
            .select("*");

        if (date) {
            query = query.eq("date", date);
        }

        const { data, error } = await query;

        if (error) {
            console.error(error.message);
            return;
        }

        if (data){
         setPlannedMeals(data);
        }


    }, [date, userId, loading]);

    useFocusEffect(
    useCallback(() => {
        getPlannedMeals();
    }, [getPlannedMeals])
    );

    return { plannedMeals, setPlannedMeals, getPlannedMeals };
}