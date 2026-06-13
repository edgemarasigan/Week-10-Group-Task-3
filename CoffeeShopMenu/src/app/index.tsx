import { useEffect, useState, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Animated, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';

export type MenuItem = {
  id: number;
  title: string;
  description: string;
  image: string;
  ingredients: string[];
  price: number;
};

export let cart: MenuItem[] = [];

export function addToCart(item: MenuItem): 'added' | 'exists' {
  if (cart.find(c => c.id === item.id)) return 'exists';
  cart.push(item);
  return 'added';
}

export function removeFromCart(id: number) {
  cart = cart.filter(c => c.id !== id);
}

export default function MenuScreen() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchMenu();
  }, []);

  async function fetchMenu() {
    try {
      setLoading(true);
      setError('');
      const [hotRes, icedRes] = await Promise.all([
        fetch('https://api.sampleapis.com/coffee/hot'),
        fetch('https://api.sampleapis.com/coffee/iced'),
      ]);
      if (!hotRes.ok || !icedRes.ok) throw new Error('Server error');
      const hotData = await hotRes.json();
      const icedData = await icedRes.json();

      const combined = [...hotData, ...icedData].map((item: any, index: number) => ({
        ...item,
        id: index + 1,
        price: parseFloat((89 + (index % 7) * 20).toFixed(2)),
      }));
      setMenuItems(combined);
    } catch (e) {
      setError('Failed to load menu. Please try again later.');
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  function handleAddToCart(item: MenuItem) {
    const result = addToCart(item);
    showToast(result === 'added'
      ? `✓ ${item.title} added to cart!`
      : `${item.title} is already in cart`);
  }

  function handleViewItem(item: MenuItem) {
    showToast(`Viewing ${item.title}...`);
    console.log('Viewing item:', item.title);
    router.push({
      pathname: '/detail',
      params: { id: String(item.id), title: item.title,
        description: item.description, price: String(item.price),
        ingredients: item.ingredients.join(',') },
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3b1a08" />
        <Text style={styles.loadingText}>Loading menu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchMenu}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={menuItems}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.price}>₱{item.price.toFixed(2)}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.viewBtn} onPress={() => handleViewItem(item)}>
                <Text style={styles.viewBtnText}>View Item</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addBtn} onPress={() => handleAddToCart(item)}>
                <Text style={styles.addBtnText}>+ Add to Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
      <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fdf6f0' },
  loadingText: { marginTop: 12, color: '#3b1a08', fontSize: 15 },
  errorText: { color: '#c0392b', fontSize: 15, textAlign: 'center', marginHorizontal: 24 },
  retryBtn: { marginTop: 16, backgroundColor: '#3b1a08', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
  card: { backgroundColor: '#fff', margin: 10, borderRadius: 10, padding: 14, elevation: 2 },
  name: { fontSize: 16, fontWeight: '700', color: '#3b1a08' },
  price: { color: '#c0392b', fontWeight: '600', marginVertical: 4 },
  desc: { color: '#666', fontSize: 13, marginBottom: 10 },
  btnRow: { flexDirection: 'row', gap: 8 },
  viewBtn: { flex: 1, backgroundColor: '#fdf6f0', borderWidth: 1, borderColor: '#3b1a08', borderRadius: 6, padding: 8, alignItems: 'center' },
  viewBtnText: { color: '#3b1a08', fontWeight: '600', fontSize: 13 },
  addBtn: { flex: 1, backgroundColor: '#3b1a08', borderRadius: 6, padding: 8, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  toast: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: '#3b1a08', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontSize: 14 },
});