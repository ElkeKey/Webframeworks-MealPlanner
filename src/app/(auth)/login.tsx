import { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import supabase from '@/lib/supabase';


const C = { primary: '#6C4DF6', light: '#EFEBFF', bg: '#F7F7FC', border: '#E8E6F4', text: '#1E1B3A', muted: '#8A88A3' };

const Login = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginUser = async() => {
        if (!email || !password) {
            Alert.alert(
                "Ontbrekende gegevens",
                "Vul je e-mailadres en wachtwoord in."
            );
            return;
        }

        if (!supabase) {
            Alert.alert(
                "Verbindingsfout",
                "Er kon geen verbinding worden gemaakt met de server."
            );
            return;
        }

        const {data, error} = await supabase.auth.signInWithPassword({email: email.trim().toLowerCase(), password: password});

        if(error){
            Alert.alert("Inloggen mislukt.", error.message);
        }
        else{
            Alert.alert("Successvol ingelogd!", "Je bent successvol ingelogd!");
            router.replace("/(tabs)/planner");
        }
  }

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={s.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.logo}>
          <Ionicons name="restaurant" size={32} color={C.primary} />
        </View>
        <Text style={s.title}>Welkom terug</Text>
        <Text style={s.sub}>Log in om je weekplanning te bekijken.</Text>

        <View style={{ gap: 14, marginTop: 24 }}>
          <View style={{ gap: 6 }}>
            <Text style={s.label}>E-mail</Text>
            <TextInput
              style={s.input}
              placeholder="naam@voorbeeld.be"
              placeholderTextColor="#B5B3C6"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={s.label}>Wachtwoord</Text>
            <TextInput
              style={s.input}
              placeholder="••••••••"
              placeholderTextColor="#B5B3C6"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
          <Pressable style={s.button} onPress={loginUser}>
            <Text style={s.buttonText}>Inloggen</Text>
          </Pressable>
        </View>

        <Text style={s.footer}>
          Nog geen account? <Link href="/register" style={s.link}>Registreer</Link>
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default Login;

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.light, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: C.text },
  sub: { fontSize: 15, color: C.muted, marginTop: 6 },
  label: { fontSize: 14, fontWeight: '600', color: C.text },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: C.text },
  button: { backgroundColor: C.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', marginTop: 24, color: C.muted, fontSize: 14 },
  link: { color: C.primary, fontWeight: '700' },
});