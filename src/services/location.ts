import * as Location from 'expo-location';

export const DALLAS_COORDINATES = { latitude: 32.7767, longitude: -96.797 };

export async function getCurrentPosition() {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new Error('La permission de localisation a été refusée.');
  }

  return Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
}

export function distanceToDallas(latitude: number, longitude: number): number {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(DALLAS_COORDINATES.latitude - latitude);
  const longitudeDelta = toRadians(DALLAS_COORDINATES.longitude - longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(latitude)) *
      Math.cos(toRadians(DALLAS_COORDINATES.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
