
import { useCallback, useEffect, useState } from 'react';
import { Switch, Text, TouchableOpacity, View, StyleSheet, Modal, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import supabase from '@/lib/supabase';
import DateTimePicker, { DateTimePickerChangeEvent } from "@react-native-community/datetimepicker";
import { useAuth } from '@/context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { AuthError } from '@supabase/supabase-js';

import * as Notifications from 'expo-notifications';

export default function Settings() {
  const router = useRouter();

  const {userId, loading} = useAuth();

  const today = new Date();

  const [defaultServings, setDefaultServings] = useState<number>(2);

  const [reminderEnabled, setReminderEnabled] = useState<boolean>(false);
  const [reminder, setReminder] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0)
  );

  const [isChangingSettings, setIsChangingSettings] = useState<boolean>(false);
  const [isVerified, setIsVerified] = useState<boolean>(false);

  const [generatedCode, setGeneratedCode] = useState<string>("");
  
  const [newEmail, setNewEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [newPasswordVerify, setNewPasswordVerify] = useState<string>("");

  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [showServingsPicker, setShowServingsPicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
    let cancelled = false;

    const client = supabase;

    if(loading || !userId || !client){
      return;
    }

    const loadUserSettings = async() => {
        const {data : userData, error: userError} = await client.auth.getUser();

        const {data, error: servingsError} = await client.from("user_settings").select("*").eq("user_id", userId).single();

        const savedNotificationId = await AsyncStorage.getItem(`reminderId_${userId}`);

        if (!cancelled) {
          setReminderEnabled(savedNotificationId !== null);
        }

        if(!userError && !servingsError && userData && userData.user.email && !cancelled && data){
          setNewEmail(userData.user.email);
          setDefaultServings(data.default_servings);
          
          const dateTime : string[] = data.reminder_time.split(":");

          setReminder(new Date(today.getFullYear(), today.getMonth(), today.getDate(), Number(dateTime[0]), Number(dateTime[1])))
        }
    }

    loadUserSettings();


    return () => {
      setIsVerified(false);
      setIsChangingSettings(false);
      cancelled = true;
    }
  }, [userId, loading]))


  const handleLogout = async() => {
    if(supabase){
        await cancelReminder();
        await supabase.auth.signOut();
        router.replace('/(auth)/login');
    }
  }

  const setServings = async(amount : number) => {
    setDefaultServings(amount);

    if(supabase && userId && !loading){
      const {error} = await supabase.from("user_settings").update({default_servings: amount}).eq("user_id", userId);

      if(error){
        console.error(error.message);
      }
    }
  }

  const sendVerificationCode = async() => {
    if(supabase && newEmail.length > 0){

      const genCode : string = String(Math.floor(100000 + Math.random() * 900000))

      setGeneratedCode(genCode);
      console.log(genCode);
      setIsChangingSettings(true)


    }
  }

  const checkVerificationCode = async(code: string) => {
    if(code.length < 6){
      return;
    }

    if(generatedCode === code.trim()){
      setIsVerified(true);
      
    }
    else{
      Alert.alert("Verificatie code is fout.", "De ingevoerde verificatie code is niet juist.")
    }
  }

  const checkNewSettings = async() => {

    if(supabase){
      let error : AuthError | null = null;

      if(newPassword.length > 0 && newPasswordVerify.length > 0 && newPassword === newPasswordVerify){
        const {error: userError} = await supabase.auth.updateUser({
          email: newEmail,
          password: newPassword
        });

        error = userError;

      }
      else if(newPassword === newPasswordVerify){
        const {error: userError} = await supabase.auth.updateUser({
          email: newEmail
        });
        error = userError;
      }
      else{
        error = new AuthError("Je wachtwoorden zijn niet hetzelfde.");
      }

      if(error){
        Alert.alert("Fout bij het veranderen van account instellingen.", error.message);
        return;
      }

      Alert.alert("Gegevens veranderd.", "Account instellingen zijn succesvol gewijzigd!");
      setIsVerified(false);
      setIsChangingSettings(false);

    }

  }

  const changeReminderTime = async(event : DateTimePickerChangeEvent, date : Date) => {
    setReminder(date);

    const dateTime : string = `${date.getHours().toString().padStart(2, "00")}:${date.getMinutes().toString().padStart(2, "00")}:${date.getSeconds().toString().padStart(2, "00")}`;

    if(supabase && userId && !loading){
  
      const {error} = await supabase.from("user_settings").update({reminder_time: dateTime}).eq("user_id", userId);

      if(error){
        console.error(error);
      }

      if (reminderEnabled) {
        await scheduleReminder(date);
      }
    }

  }

  const scheduleReminder = async (time: Date) => {
    const oldId = await AsyncStorage.getItem(`reminderId_${userId}`);

    if (oldId){
      await Notifications.cancelScheduledNotificationAsync(oldId);
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Maaltijdplanner",
        body: 'Tijd om je maaltijden te plannen of bereiden!',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.getHours(),
        minute: time.getMinutes(),
      },
    });

    await AsyncStorage.setItem(`reminderId_${userId}`, id);
  };

  const enableReminders = async (value: boolean) => {
    setReminderEnabled(value);

    if (!value) {
      await cancelReminder();
      return;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Meldingen staan uit', 'Zet meldingen aan in de instellingen van je telefoon.');
      setReminderEnabled(false);
      return;
    }

    await scheduleReminder(reminder);
  };

  const cancelReminder = async () => {

    const id = await AsyncStorage.getItem(`reminderId_${userId}`);
    
    if (id) {
      await Notifications.cancelScheduledNotificationAsync(id);
      await AsyncStorage.removeItem(`reminderId_${userId}`);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Instellingen</Text>

      <ScrollView>
        <Text style={styles.sectionTitle}>
                Account instellingen
              </Text>

              <View style={styles.card}>
                {isChangingSettings ? null : 
                <TouchableOpacity style={styles.updateAccountButton} onPress={() => sendVerificationCode()}>
                  <Text style={styles.updateAccountButtonText}>Update persoonlijke instellingen</Text>
                </TouchableOpacity>}

                {isChangingSettings && !isVerified ? 
                <View style={styles.accountSection}>
                  <Text style={styles.accountDescription}>
                    We hebben je een verificatiecode per e-mail gestuurd.
                    Voer deze code in om je accountinstellingen te kunnen aanpassen.
                  </Text>

                  <TextInput
                    keyboardType='number-pad'
                    maxLength={6}
                    style={styles.verificationInput}
                    placeholder="Verificatiecode"
                    placeholderTextColor="#B5B3C6"
                    onChangeText={checkVerificationCode}
                  />
                </View>
                : null}

                {isChangingSettings && isVerified ? 
                  <View style={styles.accountSection}>
                    <Text style={styles.fieldLabel}>Nieuwe e-mail</Text>
                    <TextInput
                      style={styles.accountInput}
                      placeholder="naam@voorbeeld.be"
                      placeholderTextColor="#B5B3C6"
                      value={newEmail}
                      onChangeText={setNewEmail}
                    />

                    <View style={styles.sectionDivider} />

                    <Text style={styles.fieldLabel}>Nieuw wachtwoord</Text>
                    <TextInput
                      style={styles.accountInput}
                      placeholder="Laat leeg voor geen verandering"
                      placeholderTextColor="#B5B3C6"
                      secureTextEntry={!showPassword}
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />

                    <Text style={styles.fieldLabel}>Nieuw wachtwoord verifiëren</Text>
                    <TextInput
                      style={styles.accountInput}
                      placeholder="Herhaal je wachtwoord"
                      placeholderTextColor="#B5B3C6"
                      secureTextEntry={!showPassword}
                      value={newPasswordVerify}
                      onChangeText={setNewPasswordVerify}
                    />

                    <TouchableOpacity
                      style={styles.showPassword}
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Ionicons
                        name={showPassword ? 'checkbox' : 'square-outline'}
                        size={20}
                        color="#6C4DF6"
                      />
                      <Text style={styles.showPasswordText}>Toon wachtwoord</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.saveSettingsButton}
                      onPress={() => checkNewSettings()}
                    >
                      <Text style={styles.saveSettingsButtonText}>Opslaan</Text>
                    </TouchableOpacity>
                  </View>
                : null}

              </View>

              <Text style={styles.sectionTitle}>
                Persoonlijke instellingen
              </Text>

              <View style={styles.card}>
                <View style={styles.row}>
                  <Ionicons name="notifications-outline" size={25} color="#6C4DF6" />

                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>Herinnering</Text>

                    <DateTimePicker
                      mode="time"
                      display="compact"
                      value={reminder}
                      onValueChange={(event, date) => changeReminderTime(event, date)}
                      themeVariant="light"
                      style={styles.timePicker}
                    />
                  </View>

                <Switch
                  style={{ alignSelf: 'center' }}
                  value={reminderEnabled}
                  onValueChange={(value) => enableReminders(value)}
                  trackColor={{
                    false: '#D5D1E3',
                    true: '#6C4DF6',
                  }}
                  thumbColor="#FFFFFF"
                />
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.servingsHeader}>
                  <Ionicons name="people-outline" size={25} color="#6C4DF6" />
                  <Text style={styles.rowTitle}>Standaard aantal personen</Text>
                </View>

                <TouchableOpacity
                  style={styles.servingsButton}
                  onPress={() => setShowServingsPicker(true)}
                >
                  <Text style={styles.servingsValue}>{defaultServings}</Text>
                  <Text style={styles.servingsLabel}>personen</Text>
                  <Ionicons name="chevron-down" size={18} color="#8A88A3" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={22} color="#E5484D" />
                <Text style={styles.logoutText}>Uitloggen</Text>
              </TouchableOpacity>

              <Modal
                visible={showServingsPicker}
                transparent
                animationType="fade"
                onRequestClose={() => setShowServingsPicker(false)}
              >
                <Pressable
                  style={styles.modalOverlay}
                  onPress={() => setShowServingsPicker(false)}
                >
                  <Pressable style={styles.modalContent} onPress={() => {}}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Aantal personen</Text>

                      <TouchableOpacity onPress={() => setShowServingsPicker(false)}>
                        <Text style={styles.doneText}>Klaar</Text>
                      </TouchableOpacity>
                    </View>

                    <Picker
                      selectedValue={defaultServings}
                      onValueChange={(value) => setServings(value)}
                      style={styles.picker}
                      itemStyle={styles.pickerItem}
                    >
                      <Picker.Item label="1 persoon" value={1}/>
                      <Picker.Item label="2 personen" value={2}/>
                      <Picker.Item label="3 personen" value={3}/>
                      <Picker.Item label="4 personen" value={4}/>
                      <Picker.Item label="5 personen" value={5}/>
                      <Picker.Item label="6 personen" value={6}/>
                      <Picker.Item label="7 personen" value={7}/>
                      <Picker.Item label="8 personen" value={8}/>
                      <Picker.Item label="9 personen" value={9}/>
                      <Picker.Item label="10 personen" value={10}/>
                    </Picker>
                  </Pressable>
                </Pressable>
              </Modal>
      </ScrollView>

      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FAF9FF',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F1B3A',
    marginBottom: 22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E6F4',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rowText: {
    flex: 1,
    gap: 8,
  },
  rowTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F1B3A',
  },
  timePicker: {
    alignSelf: 'flex-start',
    marginLeft: -10,
  },
  servingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  servingsButton: {
    backgroundColor: '#F1EFF8',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  servingsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6C4DF6',
  },
  servingsLabel: {
    fontSize: 15,
    color: '#8A88A3',
    flex: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
    padding: 17,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F5C2C4',
    backgroundColor: '#FFFFFF',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E5484D',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(31, 27, 58, 0.35)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 35,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1B3A',
  },
  doneText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C4DF6',
  },
  picker: {
    height: 190,
    width: '100%',
  },
  pickerItem: {
    color: '#1F1B3A',
    fontSize: 20,
  },
