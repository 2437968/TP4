import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, TextInput, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { searchRumCocktails, type Cocktail } from '@/services/external-apis';

export default function DiscoverScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('rum');
  const [cocktails, setCocktails] = useState<Cocktail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(search = 'rum') {
    setLoading(true);
    setError(null);
    try { setCocktails(await searchRumCocktails(search)); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Recherche impossible.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <ThemedText themeColor="textSecondary" type="small">API TheCocktailDB</ThemedText>
          <ThemedText type="subtitle">Découvrir</ThemedText>
        </View>
        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher un cocktail"
            placeholderTextColor={theme.textSecondary}
            style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]} />
          <Pressable onPress={() => load(query)} style={styles.searchButton}><ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>Go</ThemedText></Pressable>
        </View>
        {loading ? <ActivityIndicator color="#B23A48" size="large" /> : null}
        {error ? <ThemedText themeColor="textSecondary">{error}</ThemedText> : null}
        {cocktails.map((cocktail) => <View key={cocktail.id} style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          {cocktail.image ? <Image source={{ uri: cocktail.image }} style={styles.image} /> : null}
          <View style={styles.cardText}>
            <ThemedText type="smallBold">{cocktail.name}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small" numberOfLines={4}>{cocktail.instructions}</ThemedText>
          </View>
        </View>)}
      </ScrollView>
    </SafeAreaView>
  </ThemedView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 }, safe: { flex: 1 }, content: { padding: 20, paddingBottom: 120, gap: 14 },
  searchRow: { flexDirection: 'row', gap: 8 }, search: { flex: 1, borderRadius: 14, minHeight: 50, borderWidth: 1, borderColor: '#D7D8DE', paddingHorizontal: 14, paddingVertical: 12 },
  searchButton: { justifyContent: 'center', backgroundColor: '#B23A48', borderRadius: 14, minWidth: 58, alignItems: 'center', paddingHorizontal: 16 },
  card: { borderRadius: 20, overflow: 'hidden', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 }, image: { width: '100%', height: 190 }, cardText: { padding: 16, gap: 8 },
});
