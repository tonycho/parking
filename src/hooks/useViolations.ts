import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Violation } from '../types';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import { isUuid } from '../lib/isUuid';

interface ViolationInsert {
  licensePlate: string;
  make?: string;
  model?: string;
  color?: string;
  contact?: string;
  phoneNumber?: string;
  violationTime?: string;
  notes?: string;
  parkingLotId: string;
}

/** Shared across tab pages — avoids refetch flash on Map ↔ Vehicles ↔ Violations. */
const violationsByLot = new Map<string, Violation[]>();

const inFlightByLot = new Map<string, Promise<Violation[]>>();

export function clearViolationsCache(): void {
  violationsByLot.clear();
  inFlightByLot.clear();
}

/** `violations` table row (the Supabase client is untyped). */
type ViolationRow = {
  id: string;
  license_plate: string;
  make?: string;
  model?: string;
  color?: string;
  contact?: string;
  phone_number?: string;
  violation_time: string;
  notes?: string;
  parking_lot_id: string;
  recorded_by: string;
  created_at: string;
};

function mapViolationRow(v: ViolationRow): Violation {
  return {
    id: v.id,
    licensePlate: formatLicensePlate(v.license_plate),
    make: v.make,
    model: v.model,
    color: v.color,
    contact: v.contact,
    phoneNumber: v.phone_number,
    violationTime: v.violation_time,
    notes: v.notes,
    parkingLotId: v.parking_lot_id,
    recordedBy: v.recorded_by,
    createdAt: v.created_at,
  };
}

/** Fetch a lot's violations once; concurrent callers share the same request. */
function fetchViolationsForLot(lotId: string): Promise<Violation[]> {
  const pending = inFlightByLot.get(lotId);
  if (pending) return pending;
  const request = (async () => {
    const { data, error } = await supabase
      .from('violations')
      .select('*')
      .eq('parking_lot_id', lotId)
      .order('violation_time', { ascending: false });
    if (error) throw error;
    const rows = ((data || []) as ViolationRow[]).map(mapViolationRow);
    violationsByLot.set(lotId, rows);
    return rows;
  })().finally(() => {
    inFlightByLot.delete(lotId);
  });
  inFlightByLot.set(lotId, request);
  return request;
}

/** Warm the cache in the background so the first vehicle form / tab opens instantly. */
export function prefetchViolations(lotId: string | null | undefined): void {
  if (!lotId || !isUuid(lotId) || violationsByLot.has(lotId)) return;
  fetchViolationsForLot(lotId).catch(() => {});
}

