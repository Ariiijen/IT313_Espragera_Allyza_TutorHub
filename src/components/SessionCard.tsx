import React, { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TutorSession } from '@/types/tutoring';

type Props = {
  session: TutorSession;
  booked: boolean;
  onPress: (id: number) => void;
  conflict?: boolean;
};

function formatTime(time: string) {
  const [hourText, minute] = time.split(':');
  const hour = Number(hourText);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${suffix}`;
}

export const SessionCard = memo(function SessionCard({ session, booked, onPress, conflict }: Props) {
  return (
    <Pressable
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.initial, { backgroundColor: session.color }]}>
        <Text style={styles.initialText}>{session.subject.charAt(0)}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.subject}>{session.subject}</Text>
        <Text style={styles.meta}>{session.tutor} · {session.category} · {session.day} {formatTime(session.start_time)}</Text>
        <Text numberOfLines={2} style={styles.description}>{session.description}</Text>
        <View style={styles.badges}>
          {booked ? <Text style={styles.booked}>Booked</Text> : null}
          {conflict ? <Text style={styles.conflict}>Conflict</Text> : null}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 6, padding: 12, borderRadius: 12, ...Platform.select({
    ios: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
    android: { elevation: 3 },
  }) },
  pressed: { opacity: 0.8 },
  initial: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  initialText: { color: '#fff', fontWeight: '800', fontSize: 20 },
  content: { flex: 1 },
  subject: { fontWeight: '800', fontSize: 16 },
  meta: { color: '#64748B', marginTop: 2 },
  description: { color: '#475569', marginTop: 4 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 6 },
  booked: { color: '#166534', backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  conflict: { color: '#92400E', backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
});
