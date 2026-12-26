import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { signUp } from '@/services/authApi';

export function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submit = async () => {
    setEmailError('');
    setPasswordError('');
    setConfirmError('');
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
    if (password !== confirm) {
      setConfirmError('Passwords must match.');
      invalid = true;
    }
    if (invalid) return;

    setLoading(true);
    try {
      await signUp(email, password);
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <FormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        error={emailError}
      />
      <FormField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        error={passwordError}
      />
      <FormField
        label="Confirm Password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        error={confirmError}
      />
      {!!submitError && <Text style={styles.error}>{submitError}</Text>}
      <PrimaryButton title="Create account" onPress={() => void submit()} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  error: { color: '#DC2626', marginBottom: 10 },
});
