import { hasConflict } from '@/utils/hasConflict';
import type { TutorSession } from '@/types/tutoring';

const base: TutorSession = { id: 1, subject: 'A', tutor: 'T', category: 'Math', description: '', day: 'Mon', start_time: '13:00', end_time: '14:30', room: '', lat: 0, lng: 0, seats: 1, color: '#000' };

test('overlap returns conflict', () => {
  expect(hasConflict(base, [{ ...base, id: 2, start_time: '14:00', end_time: '15:00' }] as TutorSession[])?.id).toBe(2);
});
test('touching times do not conflict', () => {
  expect(hasConflict(base, [{ ...base, id: 2, start_time: '14:30', end_time: '16:00' }])).toBeNull();
});
test('different days do not conflict', () => {
  expect(hasConflict(base, [{ ...base, id: 2, day: 'Tue' }])).toBeNull();
});
test('empty booked list', () => {
  expect(hasConflict(base, [])).toBeNull();
});

test('returns the first conflicting session in booked-list order', () => {
  const firstConflict = { ...base, id: 2, start_time: '13:30', end_time: '14:00' };
  const secondConflict = { ...base, id: 3, start_time: '14:00', end_time: '15:00' };

  expect(hasConflict(base, [firstConflict, secondConflict])?.id).toBe(2);
});

test('fully contained overlap conflicts', () => {
  const contained = { ...base, id: 2, start_time: '13:15', end_time: '14:15' };

  expect(hasConflict(base, [contained])?.id).toBe(2);
});
