import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RumForm } from '@/components/rum-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { addRum } from '@/services/firebase-rest';

export default function AddRumScreen() {
  return <ThemedView style={styles.page}>
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroMark}><ThemedText type="subtitle" style={{ color: '#FFFFFF' }}>R</ThemedText></View>
          <View style={{ flex: 1 }}>
            <ThemedText themeColor="textSecondary" type="small">Nouvelle bouteille</ThemedText>
            <ThemedText type="subtitle">Ajouter un rhum</ThemedText>
          </View>
        </View>

        <View style={styles.formCard}>
          <RumForm submitLabel="Ajouter à la cave" onSubmit={async (input) => {
            await addRum(input);
            router.replace('/');
          }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  </ThemedView>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  safe: { flex: 1 },
  content: { width: '100%', maxWidth: 800, alignSelf: 'center', padding: 20, gap: 16, paddingBottom: 140 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 4 },
  heroMark: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#B23A48', alignItems: 'center', justifyContent: 'center' },
  formCard: { borderRadius: 22, borderWidth: 1, borderColor: '#B23A4820', backgroundColor: '#FFFFFF', padding: 18, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
});
