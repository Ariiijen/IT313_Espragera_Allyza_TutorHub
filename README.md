# TutorHub — CDO Campus

TutorHub is an Expo/React Native campus peer tutoring app. Navigation uses React Navigation 7 native stacks and bottom tabs.

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env` and provide your Supabase project URL and anon key.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Start the app with `npx expo start`.

After changing `.env`, restart Expo with `npx expo start --clear`.

## Environment and secrets

The Expo app requires:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
```

Keep `.env` local; `.env.example` should contain placeholders only. Never place a Supabase service-role or other secret key in an Expo environment file.

## Supabase setup and RLS

Create the `sessions` and `bookings` tables from `supabase/schema.sql`. Sessions are readable by anonymous and authenticated users. Bookings have RLS policies that allow users to select, insert, update, and delete only rows whose `user_id` matches `auth.uid()`. The unique `(user_id, session_id)` constraint prevents duplicate bookings.

## F21 schedule conflict check

`hasConflict` compares sessions on the same day and overlapping time ranges. The Sessions screen labels conflicts and the booking screen warns before saving. Touching end/start times do not conflict.

## F22 Nearest first

The Sessions screen has a “Nearest first” toggle. When enabled, it requests the user's location once and sorts sessions by Haversine distance using `sortSessionsByDistance` and `distanceM`. Sorting returns a copied array, so the current filtered session list is not mutated.

## Real bug write-up

**Reproduce:** A booking created successfully, but My Bookings and the tab badge could remain stale until a manual refresh.
**Locate:** The create-booking mutation completed in `useBookSession.ts` but did not invalidate the shared TanStack Query cache.
**Explain:** Screens with `['bookings']` subscriptions retained their previous query result because no cache update or invalidation occurred.
**Fix:** The mutation now invalidates `['bookings']` on success, causing My Bookings and the tab badge to refetch consistently.

## Tests

Run `npm test`.

Run `npm run validate` to execute strict TypeScript checking followed by the Jest suite.

## Demo Account

Create or confirm a test account in your Supabase project's Authentication section, then use that account to sign in while developing. Do not commit or publish real passwords or production credentials.

## Android preview build

Run `eas build -p android --profile preview`. Download the generated APK from Expo/EAS, transfer it to Android, enable installation from the chosen source, and install it.

Before a final build, verify the Android package name and replace the supplied placeholder icon and splash assets.

## EAS profiles

The repository defines development, preview, and production profiles in `eas.json`:

- `development`: development client for internal distribution.
- `preview`: internal Android APK build.
- `production`: production build with remote app-version auto-increment.

Configure EAS credentials before building:

```bash
eas login
eas build:configure
eas build -p android --profile development
eas build -p android --profile preview
eas build -p android --profile production
```

## RLS verification

Test with at least two authenticated accounts:

1. Confirm Account A cannot read or modify Account B's bookings.
2. Confirm Account A can create/select/update/delete its own bookings.
3. Confirm both accounts can read sessions.
4. Confirm duplicate `(user_id, session_id)` bookings are rejected.

## Screenshots

Add final screenshots to this section for login/register, sessions/search/filtering, session details, booking with conflict handling, bookings, profile, and check-in/reminder behavior.

## Known limitations / notes

- The starter session data is representative seed data; replace it with the exact approved assignment dataset if required.
- The supplied app icon and splash are Expo placeholders and should be replaced by project artwork.
- Supabase URL and keys must be configured locally; never commit real secrets.
- Camera, photo, location, and notification permissions depend on device support and OS settings.

## Troubleshooting

- **Sessions do not load:** confirm `.env` is present, restart with `npx expo start --clear`, verify the Supabase URL/key, and confirm `sessions` RLS allows public/authenticated reads.
- **Authentication session does not persist:** verify email/password authentication is enabled and test users are confirmed if email confirmation is required.
- **Booking insert fails:** verify the authenticated user ID is set, all `bookings` policies exist, and RLS is enabled.
- **Location or notification permission has no effect:** revoke and reinstall/test the app, then check Android system settings; permission state can remain blocked after repeated denial.
- **Adaptive icon or app name looks stale:** clear Expo/Android build caches or rebuild an APK rather than relying on an existing installed package.
