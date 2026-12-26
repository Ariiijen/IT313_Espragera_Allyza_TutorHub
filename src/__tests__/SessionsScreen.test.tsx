import { fireEvent, render } from '@testing-library/react-native';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { fetchSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';

jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));

jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({ data: [], isFetching: false }),
}));

jest.mock('@/hooks/useSessions', () => {
  const React = require('react');
  const { fetchSessions: mockedFetch } =
    require('@/services/sessionsApi') as typeof import('@/services/sessionsApi');

  return {
    useSessions: () => {
      const [state, setState] = React.useState({
        data: undefined as TutorSession[] | undefined,
        isLoading: true,
        isError: false,
        isFetching: false,
      });

      const execute = React.useCallback(async () => {
        setState((current: typeof state) => ({ ...current, isFetching: true }));
        try {
          const data = await mockedFetch();
          setState({ data, isLoading: false, isError: false, isFetching: false });
        } catch {
          setState({ data: undefined, isLoading: false, isError: true, isFetching: false });
        }
      }, []);

      React.useEffect(() => {
        void execute();
      }, [execute]);

      return { ...state, refetch: execute };
    },
  };
});

jest.mock('@/services/device', () => ({
  getCurrentPosition: jest.fn(),
}));

jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: (
    selector: (state: {
      query: string;
      category: 'All';
      setQuery: () => void;
      setCategory: () => void;
      clear: () => void;
    }) => unknown,
  ) =>
    selector({
      query: '',
      category: 'All',
      setQuery: () => undefined,
      setCategory: () => undefined,
      clear: () => undefined,
    }),
}));

const mockedFetchSessions = fetchSessions as jest.MockedFunction<typeof fetchSessions>;

const sessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Santos',
    category: 'Programming',
    description: 'Stacks and queues',
    day: 'Mon',
    start_time: '13:00',
    end_time: '14:30',
    room: 'Lab',
    lat: 8.4542,
    lng: 124.6319,
    seats: 20,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Marco Reyes',
    category: 'Math',
    description: 'Limits and derivatives',
    day: 'Tue',
    start_time: '10:00',
    end_time: '11:30',
    room: '204',
    lat: 8.4549,
    lng: 124.6325,
    seats: 18,
    color: '#7C3AED',
  },
];

function renderScreen() {
  const navigation = { navigate: jest.fn() };
  return render(
    <SessionsScreen
      navigation={navigation as never}
      route={{ key: 'SessionsList', name: 'SessionsList' } as never}
    />,
  );
}

beforeEach(() => {
  mockedFetchSessions.mockReset();
});

test('renders sessions returned by the sessions service', async () => {
  mockedFetchSessions.mockResolvedValue(sessions);
  const view = await renderScreen();

  expect(await view.findByText('Data Structures')).toBeTruthy();
  expect(await view.findByText('Calculus 1')).toBeTruthy();
});

test('shows an error and refetches successfully when Retry is pressed', async () => {
  mockedFetchSessions
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce(sessions);
  const view = await renderScreen();

  expect(await view.findByText('Could not load sessions.')).toBeTruthy();
  fireEvent.press(view.getByText('Retry'));
  expect(await view.findByText('Data Structures')).toBeTruthy();
});
