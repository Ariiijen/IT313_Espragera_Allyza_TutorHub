import { useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { useProfileStore } from '@/store/useProfileStore';
import { pickFromLibrary, takePhoto } from '@/services/device';
import { signOut } from '@/services/authApi';
import * as ImagePicker from 'expo-image-picker';

export function ProfileScreen() {
  const { session } = useAuth();
  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);
  const bookings = useBookings();
  const [cameraMessage, setCameraMessage] = useState('');
  const checkedIn = (bookings.data ?? []).filter((booking) => booking.checked_in).length;

  const choosePhoto = async () => {
    setCameraMessage('');
    let permission = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) {
      permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    }
    if (!permission.granted) {
      setCameraMessage(permission.canAskAgain
        ? 'Photo library permission denied.'
        : 'Photo library permission blocked. Open Settings to allow it.');
      return;
    }
    const uri = await pickFromLibrary();
    if (uri) setPhotoUri(uri);
  };

  const chooseCamera = async () => {
    setCameraMessage('');
    let permission = await ImagePicker.getCameraPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) {
      permission = await ImagePicker.requestCameraPermissionsAsync();
    }
    if (!permission.granted) {
      setCameraMessage(permission.canAskAgain
        ? 'Camera permission denied.'
        : 'Camera permission blocked. Open Settings to allow it.');
      return;
    }
    const uri = await takePhoto();
    if (uri) setPhotoUri(uri);
  };

  return (
    <View style={styles.container}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.placeholder]}><Text>No photo</Text></View>
      )}
      <Text style={styles.email}>{session?.user.email ?? ''}</Text>
      <Text style={styles.stats}>{bookings.data?.length ?? 0} bookings · {checkedIn} checked in</Text>
      <PrimaryButton title="Choose photo" onPress={() => void choosePhoto()} />
      <PrimaryButton title="Take photo" onPress={() => void chooseCamera()} />
      {!!cameraMessage && (
        <Pressable onPress={() => void Linking.openSettings()}>
          <Text style={styles.blocked}>{cameraMessage}</Text>
        </Pressable>
      )}
      <PrimaryButton title="Log out" variant="danger" onPress={() => {
        Alert.alert('Log out?', undefined, [
          { text: 'Cancel' },
          { text: 'Log out', style: 'destructive', onPress: () => void signOut() },
        ]);
      }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: '#fff', padding: 24 },
  photo: { width: 120, height: 120, borderRadius: 60, marginBottom: 12 },
  placeholder: { backgroundColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' },
  email: { fontWeight: '700', marginBottom: 4 },
  stats: { color: '#64748B', marginBottom: 20 },
  blocked: { color: '#DC2626', textAlign: 'center', marginVertical: 10 },
});
