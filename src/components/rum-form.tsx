import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { RumInput } from '@/types/rum';

const emptyRum: RumInput = {
  name: '',
  brand: '',
  type: 'Ambré',
  country: '',
  age: undefined,
  volume: 700,
  quantity: 1,
  price: 0,
  rating: 0,
  notes: '',
};

type NumericField = 'age' | 'volume' | 'quantity' | 'price' | 'rating';

export function RumForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: RumInput;
  onSubmit: (value: RumInput) => Promise<void>;
  submitLabel: string;
}) {
  const theme = useTheme();
  const [value, setValue] = useState<RumInput>(initial ?? emptyRum);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(initial ?? emptyRum);
    setError(null);
  }, [initial]);

  function setField<K extends keyof RumInput>(field: K, fieldValue: RumInput[K]) {
    setValue((current) => ({ ...current, [field]: fieldValue }));
  }

  function setNumber(field: NumericField, text: string) {
    const numericValue = text.trim() === '' ? 0 : Number(text);
    setField(field, Number.isFinite(numericValue) ? numericValue : 0);
  }

  function numericDisplay(field: NumericField) {
    const numericValue = value[field];
    if ((field === 'age' || field === 'price' || field === 'rating') && numericValue === 0) {
      return '';
    }
    return numericValue?.toString() ?? '';
  }

  async function submit() {
    setError(null);

    if (!value.name.trim() || !value.brand.trim()) {
      setError('Le nom et la marque sont obligatoires.');
      return;
    }

    if (
      value.volume <= 0 ||
      value.quantity < 0 ||
      value.price < 0 ||
      value.rating < 0 ||
      value.rating > 5
    ) {
      setError('Vérifiez le volume, la quantité, le prix et la note (entre 0 et 5).');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        ...value,
        name: value.name.trim(),
        brand: value.brand.trim(),
        country: value.country.trim(),
        notes: value.notes?.trim() ?? '',
        age: value.age || undefined,
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Impossible d’enregistrer le rhum.',
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    color: theme.text,
    backgroundColor: theme.backgroundElement,
    borderColor: theme.backgroundSelected,
  };

  return (
    <View style={styles.form}>
      {error ? (
        <View style={styles.error}>
          <Text style={styles.errorText}>⚠  {error}</Text>
        </View>
      ) : null}

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Nom du rhum *</Text>
        <TextInput
          placeholder="Ex. Havana 7"
          placeholderTextColor={theme.textSecondary}
          value={value.name}
          onChangeText={(text) => setField('name', text)}
          style={[styles.input, inputStyle]}
          accessibilityLabel="Nom du rhum"
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Marque *</Text>
        <TextInput
          placeholder="Ex. Havana Club"
          placeholderTextColor={theme.textSecondary}
          value={value.brand}
          onChangeText={(text) => setField('brand', text)}
          style={[styles.input, inputStyle]}
          accessibilityLabel="Marque du rhum"
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Type de rhum</Text>
        <TextInput
          placeholder="Blanc, Ambré, Épicé, Vieux ou Arrangé"
          placeholderTextColor={theme.textSecondary}
          value={value.type}
          onChangeText={(text) => setField('type', text as RumInput['type'])}
          style={[styles.input, inputStyle]}
          accessibilityLabel="Type de rhum"
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Pays d’origine</Text>
        <TextInput
          placeholder="Ex. Cuba, Jamaïque ou Martinique"
          placeholderTextColor={theme.textSecondary}
          value={value.country}
          onChangeText={(text) => setField('country', text)}
          style={[styles.input, inputStyle]}
          accessibilityLabel="Pays d’origine"
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: theme.text }]}>Âge</Text>
          <TextInput
            placeholder="Ex. 7 ans"
            placeholderTextColor={theme.textSecondary}
            keyboardType="numeric"
            value={numericDisplay('age')}
            onChangeText={(text) => setNumber('age', text)}
            style={[styles.input, inputStyle]}
            accessibilityLabel="Âge du rhum en années"
          />
        </View>

        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: theme.text }]}>Volume *</Text>
          <TextInput
            placeholder="Ex. 700 ml"
            placeholderTextColor={theme.textSecondary}
            keyboardType="numeric"
            value={numericDisplay('volume')}
            onChangeText={(text) => setNumber('volume', text)}
            style={[styles.input, inputStyle]}
            accessibilityLabel="Volume de la bouteille en millilitres"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: theme.text }]}>Quantité *</Text>
          <TextInput
            placeholder="Ex. 3 bouteilles"
            placeholderTextColor={theme.textSecondary}
            keyboardType="numeric"
            value={numericDisplay('quantity')}
            onChangeText={(text) => setNumber('quantity', text)}
            style={[styles.input, inputStyle]}
            accessibilityLabel="Quantité de bouteilles"
          />
        </View>

        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, { color: theme.text }]}>Prix *</Text>
          <TextInput
            placeholder="Ex. 32 $ CAD"
            placeholderTextColor={theme.textSecondary}
            keyboardType="decimal-pad"
            value={numericDisplay('price')}
            onChangeText={(text) => setNumber('price', text)}
            style={[styles.input, inputStyle]}
            accessibilityLabel="Prix en dollars canadiens"
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Note personnelle</Text>
        <TextInput
          placeholder="Note de 0 à 5, ex. 4"
          placeholderTextColor={theme.textSecondary}
          keyboardType="decimal-pad"
          value={numericDisplay('rating')}
          onChangeText={(text) => setNumber('rating', text)}
          style={[styles.input, inputStyle]}
          accessibilityLabel="Note sur cinq"
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.text }]}>Notes personnelles</Text>
        <TextInput
          placeholder="Ex. Acheté pendant les vacances…"
          placeholderTextColor={theme.textSecondary}
          multiline
          value={value.notes ?? ''}
          onChangeText={(text) => setField('notes', text)}
          style={[styles.input, styles.notes, inputStyle]}
          accessibilityLabel="Notes personnelles"
        />
      </View>

      <Pressable
        disabled={saving}
        onPress={submit}
        android_ripple={{ color: '#FFFFFF55' }}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          saving && styles.buttonDisabled,
        ]}>
        <Text style={styles.buttonText}>
          {saving ? 'Enregistrement…' : submitLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14 },
  field: { gap: 6 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1, minWidth: 0 },
  label: { fontSize: 14, fontWeight: '700', letterSpacing: 0.2 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  notes: { minHeight: 110, textAlignVertical: 'top' },
  button: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#B23A48',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  buttonPressed: { opacity: 0.72, transform: [{ scale: 0.995 }] },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  error: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#B23A48',
    backgroundColor: '#B23A4812',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: { color: '#B23A48', fontSize: 14, fontWeight: '600' },
});
