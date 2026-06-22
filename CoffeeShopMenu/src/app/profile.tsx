import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Profile() {
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('');

  useEffect(() => {
    const loadName = async () => {
      try {
        const stored = await AsyncStorage.getItem('profile_name');
        if (stored) setSavedName(stored);
      } catch (e) {}
    };
    loadName();
  }, []);

  const saveName = async () => {
    try {
      await AsyncStorage.setItem('profile_name', name);
      setSavedName(name);
      setName('');
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Profile</Text>
      <View style={styles.section}>
        {savedName ? (
          <View style={styles.savedBox}>
            <Text style={styles.savedLabel}>SAVED NAME</Text>
            <Text style={styles.savedName}>{savedName}</Text>
          </View>
        ) : (
          <Text style={styles.placeholder}>No profile name saved yet.</Text>
        )}
        <Text style={styles.label}>YOUR NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name..."
          placeholderTextColor="#bbb"
          value={name}
          onChangeText={setName}
        />
        <TouchableOpacity style={styles.saveButton} onPress={saveName}>
          <Text style={styles.saveButtonText}>Save Name</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  title: {
    fontSize: 22, fontWeight: 'bold', color: '#3b1a08',
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0c9b0',
  },
  section: { padding: 16 },
  savedBox: {
    backgroundColor: '#f0e0d0', padding: 16,
    borderRadius: 8, marginBottom: 20,
  },
  savedLabel: { fontSize: 10, color: '#a0785a', letterSpacing: 1, marginBottom: 4 },
  savedName: { fontSize: 22, fontWeight: 'bold', color: '#3b1a08' },
  placeholder: { fontSize: 15, color: '#a0785a', marginBottom: 20 },
  label: { fontSize: 11, color: '#a0785a', letterSpacing: 1, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: '#e0c9b0', borderRadius: 8,
    padding: 10, fontSize: 14, color: '#3b1a08',
    backgroundColor: '#fff', marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#3b1a08', padding: 12,
    borderRadius: 8, alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});