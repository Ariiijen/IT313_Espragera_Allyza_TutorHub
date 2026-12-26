import type { TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/distance';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export function sortSessionsByDistance(
  sessions: TutorSession[],
  coords: Coordinates,
): TutorSession[] {
  return [...sessions].sort((first, second) =>
    distanceM(coords.latitude, coords.longitude, first.lat, first.lng) -
    distanceM(coords.latitude, coords.longitude, second.lat, second.lng),
  );
}
