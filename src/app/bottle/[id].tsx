import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RumForm } from '@/components/rum-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { deleteRum, getRum, updateRum } from '@/services/firebase-rest';
import { getCountryInfo, type CountryInfo } from '@/services/external-apis';
import type { RumInput } from '@/types/rum';

export default function BottleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [rumInput, setRumInput] = useState<RumInput | null>(null);
  const [countryInfo, setCountryInfo] = useState<CountryInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (typeof id !== 'string' || !id) {
      setError('Identifiant du rhum manquant.');
      setLoading(false);
      return;
    }

    let active = true;
    void getRum(id)
      .then(async (rum) => {
        if (!rum) throw new Error('Rhum introuvable dans Firebase.');
        const { id: _id, updatedAt: _updatedAt, ...input } = rum;
        if (!active) return;
        setRumInput(input);
        if (rum.country) {
          setCountryInfo(await getCountryInfo(rum.country).catch(() => null));
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Chargement impossible.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  async function removeRum() {
    if (typeof id !== 'string') return;
    setDeleting(true);
    setError(null);
    try {
      await deleteRum(id);
      router.replace('/inventory');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Suppression impossible.');
      setDeleting(false);
    }
  }

  function confirmDelete() {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('Supprimer définitivement ce rhum ?')) {
        void removeRum();
      }
      return;
    }

    Alert.alert(
      'Supprimer ce rhum ?',
      'Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => void removeRum() },
      ],
    );
  }

  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={() => router.replace('/inventory')}
          hitSlop={10}
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.65 }]}
        >
          <ThemedText themeColor="textSecondary" type="smallBold">‹ Retour à l’inventaire</ThemedText>
        </Pressable>

        <View>
          <ThemedText themeColor="textSecondary" type="small">Gestion de la bouteille</ThemedText>
          <ThemedText type="subtitle">Modifier ou supprimer</ThemedText>
        </View>

        {loading ? <View style={styles.centerState}>
          <ActivityIndicator color="#B23A48" size="large" />
          <ThemedText themeColor="textSecondary">Chargement du rhum…</ThemedText>
        </View> : null}

        {error ? <View style={styles.errorBox}>
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </View> : null}

        {countryInfo ? <View style={styles.countryCard}>
          <ThemedText type="title" style={styles.flag}>{countryInfo.flag}</ThemedText>
          <View style={{ flex: 1 }}>
            <ThemedText type="smallBold">{countryInfo.name}</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">
              {countryInfo.region}{countryInfo.subregion ? ` · ${countryInfo.subregion}` : ''}
            </ThemedText>
          </View>
        </View> : null}

        {!loading && rumInput ? <>
          <View style={styles.formCard}>
            <RumForm
              initial={rumInput}
              submitLabel="Enregistrer les modifications"
              onSubmit={async (input) => {
                if (typeof id !== 'string') return;
                await updateRum(id, input);
                router.replace('/inventory');
              }}
            />
          </View>

          <Pressable
            disabled={deleting}
            onPress={confirmDelete}
            android_ripple={{ color: '#B23A4830' }}
            style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.65 }, deleting && { opacity: 0.55 }]}
          >
            <ThemedText type="smallBold" style={styles.deleteText}>
              {deleting ? 'Suppression…' : 'Supprimer définitivement'}
            </ThemedText>
          </Pressable>
        </> : null}
      </ScrollView>
    </SafeAreaView>
  </ThemedView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  safe: { flex: 1 },
  content: { width: '100%', maxWidth: 800, alignSelf: 'center', padding: 20, gap: 16, paddingBottom: 140 },
  backButton: { alignSelf: 'flex-start', borderRadius: 12, borderWidth: 1, borderColor: '#B23A4830', paddingHorizontal: 12, paddingVertical: 8 },
  centerState: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorBox: { borderWidth: 1, borderColor: '#B23A48', borderRadius: 14, backgroundColor: '#B23A4812', padding: 14 },
  errorText: { color: '#B23A48', fontWeight: '700' },
  countryCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: 1, borderColor: '#B23A4820', backgroundColor: '#B23A4810', padding: 14 },
  flag: { width: 52, textAlign: 'center', lineHeight: 52 },
  formCard: { borderRadius: 22, borderWidth: 1, borderColor: '#B23A4820', backgroundColor: '#FFFFFF', padding: 18, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  deleteButton: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#B23A48', borderRadius: 14, backgroundColor: '#B23A4808' },
  deleteText: { color: '#B23A48' },
});
