import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { useBookings } from '@/hooks/useBookings';
import type { AppTabParamList, SessionsStackParamList } from '@/navigation/types';

const Tabs = createBottomTabNavigator<AppTabParamList>();
const SessionsStack = createNativeStackNavigator<SessionsStackParamList>();

function SessionsNavigator() {
  return (
    <SessionsStack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#1E1B4B' }, headerTintColor: '#fff' }}>
      <SessionsStack.Screen name="SessionsList" component={SessionsScreen} options={{ title: 'TutorHub Sessions' }} />
      <SessionsStack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={({ route }) => ({ title: String(route.params.sessionId) })}
      />
      <SessionsStack.Screen name="BookSession" component={BookSessionScreen} options={{ title: 'Book session', presentation: 'modal' }} />
    </SessionsStack.Navigator>
  );
}

export function AppTabs() {
  const { data: bookings } = useBookings();
  const count = bookings?.length ?? 0;
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1E1B4B' },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#1E1B4B',
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, ComponentProps<typeof Ionicons>['name']> = {
            Sessions: 'calendar',
            MyBookings: 'book',
            Profile: 'person',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Sessions" component={SessionsNavigator} options={{ headerShown: false }} />
      <Tabs.Screen name="MyBookings" component={MyBookingsScreen} options={{ tabBarBadge: count || undefined, title: 'My Bookings' }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}
