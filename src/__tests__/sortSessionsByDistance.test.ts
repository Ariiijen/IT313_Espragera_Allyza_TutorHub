import { sortSessionsByDistance } from '@/utils/sortSessionsByDistance';
import type { TutorSession } from '@/types/tutoring';

const session = (
  id: number,
  lat: number,
  lng: number,
): TutorSession => ({
  id,
  subject: `Session ${id}`,
  tutor: 'Tutor',
  category: 'Math',
  description: '',
  day: 'Mon',
  start_time: '13:00',
  end_time: '14:30',
  room: 'Room',
  lat,
  lng,
  seats: 20,
  color: '#000',
});

test('sorts sessions from nearest to farthest', () => {
  const sessions = [
    session(1, 8.4549, 124.6325),
    session(2, 8.4542, 124.6319),
  ];

  const sorted = sortSessionsByDistance(sessions, {
    latitude: 8.4542,
    longitude: 124.6319,
  });

  expect(sorted.map((item) => item.id)).toEqual([2, 1]);
});

test('does not mutate the original sessions array', () => {
  const sessions = [
    session(1, 8.4549, 124.6325),
    session(2, 8.4542, 124.6319),
  ];

  sortSessionsByDistance(sessions, {
    latitude: 8.4542,
    longitude: 124.6319,
  });

  expect(sessions.map((item) => item.id)).toEqual([1, 2]);
});
