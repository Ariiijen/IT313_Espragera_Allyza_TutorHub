import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { signIn } from '@/services/authApi';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submit = async () => {
    setEmailError('');
    setPasswordError('');
    setSubmitError('');

    let invalid = false;
    if (!emailValid) {
      setEmailError('Enter a valid email.');
      invalid = true;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      invalid = true;
    }
    if (invalid) return;

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Wrong email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.subtitle}>Sign in to book a peer tutor.</Text>
      <FormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        error={emailError}
      />
      <FormField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••"
        secureTextEntry
        error={passwordError}
      />
      {!!submitError && <Text style={styles.error}>{submitError}</Text>}
      <PrimaryButton title="Log in" onPress={() => void submit()} loading={loading} />
      <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
        <Text style={styles.linkText}>New here? Create an account</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 32, fontWeight: '800', color: '#1E1B4B', marginTop: 20 },
  subtitle: { color: '#64748B', marginBottom: 24 },
  error: { color: '#DC2626', marginBottom: 10 },
  link: { marginTop: 18, alignItems: 'center' },
  linkText: { color: '#1E1B4B', fontWeight: '600' },
});
