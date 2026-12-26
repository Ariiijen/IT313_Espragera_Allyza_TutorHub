import { Pressable, StyleSheet, Text } from 'react-native';

type Props = { label: string; active: boolean; onPress: () => void };

export function FilterChip({ label, active, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.active]}>
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8 },
  active: { backgroundColor: '#1E1B4B', borderColor: '#1E1B4B' },
  text: { color: '#334155' },
  activeText: { color: '#fff' },
});
