import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

export async function pickFromLibrary(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
  });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}

export async function takePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return null;
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
  });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}

export async function getCurrentPosition(): Promise<Location.LocationObjectCoords> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new Error(
      permission.canAskAgain
        ? 'Location permission denied.'
        : 'Location permission blocked. Open Settings to allow it.',
    );
  }
  const position = await Location.getCurrentPositionAsync({});
  return position.coords;
}

export async function scheduleReminder(
  subject: string,
  room: string,
  seconds: number,
): Promise<string> {
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) {
    throw new Error(
      permission.canAskAgain
        ? 'Notification permission denied.'
        : 'Notification permission blocked. Open Settings to allow it.',
    );
  }
  return Notifications.scheduleNotificationAsync({
    content: { title: `TutorHub reminder: ${subject}`, body: `Meet in ${room}.` },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
    },
  });
}

export async function cancelReminder(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
