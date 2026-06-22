import {
  StyleSheet, Text, View, FlatList,
  TouchableOpacity, Animated, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { useRef, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CoffeeItem = {
  id: number;
  title: string;
  description: string;
  price: number;
  ingredients: string[];
};

export const cart: CoffeeItem[] = [];

export default function Index() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<CoffeeItem[]>([]);
  const [favorites, setFavorites] = useState<CoffeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setToastVisible(false));
  };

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

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('favorites');
      if (stored) setFavorites(JSON.parse(stored));
    } catch (e) {}
  };

  const saveFavorites = async (items: CoffeeItem[]) => {
    try {
      await AsyncStorage.setItem('favorites', JSON.stringify(items));
    } catch (e) {}
  };

  const toggleFavorite = (item: CoffeeItem) => {
    const exists = favorites.find((f) => f.id === item.id);
    let updated: CoffeeItem[];
    if (exists) {
      updated = favorites.filter((f) => f.id !== item.id);
      showToast(`${item.title} removed from favorites`);
    } else {
      updated = [...favorites, item];
      showToast(`${item.title} added to favorites!`);
    }
    setFavorites(updated);
    saveFavorites(updated);
  };

  const handleAddToCart = (item: CoffeeItem) => {
    const exists = cart.find((c) => c.id === item.id);
    if (!exists) {
      cart.push(item);
      showToast(`${item.title} added to cart!`);
    } else {
      showToast(`${item.title} is already in cart`);
    }
  };

  const navigateToDetail = (item: CoffeeItem) => {
    router.push({
      pathname: '/detail',
      params: {
        id: item.id,
        title: item.title,
        ingredients: item.ingredients?.join(',') ?? '',
        price: item.price,
        description: item.description,
      },
    });
  };

  useEffect(() => {
    fetchMenu();
    loadFavorites();
  }, []);

  const renderCoffeeItem = (item: CoffeeItem) => {
    const isFav = !!favorites.find((f) => f.id === item.id);
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.card}
        onPress={() => navigateToDetail(item)}>
        <View style={styles.cardLeft}>
          <Text style={styles.category}>{item.ingredients?.[0]?.toUpperCase()}</Text>
          <Text style={styles.itemName}>{item.title}</Text>
          <Text style={styles.price}>₱{item.price}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => {
                showToast(`Viewing ${item.title}...`);
                setTimeout(() => navigateToDetail(item), 500);
              }}>
              <Text style={styles.viewButtonText}>View Item</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cartButton}
              onPress={() => handleAddToCart(item)}>
              <Text style={styles.cartButtonText}>+ Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity onPress={() => toggleFavorite(item)} style={styles.starButton}>
          <Text style={styles.star}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3b1a08" />
        <Text style={styles.loadingText}>Loading coffee menu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>☕</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMenu}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <>
            {favorites.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>⭐ Favorites</Text>
                {favorites.map((item) => renderCoffeeItem(item))}
                <Text style={styles.sectionTitle}>☕EJ's Coffee Menu</Text>
              </View>
            )}
            {favorites.length === 0 && (
              <Text style={styles.sectionTitle}>☕EJ's Coffee Menu</Text>
            )}
          </>
        }
        renderItem={({ item }) => renderCoffeeItem(item)}
        contentContainerStyle={styles.list}
      />
      {toastVisible && (
        <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
          <Text style={styles.toastText}>✓ {toastMessage}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf6f0' },
  centered: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', backgroundColor: '#fdf6f0', padding: 24,
  },
  loadingText: { marginTop: 12, fontSize: 15, color: '#3b1a08' },
  errorIcon: { fontSize: 48, marginBottom: 12 },
  errorText: { fontSize: 15, color: '#c0392b', textAlign: 'center', marginBottom: 20 },
  retryButton: {
    backgroundColor: '#3b1a08', paddingVertical: 10,
    paddingHorizontal: 24, borderRadius: 8,
  },
  retryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  sectionTitle: {
    fontSize: 16, fontWeight: 'bold', color: '#3b1a08',
    backgroundColor: '#f0e0d0', paddingHorizontal: 16, paddingVertical: 10,
  },
  list: { paddingBottom: 20 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 16,
    borderBottomWidth: 1, borderBottomColor: '#e0c9b0',
  },
  cardLeft: { flex: 1 },
  category: { fontSize: 11, color: '#a0785a', letterSpacing: 1 },
  itemName: { fontSize: 18, fontWeight: '600', color: '#3b1a08', marginTop: 2 },
  price: { fontSize: 14, color: '#c0392b', marginTop: 4, marginBottom: 10 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  viewButton: {
    backgroundColor: '#3b1a08', paddingVertical: 8,
    paddingHorizontal: 16, borderRadius: 6,
  },
  viewButtonText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  cartButton: {
    backgroundColor: '#c0392b', paddingVertical: 8,
    paddingHorizontal: 16, borderRadius: 6,
  },
  cartButtonText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  starButton: { padding: 8 },
  star: { fontSize: 28, color: '#f0a500' },
  toast: {
    position: 'absolute', bottom: 30, alignSelf: 'center',
    backgroundColor: '#3b1a08', paddingVertical: 10,
    paddingHorizontal: 20, borderRadius: 20,
  },
  toastText: { color: '#fff', fontSize: 14, fontWeight: '500' },
});