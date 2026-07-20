import { useState } from 'react';

export interface LocationCoords {
  lat: number;
  lng: number;
  accuracy: number;
}

export const useGeolocation = () => {
  const [coords, setCoords] = useState<LocationCoords | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getCoordinates = () => {
    setLoading(true);
    setError(null);
    
    // Simulate real GPS lock with a 1.2s timeout
    setTimeout(() => {
      // Coordinates near Kalkere village, Bannerghatta
      setCoords({
        lat: 12.7750 + (Math.random() - 0.5) * 0.002,
        lng: 77.5850 + (Math.random() - 0.5) * 0.002,
        accuracy: Math.floor(3 + Math.random() * 5) // 3-8 meters accuracy
      });
      setLoading(false);
    }, 1200);
  };

  return { coords, loading, error, getCoordinates };
};
