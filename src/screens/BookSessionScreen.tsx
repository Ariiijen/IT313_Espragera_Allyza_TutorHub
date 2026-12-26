import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { hasConflict } from '@/utils/hasConflict';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'BookSession'>;

export function BookSessionScreen({ route, navigation }: Props) {
  const { data: sessions } = useSessions();
  const { data: bookings } = useBookings();
  const book = useBookSession();
  const candidate = sessions?.find((item) => item.id === route.params.sessionId);
  const bookedIds = new Set((bookings ?? []).map((booking) => booking.session_id));
  const bookedSessions = (sessions ?? []).filter((session) => bookedIds.has(session.id));
  const conflict = candidate ? hasConflict(candidate, bookedSessions) : null;
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    if (!/^\d{10}$/.test(studentId)) return setError('A student ID has 10 digits.');
    if (topic.trim().length < 5) return setError('Describe the topic in at least 5 characters.');
    if (!candidate) return;
    try {
      await book.mutateAsync({ session_id: candidate.id, student_id: studentId, topic: topic.trim() });
      navigation.goBack();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not book session.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      {conflict ? (
        <View style={styles.conflict}>
          <Text>Schedule conflict — You already booked {conflict.subject} on {conflict.day} {conflict.start_time}–{conflict.end_time}.</Text>
        </View>
      ) : null}
      <FormField label="Student ID" value={studentId} onChangeText={setStudentId} keyboardType="numeric" />
      <FormField label="Topic" value={topic} onChangeText={setTopic} multiline />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.button}>
        <PrimaryButton title={conflict ? 'Book anyway' : 'Book session'} onPress={() => void submit()} loading={book.isPending} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  conflict: { backgroundColor: '#FEF3C7', padding: 12, borderRadius: 8, marginBottom: 12 },
  error: { color: '#DC2626', marginBottom: 8 },
  button: { marginTop: 'auto', marginBottom: 12 },
});
