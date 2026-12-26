import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabParamList>;
  Splash: undefined;
};

export type AuthStackParamList = { Login: undefined; Register: undefined };
export type AppTabParamList = { Sessions: undefined; MyBookings: undefined; Profile: undefined };
export type SessionsStackParamList = {
  SessionsList: undefined;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};
