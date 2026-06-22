import { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Animated, ScrollView
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { cart, CoffeeItem } from './index';

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [toast, setToast] = useState('');

  const item: CoffeeItem  = {
    id: Number(params.id),
    title: String(params.title),
    description: String(params.description),
    price: Number(params.price),
    ingredients: String(params.ingredients).split(','),
  };

  function showToast(msg: string) {
    setToast(msg);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  function handleAddToCart() {
    const exists = cart.find((c) => c.id === item.id);

    if (!exists) {
      cart.push(item);
      showToast(`✓ ${item.title} added to cart!`);
    } else {
      showToast(`${item.title} is already in cart`);
    }
  }
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{item.title}</Text>
      <Text style={styles.price}>₱{item.price.toFixed(2)}</Text>
      <Text style={styles.sectionLabel}>Description</Text>
      <Text style={styles.desc}>{item.description}</Text>
      <Text style={styles.sectionLabel}>Ingredients</Text>
      {item.ingredients.map((ing: string, i: number) => (
        <Text key={i} style={styles.ingredient}>• {ing.trim()}</Text>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
        <Text style={styles.addBtnText}> + Add to Cart</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backBtnText}> Back to Menu</Text>
      </TouchableOpacity>
      <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  content: { padding: 20, paddingBottom: 60 },
  name: { fontSize: 24, fontWeight: '700', color: '#3b1a08', marginBottom: 6 },
  price: { fontSize: 20, fontWeight: '700', color: '#c0392b', marginBottom: 16 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#999', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, marginTop: 16 },
  desc: { fontSize: 15, color: '#444', lineHeight: 22 },
  ingredient: { fontSize: 14, color: '#555', lineHeight: 22 },
  addBtn: { marginTop: 28, backgroundColor: '#3b1a08', borderRadius: 10, padding: 14, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  backBtn: { marginTop: 12, borderWidth: 1, borderColor: '#3b1a08', borderRadius: 10, padding: 14, alignItems: 'center' },
  backBtnText: { color: '#3b1a08', fontWeight: '600', fontSize: 15 },
  toast: { position: 'absolute', bottom: 20, alignSelf: 'center', backgroundColor: '#3b1a08', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontSize: 14 },
});