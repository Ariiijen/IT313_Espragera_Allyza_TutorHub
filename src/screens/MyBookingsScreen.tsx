import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';

export function MyBookingsScreen() {
  const bookings = useBookings();
  const sessions = useSessions();
  if (bookings.isLoading || sessions.isLoading) return <StatusView type="loading" />;
  if (bookings.isError || sessions.isError) {
    return <StatusView type="error" onRetry={() => { void bookings.refetch(); void sessions.refetch(); }} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings.data ?? []}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={bookings.isFetching} onRefresh={() => void bookings.refetch()} />}
        ListEmptyComponent={<StatusView type="empty" message="You have no bookings yet." />}
        renderItem={({ item }) => {
          const session = sessions.data?.find((candidate) => candidate.id === item.session_id);
          return (
            <View style={styles.card}>
              <Text style={styles.subject}>{session?.subject ?? `Session ${item.session_id}`}</Text>
              <Text>{session ? `${session.day} ${session.start_time} · ${session.room}` : item.topic}</Text>
              {item.checked_in ? <Text style={styles.checked}>Checked in</Text> : null}
            </View>
          );
        }}
        ListFooterComponent={<Text style={styles.note}>Only your own bookings appear here (RLS).</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 6, padding: 14, borderRadius: 10 },
  subject: { fontWeight: '800', fontSize: 16 },
  checked: { color: '#166534', marginTop: 6 },
  note: { textAlign: 'center', color: '#64748B', padding: 16 },
});
