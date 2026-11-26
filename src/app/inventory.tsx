import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { RumForm } from '@/components/rum-form';
import { deleteRum, getRums, updateRum } from '@/services/firebase-rest';
import { useTheme } from '@/hooks/use-theme';
import type { Rum } from '@/types/rum';

export default function InventoryScreen() {
  const theme = useTheme();
  const [rums, setRums] = useState<Rum[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try { setRums(await getRums()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Chargement impossible.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  async function removeRum(rum: Rum) {
    setDeletingId(rum.id);
    setError(null);
    try {
      await deleteRum(rum.id);
      if (editingId === rum.id) setEditingId(null);
      await load(true);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Suppression impossible.');
    } finally {
      setDeletingId(null);
    }
  }

  function confirmDelete(rum: Rum) {
    const message = `${rum.brand} - ${rum.name} sera retiré définitivement.`;

    if (Platform.OS === 'web') {
      if (globalThis.confirm(message)) void removeRum(rum);
      return;
    }

    Alert.alert('Supprimer ce rhum ?', message, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => void removeRum(rum) },
    ]);
  }

  const filtered = rums.filter((rum) =>
    `${rum.name} ${rum.brand} ${rum.country} ${rum.type}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  const editingRum = editingId
    ? rums.find((rum) => rum.id === editingId) ?? null
    : null;

  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={["#B23A48"]} tintColor="#B23A48" />}>
        <View>
          <ThemedText themeColor="textSecondary" type="small">Collection complète</ThemedText>
          <ThemedText type="subtitle">Inventaire</ThemedText>
        </View>

        <TextInput
          placeholder="Nom, marque, pays ou type"
          placeholderTextColor={theme.textSecondary}
          value={search}
          onChangeText={setSearch}
          style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}
        />

        {loading ? <ActivityIndicator color="#B23A48" size="large" style={styles.loader} /> : null}
        {error ? <View style={styles.errorBox}><ThemedText themeColor="textSecondary">{error}</ThemedText></View> : null}

        {!loading && filtered.length === 0 ? <View style={styles.empty}>
          <TextMark />
          <ThemedText type="smallBold">{search ? 'Aucun rhum trouvé' : 'Votre collection est vide'}</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">
            {search ? 'Essayez une autre recherche.' : 'Ajoutez votre premier rhum depuis l\'onglet Ajouter.'}
          </ThemedText>
        </View> : null}

        {filtered.map((rum) => <View
          key={rum.id}
          style={[styles.card, {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.backgroundSelected,
            shadowColor: theme.text,
          }]}>
          <View style={styles.cardTop}>
            <View style={styles.cardIdentity}>
              <View style={styles.brandMark}><ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>{rum.brand.charAt(0).toUpperCase()}</ThemedText></View>
              <View style={{ flex: 1 }}>
                <ThemedText themeColor="textSecondary" type="small">{rum.brand}</ThemedText>
                <ThemedText type="smallBold">{rum.name}</ThemedText>
              </View>
            </View>
            <View style={[styles.quantity, rum.quantity === 0 && styles.quantityEmpty]}>
              <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>× {rum.quantity}</ThemedText>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Meta label="Origine" value={rum.country || 'Inconnue'} />
            <Meta label="Volume" value={`${rum.volume} ml`} />
            <Meta label="Note" value={`${rum.rating}/5`} />
          </View>
          <View style={styles.actions}>
            <Pressable
              onPress={() => setEditingId(rum.id)}
              hitSlop={6}
              style={({ pressed }) => [styles.editButton, pressed && styles.buttonPressed]}>
              <ThemedText type="smallBold" style={styles.editButtonText}>Modifier</ThemedText>
            </Pressable>
            <Pressable
              disabled={deletingId === rum.id}
              onPress={() => confirmDelete(rum)}
              hitSlop={6}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.buttonPressed,
                deletingId === rum.id && styles.buttonDisabled,
              ]}>
              <ThemedText type="smallBold" style={styles.deleteText}>
                {deletingId === rum.id ? 'Suppression…' : 'Supprimer'}
              </ThemedText>
            </Pressable>
          </View>
        </View>)}

        {editingRum ? <View key={`panel-${editingRum.id}`} style={styles.formContainer}>
          <View style={styles.editHeader}>
            <ThemedText type="smallBold">Modifier le rhum</ThemedText>
            <Pressable onPress={() => setEditingId(null)} hitSlop={10}>
              <ThemedText themeColor="textSecondary" type="smallBold">Fermer</ThemedText>
            </Pressable>
          </View>
          {(() => {
            const { id: _id, updatedAt: _updatedAt, ...input } = editingRum;
            return <RumForm
              key={editingRum.id}
              initial={input}
              submitLabel="Enregistrer les modifications"
              onSubmit={async (updatedInput) => {
                await updateRum(editingRum.id, updatedInput);
                setEditingId(null);
                await load(true);
              }}
            />;
          })()}
        </View> : null}
      </ScrollView>
    </SafeAreaView>
  </ThemedView>;
}

function Meta({ label, value }: { label: string; value: string }) {
  return <View style={styles.meta}>
    <ThemedText themeColor="textSecondary" type="small">{label}</ThemedText>
    <ThemedText type="smallBold">{value}</ThemedText>
  </View>;
}

function TextMark() {
  return <View style={styles.mark}><ThemedText type="subtitle" style={{ color: '#FFFFFF' }}>R</ThemedText></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 }, safe: { flex: 1 }, content: { padding: 20, paddingBottom: 130, gap: 16 },
  search: { borderWidth: 1, borderRadius: 14, minHeight: 50, paddingHorizontal: 14, fontSize: 16 }, loader: { marginTop: 30 },
  errorBox: { borderWidth: 1, borderColor: '#B23A48', borderRadius: 14, padding: 14 },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 48 }, mark: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#B23A48', alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 14, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, cardIdentity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#B23A48', alignItems: 'center', justifyContent: 'center' },
  quantity: { minWidth: 58, alignItems: 'center', backgroundColor: '#2F7D5A', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 10 }, quantityEmpty: { backgroundColor: '#9A3A46' },
  metaRow: { flexDirection: 'row', gap: 8 }, meta: { flex: 1, borderLeftWidth: 2, borderLeftColor: '#B23A4835', paddingLeft: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 2 },
  editButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#B23A48' },
  editButtonText: { color: '#FFFFFF' },
  deleteButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 0, backgroundColor: '#9A3A46' },
  deleteText: { color: '#FFFFFF' }, buttonPressed: { opacity: 0.65 },
  formContainer: { marginTop: 4, padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#B23A4820', backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  editHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  buttonDisabled: { opacity: 0.5 },
});
