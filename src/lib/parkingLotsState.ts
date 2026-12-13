import type { ParkingLot } from '../types';

/**
 * Returns true when `prev` and `next` describe the same lots and per-spot occupancy
 * (status). Used to skip redundant React state updates after reloads; must not treat
 * equal spot counts as equal data — reset only changes status.
 */
export function parkingLotsSpotStateEqual(
  prev: ParkingLot[],
  next: ParkingLot[],
): boolean {
  if (prev.length !== next.length) return false;
  for (let i = 0; i < prev.length; i++) {
    const lotA = prev[i];
    const lotB = next[i];
    if (lotA.id !== lotB.id || lotA.spots.length !== lotB.spots.length) {
      return false;
    }
    const statusById = new Map(lotB.spots.map((s) => [s.id, s.status]));
    for (const spot of lotA.spots) {
      if (statusById.get(spot.id) !== spot.status) return false;
    }
  }
  return true;
}