
import { useState } from 'react';
import { View, Text, Pressable, KeyboardAvoidingView, Platform, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import supabase from '@/lib/supabase';
import { AuthHeader } from '@/components/AuthHeader';
import { AuthInput } from '@/components/AuthInput';

const C = { primary: '#6C4DF6', light: '#EFEBFF', bg: '#F7F7FC', border: '#E8E6F4', text: '#1E1B3A', muted: '#8A88A3' };

const Register = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');


    const validatePassword = (password: string): string | null => {
        if (password.length < 8) {
            return "Je wachtwoord moet minstens 8 tekens bevatten.";
        }

        if (password === password.toLowerCase()) {
            return "Je wachtwoord moet minstens één hoofdletter bevatten.";
        }

        if (password === password.toUpperCase()) {
            return "Je wachtwoord moet minstens één kleine letter bevatten.";
        }

        if (!password.split('').some(char => '0123456789'.includes(char))) {
            return "Je wachtwoord moet minstens één cijfer bevatten.";
        }

        return null;
    };

    const registerAccount = async () => {
        if (!email || !password) {
            Alert.alert(
                "Ontbrekende gegevens",
                "Vul je e-mailadres en wachtwoord in."
            );
            return;
        }

        const passwordError = validatePassword(password);

        if (passwordError) {
            Alert.alert("Ongeldig wachtwoord", passwordError);
            return;
        }

        if (!supabase) {
            Alert.alert(
                "Verbindingsfout",
                "Er kon geen verbinding worden gemaakt met de server."
            );
            return;
        }

        const { data, error } = await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password: password
        });

        if (error) {
            Alert.alert("Registratie mislukt", error.message);
            return;
        }
        else if (data.user && !data.session) {
            Alert.alert(
                "Account aangemaakt!",
                "Controleer je mailbox om je account te bevestigen."
            );
        }
        else {
            Alert.alert(
                "Account aangemaakt!",
                "Je account is succesvol aangemaakt."
            );
        }

        await supabase.from("user_settings").insert({
        user_id: data.user?.id,
        reminder_enabled: false,
        reminder_time: '18:00:00',
        default_servings: 2,
        });

        if (data.session) {
            await supabase.auth.signOut();
            router.replace("/login");
        }
    };


    return (
    <SafeAreaView style={s.screen}>
        <KeyboardAvoidingView style={s.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <AuthHeader title="Account aanmaken" sub="Registreer om je weekplanning te beginnen." />

        <View style={{ gap: 14, marginTop: 24 }}>
            <AuthInput label="E-mail" placeholder="naam@voorbeeld.be" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <AuthInput label="Wachtwoord" placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />

            <Pressable style={s.button} onPress={registerAccount}>
            <Text style={s.buttonText}>Registreren</Text>
            </Pressable>
        </View>

        <Text style={s.footer}>
            Al een account? <Link href="/login" style={s.link}>Inloggen</Link>
        </Text>
        </KeyboardAvoidingView>
    </SafeAreaView>
    );
}

export default Register;

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  button: { backgroundColor: C.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', marginTop: 24, color: C.muted, fontSize: 14 },
  link: { color: C.primary, fontWeight: '700' },
});
