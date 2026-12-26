import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useFilterStore } from '@/store/useFilterStore';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';
import { getCurrentPosition } from '@/services/device';
import type { Category, TutorSession } from '@/types/tutoring';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'SessionsList'>;
const categories: Array<Category | 'All'> = ['All', 'Programming', 'Math', 'Science', 'Languages', 'Business'];

export function SessionsScreen({ navigation }: Props) {
  const query = useFilterStore((state) => state.query);
  const category = useFilterStore((state) => state.category);
  const setQuery = useFilterStore((state) => state.setQuery);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clear = useFilterStore((state) => state.clear);
  const sessions = useSessions();
  const bookings = useBookings();
  const [nearest, setNearest] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationMessage, setLocationMessage] = useState('');

  const filtered = useMemo(
    () => filterSessions(sessions.data ?? [], query, category),
    [sessions.data, query, category],
  );
  const displayed = useMemo(() => {
    if (!nearest || !coords) return filtered;
    return [...filtered].sort((a, b) =>
      distanceM(coords.latitude, coords.longitude, a.lat, a.lng) -
      distanceM(coords.latitude, coords.longitude, b.lat, b.lng),
    );
  }, [filtered, nearest, coords]);

  const toggleNearest = async (value: boolean) => {
    setNearest(value);
    setLocationMessage('');
    if (value && !coords) {
      try {
        setCoords(await getCurrentPosition());
      } catch (caught) {
        setNearest(false);
        setLocationMessage(caught instanceof Error ? caught.message : 'Could not access location.');
      }
    }
  };

  const navigateToDetails = useCallback(
    (id: number) => navigation.navigate('SessionDetails', { sessionId: id }),
    [navigation],
  );

  if (sessions.isLoading) return <StatusView type="loading" />;
  if (sessions.isError) {
    return <StatusView type="error" message="Could not load sessions." onRetry={() => void sessions.refetch()} />;
  }

  const bookedIds = new Set((bookings.data ?? []).map((booking) => booking.session_id));
  const bookedSessions = (sessions.data ?? []).filter((session) => bookedIds.has(session.id));

  return (
    <View style={styles.container}>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search subject or tutor" style={styles.search} />
      <View style={styles.categories}>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <FilterChip label={item} active={category === item} onPress={() => setCategory(item)} />
          )}
        />
      </View>
      <View style={styles.tools}>
        <Text onPress={clear} style={styles.clear}>Clear</Text>
        <Text>Nearest first</Text>
        <Switch value={nearest} onValueChange={(value) => void toggleNearest(value)} />
      </View>
      {!!locationMessage && <Text style={styles.locationMessage}>{locationMessage}</Text>}
      <FlatList
        data={displayed}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={bookedIds.has(item.id)}
            conflict={hasConflict(item, bookedSessions) !== null}
            onPress={navigateToDetails}
          />
        )}
        ListHeaderComponent={<Text style={styles.count}>{displayed.length} sessions this week</Text>}
        ListEmptyComponent={<StatusView type="empty" message="No sessions match your search." />}
        refreshControl={<RefreshControl refreshing={sessions.isFetching} onRefresh={() => void sessions.refetch()} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  search: { margin: 16, marginBottom: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10 },
  categories: { height: 42, paddingLeft: 16 },
  tools: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 4 },
  clear: { color: '#1E1B4B', fontWeight: '700', marginRight: 'auto' },
  locationMessage: { color: '#DC2626', paddingHorizontal: 16, marginBottom: 6 },
  count: { marginHorizontal: 16, marginVertical: 8, color: '#64748B' },
});