export function useViolations(parkingLotId: string | null) {
  const cached =
    parkingLotId && isUuid(parkingLotId) ? violationsByLot.get(parkingLotId) : undefined;

  const [violations, setViolations] = useState<Violation[]>(cached ?? []);
  const [loading, setLoading] = useState(() => Boolean(parkingLotId && isUuid(parkingLotId) && !cached));
  const [error, setError] = useState<string | null>(null);
  const fetchGenerationRef = useRef(0);

  useEffect(() => {
    if (!parkingLotId || !isUuid(parkingLotId)) {
      setViolations([]);
      setLoading(false);
      return;
    }

    const hit = violationsByLot.get(parkingLotId);
    if (hit) {
      setViolations(hit);
      setLoading(false);
      return;
    }

    const generation = ++fetchGenerationRef.current;

    const fetchViolations = async () => {
      try {
        setLoading(true);
        const formattedViolations = await fetchViolationsForLot(parkingLotId);

        if (generation !== fetchGenerationRef.current) return;

        setViolations(formattedViolations);
        setError(null);
      } catch (err) {
        if (generation !== fetchGenerationRef.current) return;
        console.error('Error fetching violations:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch violations');
      } finally {
        if (generation === fetchGenerationRef.current) {
          setLoading(false);
        }
      }
    };

    void fetchViolations();
  }, [parkingLotId]);

  const refetchForLot = async (lotId: string) => {
    violationsByLot.delete(lotId);
    const formattedViolations = await fetchViolationsForLot(lotId);
    setViolations(formattedViolations);
    setError(null);
  };

  const recordViolation = async (violationData: ViolationInsert): Promise<Violation | null> => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error: insertError } = await supabase
        .from('violations')
        .insert({
          license_plate: formatLicensePlate(violationData.licensePlate),
          make: violationData.make,
          model: violationData.model,
          color: violationData.color,
          contact: violationData.contact,
          phone_number: violationData.phoneNumber,
          violation_time: violationData.violationTime || new Date().toISOString(),
          notes: violationData.notes,
          parking_lot_id: violationData.parkingLotId,
          recorded_by: user.id,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const newViolation: Violation = {
        id: data.id,
        licensePlate: formatLicensePlate(data.license_plate),
        make: data.make,
        model: data.model,
        color: data.color,
        contact: data.contact,
        phoneNumber: data.phone_number,
        violationTime: data.violation_time,
        notes: data.notes,
        parkingLotId: data.parking_lot_id,
        recordedBy: data.recorded_by,
        createdAt: data.created_at,
      };

      setViolations((prev) => {
        const next = [newViolation, ...prev];
        if (parkingLotId && isUuid(parkingLotId)) {
          violationsByLot.set(parkingLotId, next);
        }
        return next;
      });
      return newViolation;
    } catch (err) {
      console.error('Error recording violation:', err);
      setError(err instanceof Error ? err.message : 'Failed to record violation');
      return null;
    }
  };

  const getViolationsByLicensePlate = async (licensePlate: string): Promise<Violation[]> => {
    if (!parkingLotId) return [];

    try {
      const { data, error: fetchError } = await supabase
        .from('violations')
        .select('*')
        .eq('parking_lot_id', parkingLotId)
        .ilike('license_plate', licensePlate)
        .order('violation_time', { ascending: false });

      if (fetchError) throw fetchError;

      return (data || []).map((v) => ({
        id: v.id,
        licensePlate: formatLicensePlate(v.license_plate),
        make: v.make,
        model: v.model,
        color: v.color,
        contact: v.contact,
        phoneNumber: v.phone_number,
        violationTime: v.violation_time,
        notes: v.notes,
        parkingLotId: v.parking_lot_id,
        recordedBy: v.recorded_by,
        createdAt: v.created_at,
      }));
    } catch (err) {
      console.error('Error fetching violations by license plate:', err);
      return [];
    }
  };

  const getViolationCount = async (licensePlate: string): Promise<number> => {
    if (!parkingLotId) return 0;

    try {
      const { count, error: countError } = await supabase
        .from('violations')
        .select('*', { count: 'exact', head: true })
        .eq('parking_lot_id', parkingLotId)
        .ilike('license_plate', licensePlate);

      if (countError) throw countError;
      return count || 0;
    } catch (err) {
      console.error('Error getting violation count:', err);
      return 0;
    }
  };

  const deleteViolation = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase.from('violations').delete().eq('id', id);

      if (deleteError) throw deleteError;

      setViolations((prev) => {
        const next = prev.filter((v) => v.id !== id);
        if (parkingLotId && isUuid(parkingLotId)) {
          violationsByLot.set(parkingLotId, next);
        }
        return next;
      });
      return true;
    } catch (err) {
      console.error('Error deleting violation:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete violation');
      return false;
    }
  };

  const refreshViolations = async () => {
    if (!parkingLotId || !isUuid(parkingLotId)) return;
    try {
      setLoading(true);
      await refetchForLot(parkingLotId);
    } catch (err) {
      console.error('Error fetching violations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch violations');
    } finally {
      setLoading(false);
    }
  };

  return {
    violations,
    loading,
    error,
    recordViolation,
    getViolationsByLicensePlate,
    getViolationCount,
    deleteViolation,
    refreshViolations,
  };
}