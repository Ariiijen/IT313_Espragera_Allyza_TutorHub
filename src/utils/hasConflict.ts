import type { TutorSession } from '@/types/tutoring';

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function hasConflict(
  candidate: TutorSession,
  booked: TutorSession[],
): TutorSession | null {
  const candidateStart = toMinutes(candidate.start_time);
  const candidateEnd = toMinutes(candidate.end_time);

  for (const session of booked) {
    if (session.day !== candidate.day) continue;
    const sessionStart = toMinutes(session.start_time);
    const sessionEnd = toMinutes(session.end_time);

    if (
      candidateStart < sessionEnd &&
      candidateEnd > sessionStart
    ) {
      return session;
    }
  }
  return null;
}
