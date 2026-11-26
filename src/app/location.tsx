import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { DALLAS_COORDINATES, distanceToDallas, getCurrentPosition } from '@/services/location';

export default function LocationScreen() {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null);

  async function locate() {
    setLoading(true);
    setError(null);
    try {
      const location = await getCurrentPosition();
      setPosition(location.coords);
    } catch (locationError) {
      setError(locationError instanceof Error ? locationError.message : 'Localisation indisponible.');
    } finally {
      setLoading(false);
    }
  }

  const distance = position ? distanceToDallas(position.latitude, position.longitude) : null;

  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.content}>
        <ThemedText themeColor="textSecondary" type="small">Fonction GPS</ThemedText>
        <ThemedText type="subtitle">Distance Dallas</ThemedText>
        <View style={[styles.destination, { backgroundColor: theme.backgroundElement }]}> 
          <ThemedText type="smallBold">Destination</ThemedText>
          <ThemedText type="default">Dallas, Texas</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">{DALLAS_COORDINATES.latitude} · {DALLAS_COORDINATES.longitude}</ThemedText>
        </View>

        {loading ? <ActivityIndicator color="#B23A48" size="large" /> : null}
        {error ? <ThemedText themeColor="textSecondary">{error}</ThemedText> : null}
        {position ? <View style={styles.result}>
          <ThemedText type="title">{distance?.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} km</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">Position actuelle</ThemedText>
          <ThemedText type="small">{position.latitude.toFixed(5)} · {position.longitude.toFixed(5)}</ThemedText>
        </View> : null}

        <Pressable onPress={locate} style={styles.button}>
          <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>{position ? 'Actualiser ma position' : 'Utiliser ma position'}</ThemedText>
        </Pressable>
      </View>
    </SafeAreaView>
  </ThemedView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 }, safe: { flex: 1 }, content: { flex: 1, padding: 20, gap: 16, paddingBottom: 120 },
  destination: { borderRadius: 20, borderWidth: 1, borderColor: '#B23A4825', padding: 18, gap: 6 }, result: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 6 },
  button: { minHeight: 52, justifyContent: 'center', alignItems: 'center', backgroundColor: '#B23A48', borderRadius: 14 },
});