sectionTitle: {
  fontSize: 20,
  fontWeight: '700',
  color: '#6C4DF6',
  textAlign: 'center',
  borderWidth: 2,
  borderColor: '#D8D1F5',
  borderRadius: 8,
  paddingVertical: 8,
  paddingHorizontal: 12,
  marginTop: 12,
  marginBottom: 12,
},
updateAccountButton: {
  backgroundColor: '#F5F2FF',
  borderWidth: 1,
  borderColor: '#D8D1F5',
  borderRadius: 12,
  paddingVertical: 12,
  paddingHorizontal: 16,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 10,
},
updateAccountButtonText: {
  color: '#6C4DF6',
  fontSize: 14,
  fontWeight: '600',
},
accountSection: {
  gap: 12,
},

accountDescription: {
  fontSize: 13,
  color: '#8A88A3',
  lineHeight: 20,
  marginBottom: 4,
},

accountInput: {
  backgroundColor: '#FAF9FF',
  borderWidth: 1,
  borderColor: '#E8E6F4',
  borderRadius: 10,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: 14,
  color: '#1F1B3A',
},

fieldLabel: {
  fontSize: 14,
  fontWeight: '600',
  color: '#1F1B3A',
  marginBottom: -6,
},

verificationInput: {
  backgroundColor: '#FAF9FF',
  borderWidth: 1,
  borderColor: '#D8D1F5',
  borderRadius: 10,
  padding: 14,
  fontSize: 18,
  color: '#1F1B3A',
  textAlign: 'center',
},

saveSettingsButton: {
  backgroundColor: '#6C4DF6',
  borderRadius: 12,
  paddingVertical: 14,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 8,
},

saveSettingsButtonText: {
  color: '#FFFFFF',
  fontSize: 15,
  fontWeight: '600',
},

sectionDivider: {
  height: 1,
  backgroundColor: '#E8E6F4',
  marginVertical: 8,
},
showPassword: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  marginTop: 6,
},

showPasswordText: {
  fontSize: 13,
  color: '#8A88A3',
},
});
