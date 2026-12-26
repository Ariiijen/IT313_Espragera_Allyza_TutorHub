import type { TutorSession } from '@/types/tutoring';

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function hasConflict(
  candidate: TutorSession,
  booked: TutorSession[],
): TutorSession | null {
  for (const session of booked) {
    if (session.day !== candidate.day) continue;
    if (
      toMinutes(candidate.start_time) < toMinutes(session.end_time) &&
      toMinutes(candidate.end_time) > toMinutes(session.start_time)
    ) {
      return session;
    }
  }
  return null;
}
