import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  type: 'loading' | 'error' | 'empty';
  message?: string;
  onRetry?: () => void;
};

export function StatusView({ type, message, onRetry }: Props) {
  if (type === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.message}>{message ?? (type === 'error' ? 'Something went wrong.' : 'Nothing here yet.')}</Text>
      {type === 'error' && onRetry ? (
        <Pressable onPress={onRetry} style={styles.retry}><Text style={styles.retryText}>Retry</Text></Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  message: { textAlign: 'center', color: '#475569' },
  retry: { marginTop: 12, backgroundColor: '#1E1B4B', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#fff' },
});
