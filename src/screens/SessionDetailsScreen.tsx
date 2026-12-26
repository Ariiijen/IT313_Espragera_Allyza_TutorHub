import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking } from '@/hooks/useCancelBooking';
import { useCheckIn } from '@/hooks/useCheckIn';
import { getCurrentPosition, scheduleReminder, cancelReminder } from '@/services/device';
import { distanceM } from '@/utils/distance';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { data: sessions } = useSessions();
  const { data: bookings } = useBookings();
  const cancelBooking = useCancelBooking();
  const checkIn = useCheckIn();
  const session = sessions?.find((item) => item.id === route.params.sessionId);
  const booking = bookings?.find((item) => item.session_id === route.params.sessionId);
  const [checkMessage, setCheckMessage] = useState('');
  const [locationBlocked, setLocationBlocked] = useState(false);
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [reminderMessage, setReminderMessage] = useState('');
  const [notificationBlocked, setNotificationBlocked] = useState(false);

  useEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (!session) return <Text style={styles.notFound}>Session not found.</Text>;

  const doCheckIn = async () => {
    if (!booking) return;
    setLocationBlocked(false);
    try {
      const coords = await getCurrentPosition();
      const meters = distanceM(coords.latitude, coords.longitude, session.lat, session.lng);
      if (meters <= 200) {
        await checkIn.mutateAsync(booking.id);
        setCheckMessage('Checked in');
      } else {
        setCheckMessage(`You are ${Math.round(meters)} m away. Move closer to check in.`);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not check in.';
      setLocationBlocked(message.toLowerCase().includes('blocked'));
      setCheckMessage(message);
    }
  };

  const toggleReminder = async () => {
    setReminderMessage('');
    setNotificationBlocked(false);
    if (reminderId) {
      await cancelReminder(reminderId);
      setReminderId(null);
    } else {
      try {
        setReminderId(await scheduleReminder(session.subject, session.room, 5));
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : 'Could not schedule reminder.';
        setNotificationBlocked(message.toLowerCase().includes('blocked'));
        setReminderMessage(message);
      }
    }
  };

  const confirmCancel = () => {
    if (!booking) return;
    Alert.alert('Cancel booking?', 'Your booking will be removed.', [
      { text: 'Keep' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => void cancelBooking.mutateAsync(booking.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.hero, { backgroundColor: session.color }]}>
        <Text style={styles.initial}>{session.subject.charAt(0)}</Text>
      </View>
      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.meta}>{session.category} · {session.seats} seats</Text>
      <Text style={styles.description}>{session.description}</Text>
      <View style={styles.card}>
        <Text><Text style={styles.label}>Tutor:</Text> {session.tutor}</Text>
        <Text><Text style={styles.label}>When:</Text> {session.day} {session.start_time}–{session.end_time}</Text>
        <Text><Text style={styles.label}>Where:</Text> {session.room}</Text>
      </View>
      {booking ? (
        <>
          <Text style={styles.booked}>You booked this session.</Text>
          {booking.checked_in ? <Text style={styles.checked}>Checked in</Text> : null}
          <PrimaryButton title="Check in" onPress={() => void doCheckIn()} />
          <PrimaryButton title={reminderId ? 'Cancel reminder' : 'Remind me'} onPress={() => void toggleReminder()} />
          {!!reminderMessage && (
            <Pressable onPress={notificationBlocked ? () => void Linking.openSettings() : undefined}>
              <Text style={styles.message}>{reminderMessage}</Text>
              {notificationBlocked ? <Text style={styles.settingsLink}>Open Settings</Text> : null}
            </Pressable>
          )}
          <Pressable onPress={confirmCancel} style={styles.cancel}><Text style={styles.cancelText}>Cancel booking</Text></Pressable>
          {!!checkMessage && (
            <Pressable onPress={locationBlocked ? () => void Linking.openSettings() : undefined}>
              <Text style={styles.message}>{checkMessage}</Text>
              {locationBlocked ? <Text style={styles.settingsLink}>Open Settings</Text> : null}
            </Pressable>
          )}
        </>
      ) : (
        <PrimaryButton title="Book this session" onPress={() => navigation.navigate('BookSession', { sessionId: session.id })} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  notFound: { padding: 20 },
  hero: { height: 120, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#fff', fontSize: 48, fontWeight: '800' },
  subject: { fontSize: 24, fontWeight: '800', marginTop: 12 },
  meta: { color: '#64748B' },
  description: { marginVertical: 12, color: '#475569' },
  card: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 10, gap: 8, marginBottom: 12 },
  label: { fontWeight: '700' },
  booked: { color: '#166534', marginBottom: 10, fontWeight: '700' },
  checked: { color: '#166534', marginBottom: 8 },
  cancel: { borderWidth: 1, borderColor: '#DC2626', padding: 12, alignItems: 'center', borderRadius: 8, marginTop: 8 },
  cancelText: { color: '#DC2626', fontWeight: '700' },
  message: { marginTop: 8, color: '#475569' },
  settingsLink: { color: '#1E1B4B', fontWeight: '700', marginTop: 4 },
});
