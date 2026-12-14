import { useCallback, useState } from 'react';

export type MapViewMode = 'fit' | 'detail';

const STORAGE_KEY = 'parksmart.mapViewMode';

function readStoredMode(): MapViewMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'detail' ? 'detail' : 'fit';
  } catch {
    return 'fit';
  }
}

/** Mobile map density, remembered per device. */
export function useMapViewMode() {
  const [mode, setModeState] = useState<MapViewMode>(readStoredMode);

  const setMode = useCallback((next: MapViewMode) => {
    setModeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode / storage full */
    }
  }, []);

  return [mode, setMode] as const;
}
