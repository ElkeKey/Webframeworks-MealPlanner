import { useEffect, useState } from 'react';
import supabase from '@/lib/supabase';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
    const [session, setSession] = useState<any>(undefined);

    useEffect(() => {
        const checkSession = async () => {
            if (supabase) {
                const { data: { session } } = await supabase.auth.getSession();
                setSession(session);
            } else {
                setSession(null);
            }
        };

        checkSession();
    }, []);

    if (session === undefined) {
        return <ActivityIndicator />;
    }

    if (session === null) {
        return <Redirect href="/login" />;
    }

    return <Redirect href="/(tabs)/planner" />;
}