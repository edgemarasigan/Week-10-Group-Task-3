import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { cart } from './index';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Cart() {
  const [items, setItems] = useState([...cart]);
  const [note, setNote] = useState('');
  const [savedNote, setSavedNote] = useState('');
  const [savedTime, setSavedTime] = useState('');

  useFocusEffect(
    useCallback(() => {
      setItems([...cart]);
    }, [])
  );

  useEffect(() => {
    const loadNote = async () => {
      try {
        const stored = await AsyncStorage.getItem('cart_note');
        if (stored) {
          const parsed = JSON.parse(stored);
          setSavedNote(parsed.note);
          setSavedTime(parsed.time);
        }
      } catch (e) {}
    };
    loadNote();
  }, []);

  const saveNote = async () => {
    try {
      const time = new Date().toLocaleTimeString();
      await AsyncStorage.setItem('cart_note', JSON.stringify({ note, time }));
      setSavedNote(note);
      setSavedTime(time);
      setNote('');
    } catch (e) {}
  };

  const removeItem = (id: number) => {
    const index = cart.findIndex((c) => c.id === id);
    if (index !== -1) cart.splice(index, 1);
    setItems([...cart]);
  };

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛒 Your Cart</Text>

      <View style={styles.noteSection}>
        <Text style={styles.noteLabel}>SPECIAL INSTRUCTIONS</Text>
        <TextInput
          style={styles.noteInput}
          placeholder="e.g. Extra sugar, no ice..."
          placeholderTextColor="#bbb"
          value={note}
          onChangeText={setNote}
        />
        <TouchableOpacity style={styles.saveButton} onPress={saveNote}>
          <Text style={styles.saveButtonText}>Save Note</Text>
        </TouchableOpacity>
        {savedNote ? (
          <View style={styles.savedNoteBox}>
            <Text style={styles.savedNoteLabel}>LAST SAVED NOTE</Text>
            <Text style={styles.savedNoteText}>{savedNote}</Text>
            <Text style={styles.savedNoteTime}>Saved at {savedTime}</Text>
          </View>
        ) : null}
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Your cart is empty</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View>
                  <Text style={styles.itemName}>{item.title}</Text>
                  <Text style={styles.price}>₱{item.price}</Text>
                </View>
                <TouchableOpacity style={styles.removeButton} onPress={() => removeItem(item.id)}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>₱{total}</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  title: {
    fontSize: 22, fontWeight: 'bold', color: '#3b1a08',
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0c9b0',
  },
  noteSection: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0c9b0' },
  noteLabel: { fontSize: 11, color: '#a0785a', letterSpacing: 1, marginBottom: 8 },
  noteInput: {
    borderWidth: 1, borderColor: '#e0c9b0', borderRadius: 8,
    padding: 10, fontSize: 14, color: '#3b1a08', backgroundColor: '#fff', marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#3b1a08', padding: 12,
    borderRadius: 8, alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  savedNoteBox: { marginTop: 12, padding: 12, backgroundColor: '#f0e0d0', borderRadius: 8 },
  savedNoteLabel: { fontSize: 10, color: '#a0785a', letterSpacing: 1, marginBottom: 4 },
  savedNoteText: { fontSize: 15, fontWeight: '600', color: '#3b1a08' },
  savedNoteTime: { fontSize: 11, color: '#a0785a', marginTop: 2 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, color: '#a0785a' },
  card: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16,
    borderBottomWidth: 1, borderBottomColor: '#e0c9b0',
  },
  itemName: { fontSize: 16, color: '#3b1a08', fontWeight: '500' },
  price: { fontSize: 14, color: '#c0392b', marginTop: 4 },
  removeButton: {
    backgroundColor: '#c0392b', paddingVertical: 6,
    paddingHorizontal: 12, borderRadius: 6,
  },
  removeText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    padding: 16, borderTopWidth: 2, borderTopColor: '#3b1a08',
  },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#3b1a08' },
  totalPrice: { fontSize: 18, fontWeight: 'bold', color: '#c0392b' },
});