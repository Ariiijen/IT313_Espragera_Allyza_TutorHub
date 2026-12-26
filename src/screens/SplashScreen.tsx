import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TutorHub</Text>
      <ActivityIndicator color="#1E1B4B" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 32, fontWeight: '800', color: '#1E1B4B', marginBottom: 16 },
});
