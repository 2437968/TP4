import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getRums } from '@/services/firebase-rest';
import { useTheme } from '@/hooks/use-theme';
import type { Rum } from '@/types/rum';

export default function HomeScreen() {
  const theme = useTheme();
  const [rums, setRums] = useState<Rum[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try { setRums(await getRums()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Chargement impossible.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const filtered = rums.filter((rum) =>
    `${rum.name} ${rum.brand} ${rum.country}`.toLowerCase().includes(search.toLowerCase()),
  );
  const totalQuantity = rums.reduce((sum, rum) => sum + rum.quantity, 0);
  const totalValue = rums.reduce((sum, rum) => sum + rum.quantity * rum.price, 0);

  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}>
        <View style={styles.headerRow}>
          <View>
            <ThemedText themeColor="textSecondary" type="small">Mon inventaire</ThemedText>
            <ThemedText type="subtitle">Rhum & Cave</ThemedText>
          </View>
          <Pressable
            onPress={() => router.push('/add' as never)}
            hitSlop={10}
            android_ripple={{ color: '#FFFFFF55', borderless: false }}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}>
            <ThemedText style={styles.addButtonText} type="smallBold">＋ Ajouter</ThemedText>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="subtitle">{rums.length}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">Rhum(s)</ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="subtitle">{totalQuantity}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">Bouteilles</ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="subtitle">{totalValue.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">Valeur</ThemedText>
          </View>
        </View>

        <TextInput
          placeholder="Rechercher une marque ou un pays"
          placeholderTextColor={theme.textSecondary}
          value={search}
          onChangeText={setSearch}
          style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]} />

        {loading ? <ActivityIndicator color="#B23A48" size="large" style={styles.loader} /> : null}
        {error ? <View style={styles.errorBox}><ThemedText themeColor="textSecondary">{error}</ThemedText></View> : null}
        {!loading && !error && filtered.length === 0 ? <View style={styles.empty}>
          <ThemedText type="subtitle">Votre cave est vide</ThemedText>
          <ThemedText themeColor="textSecondary">Ajoutez votre premier rhum.</ThemedText>
        </View> : null}

        {filtered.map((rum) => <View
          key={rum.id}
          style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <View style={styles.cardTitleRow}>
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold">{rum.brand}</ThemedText>
              <ThemedText type="default">{rum.name}</ThemedText>
            </View>
            <View style={[styles.quantity, rum.quantity === 0 && styles.quantityEmpty]}>
              <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>× {rum.quantity}</ThemedText>
            </View>
          </View>
          <View style={styles.cardMeta}>
            <ThemedText themeColor="textSecondary" type="small">{rum.country || 'Origine inconnue'}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">{rum.volume} ml · {rum.rating}/5 ★</ThemedText>
          </View>
        </View>)}
      </ScrollView>
    </SafeAreaView>
  </ThemedView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 }, safe: { flex: 1 }, content: { padding: 20, paddingBottom: 120, gap: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  addButton: { backgroundColor: '#B23A48', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  addButtonText: { color: '#FFFFFF' },
  stats: { flexDirection: 'row', gap: 8 }, statCard: { flex: 1, minHeight: 92, borderRadius: 16, padding: 12, justifyContent: 'center' },
  search: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }, loader: { marginTop: 30 },
  errorBox: { borderRadius: 14, borderWidth: 1, borderColor: '#B23A48', padding: 14 },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 40 },
  card: { borderRadius: 18, padding: 16, gap: 12 }, cardTitleRow: { flexDirection: 'row', alignItems: 'center' },
  quantity: { minWidth: 58, alignItems: 'center', backgroundColor: '#2F7D5A', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 10 },
  quantityEmpty: { backgroundColor: '#9A3A46' }, cardMeta: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  formContainer: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginVertical: 4,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  closeButton: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#B23A4833',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
