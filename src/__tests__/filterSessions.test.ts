import { filterSessions } from '@/utils/filterSessions';
import type { TutorSession } from '@/types/tutoring';

const sessions: TutorSession[] = [
  { id: 1, subject: 'Data Structures', tutor: 'Ana Santos', category: 'Programming', description: 'D', day: 'Mon', start_time: '13:00', end_time: '14:30', room: 'Lab', lat: 0, lng: 0, seats: 20, color: '#000' },
  { id: 2, subject: 'Calculus', tutor: 'Marco Reyes', category: 'Math', description: 'C', day: 'Tue', start_time: '10:00', end_time: '11:30', room: '204', lat: 0, lng: 0, seats: 18, color: '#000' },
];

test('filters subject case-insensitively', () => {
  expect(filterSessions(sessions, 'data', 'All')).toHaveLength(1);
});
test('filters by tutor', () => {
  expect(filterSessions(sessions, 'marco', 'All')[0].id).toBe(2);
});
test('filters by category', () => {
  expect(filterSessions(sessions, '', 'Math')[0].id).toBe(2);
});
test('combines query and category', () => {
  expect(filterSessions(sessions, 'data', 'Programming')).toHaveLength(1);
  expect(filterSessions(sessions, 'data', 'Math')).toHaveLength(0);
});
test('All returns all', () => {
  expect(filterSessions(sessions, '', 'All')).toHaveLength(2);
});
