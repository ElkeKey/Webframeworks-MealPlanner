import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';
import {createClient, SupabaseClient} from '@supabase/supabase-js';

const supabaseUrl : string | undefined = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey : string | undefined = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let supabase : SupabaseClient | undefined = undefined;

if(supabaseUrl && supabaseKey){
    supabase = createClient(supabaseUrl, supabaseKey, {
        auth: {
            storage: AsyncStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false
        }
    })
}

export default supabase;
