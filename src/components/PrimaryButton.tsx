import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'danger';
};

export function PrimaryButton({ title, onPress, loading, disabled, variant = 'primary' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'danger' && styles.danger,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#1E1B4B', padding: 14, borderRadius: 10, alignItems: 'center' },
  danger: { backgroundColor: '#DC2626' },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  text: { color: '#fff', fontWeight: '700' },
});
