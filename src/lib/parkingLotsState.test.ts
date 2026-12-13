import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { ParkingLot } from '../types';
import { parkingLotsSpotStateEqual } from './parkingLotsState';

function lot(
  id: string,
  spots: { id: string; status: 'available' | 'occupied' }[],
): ParkingLot {
  return {
    id,
    name: id,
    tabLabel: null,
    mapSortOrder: 0,
    spots: spots.map((s, order) => ({
      id: s.id,
      label: s.id,
      status: s.status,
      position: { x: 0, y: 0 },
      size: { width: 1, height: 1 },
      rotation: 0,
      priority: 1,
      order,
    })),
  };
}

describe('parkingLotsSpotStateEqual', () => {
  it('returns true when only non-status fields differ', () => {
    const a = lot('main', [{ id: 's1', status: 'available' }]);
    const b = lot('main', [{ id: 's1', status: 'available' }]);
    b.spots[0].label = 'A1';
    assert.equal(parkingLotsSpotStateEqual([a], [b]), true);
  });

  it('returns false when spot status changes but counts match (reset case)', () => {
    const before = lot('main', [
      { id: 's1', status: 'occupied' },
      { id: 's2', status: 'occupied' },
    ]);
    const after = lot('main', [
      { id: 's1', status: 'available' },
      { id: 's2', status: 'available' },
    ]);
    assert.equal(parkingLotsSpotStateEqual([before], [after]), false);
  });

  it('returns false when lot count or spot count differs', () => {
    const one = lot('main', [{ id: 's1', status: 'available' }]);
    const two = lot('main', [
      { id: 's1', status: 'available' },
      { id: 's2', status: 'available' },
    ]);
    assert.equal(parkingLotsSpotStateEqual([one], [two]), false);
  });
});