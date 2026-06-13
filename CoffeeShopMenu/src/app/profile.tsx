import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Animated
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NAME_KEY = 'profile_name';

export default function ProfileScreen() {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    loadName();
  }, []));

  async function loadName() {
    try {
      const val = await AsyncStorage.getItem(NAME_KEY);
      if (val !== null) setName(val);
    } catch (_) {}
  }

  async function saveName() {
    try {
      await AsyncStorage.setItem(NAME_KEY, name);
      setSaved(true);
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(1200),
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => setSaved(false));
    } catch (_) {}
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatarBox}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {name ? name[0].toUpperCase() : '?'}
          </Text>
        </View>
        <Text style={styles.greeting}>
          {name ? `Hello, ${name}!` : 'Set your name below'}
        </Text>
      </View>

      <View style={styles.formBox}>
        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#aaa"
          value={name}
          onChangeText={setName}
        />
        <TouchableOpacity style={styles.saveBtn} onPress={saveName}>
          <Text style={styles.saveBtnText}>Save Profile</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
        <Text style={styles.toastText}>✓ Profile saved!</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  avatarBox: { alignItems: 'center', paddingVertical: 32 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#3b1a08', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  greeting: { fontSize: 18, fontWeight: '600', color: '#3b1a08' },
  formBox: { backgroundColor: '#fff', margin: 16, borderRadius: 12, padding: 16, elevation: 2 },
  label: { fontSize: 14, fontWeight: '600', color: '#3b1a08', marginBottom: 8 },
  input: { borderWidth: 0.5, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 15, color: '#333' },
  saveBtn: { marginTop: 12, backgroundColor: '#3b1a08', borderRadius: 8, padding: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  toast: { position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: '#2e7d32', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontSize: 14 },
});