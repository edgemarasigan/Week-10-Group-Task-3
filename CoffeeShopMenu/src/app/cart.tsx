import { useState, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, Animated, ScrollView
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cart, removeFromCart, MenuItem } from './index';

const INSTRUCTIONS_KEY = 'cart_special_instructions';
const INSTRUCTIONS_TIME_KEY = 'cart_special_instructions_time';

export default function CartScreen() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [instructions, setInstructions] = useState('');
  const [lastSaved, setLastSaved] = useState('');
  const [lastSavedTime, setLastSavedTime] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    setItems([...cart]);
    loadInstructions();
  }, []));

async function loadInstructions() {
  try {
    const val = await AsyncStorage.getItem(INSTRUCTIONS_KEY);
    const savedTime = await AsyncStorage.getItem(INSTRUCTIONS_TIME_KEY);

    const snapshot = await AsyncStorage.getItem('cart_snapshot');
    if (snapshot !== null) {
      const parsed = JSON.parse(snapshot);
      console.log('Loaded cart snapshot:', parsed);

    }

    if (val !== null) {
      setInstructions(val);
      setLastSaved(val);
    }

    if (savedTime !== null) {
      setLastSavedTime(savedTime);
    }
  } catch (_) {}
}

    async function saveInstructions() {
      try {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        const dateStr = now.toLocaleDateString([], {
          month: 'short',
          day: 'numeric',
        });
        const fullTime = `${dateStr}, ${timeStr}`;

        await AsyncStorage.setItem(INSTRUCTIONS_KEY, instructions);
        await AsyncStorage.setItem(INSTRUCTIONS_TIME_KEY, fullTime);

        const cartSnapshot = JSON.stringify(items);
        await AsyncStorage.setItem('cart_snapshot', cartSnapshot);

        setLastSaved(instructions);
        setLastSavedTime(fullTime);

        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.delay(1200),
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      } catch (_) {}
    }

  function handleRemove(id: number) {
    removeFromCart(id);
    setItems([...cart]);
  }

  const total = items.reduce((sum, i) => sum + i.price, 0);

  return (
    <View style={styles.container}>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.title}</Text>
                <Text style={styles.price}>₱{item.price.toFixed(2)}</Text>
              </View>
              <TouchableOpacity onPress={() => handleRemove(item.id)} style={styles.removeBtn}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          ListFooterComponent={
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>₱{total.toFixed(2)}</Text>
            </View>
          }
        />
      )}

      <View style={styles.instructionsBox}>
        <Text style={styles.instructionsLabel}>Special Instructions</Text>
        <TextInput
          style={styles.instructionsInput}
          placeholder="e.g. less sugar, oat milk..."
          placeholderTextColor="#aaa"
          value={instructions}
          onChangeText={setInstructions}
          multiline
          numberOfLines={3}
        />

        {lastSaved !== '' && (
          <View style={styles.lastSavedBox}>
            <Text style={styles.lastSavedHeader}>Last saved note:</Text>
            <Text style={styles.lastSavedText}>"{lastSaved}"</Text>
            <Text style={styles.lastSavedTime}>Saved on {lastSavedTime}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={saveInstructions}>
          <Text style={styles.saveBtnText}>Save Instructions</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
        <Text style={styles.toastText}>✓ Instructions saved!</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 15 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 10, borderRadius: 10, padding: 14, elevation: 2 },
  name: { fontSize: 15, fontWeight: '600', color: '#3b1a08' },
  price: { color: '#c0392b', fontWeight: '600', marginTop: 2 },
  removeBtn: { backgroundColor: '#c0392b', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  removeText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', margin: 10, padding: 14, backgroundColor: '#3b1a08', borderRadius: 10 },
  totalLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  totalAmount: { color: '#fff', fontSize: 16, fontWeight: '700' },
  instructionsBox: { padding: 14, borderTopWidth: 0.5, borderTopColor: '#ddd', backgroundColor: '#fff' },
  instructionsLabel: { fontSize: 14, fontWeight: '600', color: '#3b1a08', marginBottom: 8 },
  instructionsInput: { borderWidth: 0.5, borderColor: '#ccc', borderRadius: 8, padding: 10, fontSize: 14, color: '#333', minHeight: 70, textAlignVertical: 'top' },
  lastSavedBox: { marginTop: 10, backgroundColor: '#fdf6f0', borderRadius: 8, padding: 10, borderLeftWidth: 3, borderLeftColor: '#3b1a08' },
  lastSavedHeader: { fontSize: 11, fontWeight: '700', color: '#3b1a08', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  lastSavedText: { fontSize: 13, color: '#444', fontStyle: 'italic' },
  lastSavedTime: { fontSize: 11, color: '#999', marginTop: 4 },
  saveBtn: { marginTop: 10, backgroundColor: '#3b1a08', borderRadius: 8, padding: 10, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: '#2e7d32', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontSize: 14 },
});