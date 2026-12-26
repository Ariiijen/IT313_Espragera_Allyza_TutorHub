import { fireEvent, render } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';

const session: TutorSession = { id: 7, subject: 'Data Structures', tutor: 'Ana Santos', category: 'Programming', description: 'Trees and graphs', day: 'Mon', start_time: '13:00', end_time: '14:30', room: 'Lab', lat: 0, lng: 0, seats: 20, color: '#2563EB' };

test('renders session details and initial', async () => {
  const view = await render(<SessionCard session={session} booked={false} onPress={() => undefined} />);
  expect(view.getByText('Data Structures')).toBeTruthy();
  expect(view.getByText(/Ana Santos/)).toBeTruthy();
  expect(view.getByText('D')).toBeTruthy();
});
test('shows booked badge and fires press', async () => {
  const onPress = jest.fn();
  const view = await render(<SessionCard session={session} booked onPress={onPress} />);
  expect(view.getByText('Booked')).toBeTruthy();
  fireEvent.press(view.getByText('Data Structures'));
  expect(onPress).toHaveBeenCalledWith(7);
});
