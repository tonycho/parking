import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router';
import { ParkingLot, ParkingSpot, Vehicle } from '../types';
import { supabase } from '../lib/supabase';
import { apiFetchJson } from '../lib/apiFetch';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import {
  getParkingBootstrapPromise,
  getParkingRealtimeChannel,
  resetParkingSession,
  setParkingBootstrapPromise,
  setParkingRealtimeChannel,
} from '../lib/parkingSession';
import { clearViolationsCache, prefetchViolations } from '../hooks/useViolations';
import { parseAppRole, type AppRole, isAppAdmin } from '../lib/appRole';
import { parkingLotsSpotStateEqual } from '../lib/parkingLotsState';

type ArrivalFlags = Pick<Vehicle, 'notifyOnArrival' | 'arrivalNote'>;

const initialParkingLot: ParkingLot = {
  id: 'main',
  name: 'Cumberland Parking',
  tabLabel: 'Bank',
  mapSortOrder: 0,
  spots: [],
};

function mapSpotRow(spot: Record<string, unknown>): ParkingSpot {
  return {
    id: spot.id as string,
    label: spot.label as string,
    status: spot.status as ParkingSpot['status'],
    position: { x: spot.position_x as number, y: spot.position_y as number },
    size: { width: spot.width as number, height: spot.height as number },
    rotation: spot.rotation as number,
    priority: (spot.priority as number) || 1,
    order: spot.order as number,
  };
}

function mapLotRow(
  lot: Record<string, unknown>,
  spots: ParkingSpot[],
): ParkingLot {
  return {
    id: lot.id as string,
    name: lot.name as string,
    tabLabel: (lot.tab_label as string | null) ?? null,
    mapSortOrder: (lot.map_sort_order as number) ?? 0,
    spots,
  };
}

function sortParkingLots(lots: ParkingLot[]): ParkingLot[] {
  return [...lots].sort(
    (a, b) =>
      (a.mapSortOrder ?? 0) - (b.mapSortOrder ?? 0) ||
      a.name.localeCompare(b.name),
  );
}

function mapVpsRowToVehicle(row: Record<string, unknown>): Vehicle {
  return {
    id: row.id as string,
    contact: row.contact as string,
    phoneNumber: (row.phone_number as string) ?? '',
    licensePlate: formatLicensePlate(row.license_plate as string),
    make: row.make as string,
    model: (row.model as string) || '',
    color: row.color as string,
    parkingSpotId: row.parking_spot_id as string,
    timeParked: row.time_parked as string,
  };
}

type ParkingContextValue = {
  parkingLots: ParkingLot[];
  /** Primary lot (first by map sort) — used on Vehicles/Violations until those pages are multi-lot. */
  parkingLot: ParkingLot;
  vehicles: Vehicle[];
  selectedSpot: ParkingSpot | null;
  setSelectedSpot: React.Dispatch<React.SetStateAction<ParkingSpot | null>>;
  updateVehicle: (vehicleData: Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>, spotId: string) => Promise<void>;
  removeVehicle: (spotId: string) => Promise<void>;
  getVehicleBySpotId: (spotId: string) => Vehicle | undefined;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  filteredResultsForLot: (lotId: string) => {
    spots: (ParkingSpot & { highlighted?: boolean })[];
    filteredVehicles: Vehicle[];
  };
  availableSpotsForLot: (lotId: string) => number;
  occupiedSpotsForLot: (lotId: string) => number;
  resetParking: (lotId?: string) => Promise<void>;
  knownVehicles: Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>[];
  isAuthenticated: boolean;
  isLoading: boolean;
  appRole: AppRole | null;
  isAdmin: boolean;
  isWelcomeTeam: boolean;
  onboardingComplete: boolean;
  completeOnboarding: () => Promise<void>;
  refreshAppRole: () => Promise<void>;
  handleLogout: () => Promise<void>;
  deleteVehicle: (licensePlate: string) => Promise<void>;
};

/**
 * The provider publishes three contexts so a component only re-renders for the slice it
 * reads: session/role (rarely changes), parking data (realtime reloads), and map UI state
 * (selection + search, changes on every keystroke). `useParking()` merges all three for
 * pages that need a mix; prefer the focused hooks.
 */
type SessionContextValue = Pick<
  ParkingContextValue,
  | 'isAuthenticated'
  | 'isLoading'
  | 'appRole'
  | 'isAdmin'
  | 'isWelcomeTeam'
  | 'onboardingComplete'
  | 'completeOnboarding'
  | 'refreshAppRole'
  | 'handleLogout'
>;
type ParkingDataContextValue = Pick<
  ParkingContextValue,
  | 'parkingLots'
  | 'parkingLot'
  | 'vehicles'
  | 'knownVehicles'
  | 'updateVehicle'
  | 'removeVehicle'
  | 'deleteVehicle'
  | 'resetParking'
  | 'getVehicleBySpotId'
  | 'availableSpotsForLot'
  | 'occupiedSpotsForLot'
>;
type ParkingUiContextValue = Pick<
  ParkingContextValue,
  'selectedSpot' | 'setSelectedSpot' | 'searchQuery' | 'setSearchQuery' | 'filteredResultsForLot'
>;

const SessionContext = createContext<SessionContextValue | null>(null);
const ParkingDataContext = createContext<ParkingDataContextValue | null>(null);
const ParkingUiContext = createContext<ParkingUiContextValue | null>(null);

const REALTIME_RELOAD_MS = 250;
const REALTIME_GRACE_MS = 4_000;

/**
 * Keep the previous array reference when a reload returns identical data, so consumers
 * don't re-render. Compares every field (not just plates): a vehicle that moved spots or
 * changed contact info must still update.
 */
function keepIfEqual<T>(prev: T[], next: T[]): T[] {
  if (prev === next) return prev;
  if (prev.length !== next.length) return next;
  return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
}

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([initialParkingLot]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [knownVehicles, setKnownVehicles] = useState<
    Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>[]
  >([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [appRole, setAppRole] = useState<AppRole | null>(null);
  const [isWelcomeTeam, setIsWelcomeTeam] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(true);
  const [roleResolved, setRoleResolved] = useState(false);
  /** First parking data load for this session finished (success or failure). */
  const [parkingReady, setParkingReady] = useState(false);
  /** User id of the session we've already bootstrapped; dedupes repeated SIGNED_IN events. */
  const sessionUserIdRef = useRef<string | null>(null);
  const navigate = useNavigate();

  const loadAppRole = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('app_role, is_welcome_team, onboarding_completed_at')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw error;
      setAppRole(parseAppRole(data?.app_role));
      setIsWelcomeTeam(Boolean(data?.is_welcome_team));
      setOnboardingComplete(data?.onboarding_completed_at != null);
    } catch (error) {
      console.error('Error loading app role:', error);
      setAppRole('user');
      setIsWelcomeTeam(false);
      setOnboardingComplete(false);
    } finally {
      setRoleResolved(true);
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      setOnboardingComplete(true);
      return;
    }
    const completedAt = new Date().toISOString();
    const { error } = await supabase
      .from('users')
      .update({ onboarding_completed_at: completedAt })
      .eq('id', user.id);
    if (error) {
      console.error('Error completing onboarding:', error);
    }
    setOnboardingComplete(true);
  }, []);

  const refreshAppRole = useCallback(async () => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      setAppRole(null);
      setRoleResolved(true);
      return;
    }
    // Reload in the background. Flipping roleResolved here would swap the whole app for
    // the full-screen loader and remount the current page.
    await loadAppRole(user.id);
  }, [loadAppRole]);

  const loadParkingDataRef = useRef<() => Promise<void>>(async () => {});
  const loadParkingDataInFlightRef = useRef<Promise<void> | null>(null);
  const realtimeReloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const realtimeSubscribedAtRef = useRef<number | null>(null);

  const scheduleRealtimeReload = useCallback(() => {
    const subscribedAt = realtimeSubscribedAtRef.current;
    if (subscribedAt != null && Date.now() - subscribedAt < REALTIME_GRACE_MS) {
      return;
    }
    if (realtimeReloadTimerRef.current != null) {
      clearTimeout(realtimeReloadTimerRef.current);
    }
    realtimeReloadTimerRef.current = setTimeout(() => {
      realtimeReloadTimerRef.current = null;
      void loadParkingDataRef.current();
    }, REALTIME_RELOAD_MS);
  }, []);

  const loadParkingData = useCallback(async () => {
    if (loadParkingDataInFlightRef.current) {
      return loadParkingDataInFlightRef.current;
    }

    const run = (async () => {
    try {
      const lotsRes = await supabase
        .from('parking_lots')
        .select('*')
        .order('map_sort_order', { ascending: true })
        .order('name', { ascending: true });
      const parkingLotError = lotsRes.error;
      let lotRows = lotsRes.data;

      if (parkingLotError) throw parkingLotError;

      if (!lotRows?.length) {
        const { data: newParkingLot, error: createError } = await supabase
          .from('parking_lots')
          .insert({
            name: initialParkingLot.name,
            map_sort_order: 0,
            tab_label: initialParkingLot.tabLabel,
          })
          .select()
          .single();

        if (createError) throw createError;
        lotRows = [newParkingLot];
      }

      const lotIds = lotRows.map((l: { id: string }) => l.id);

      const { data: allSpots, error: spotsError } = await supabase
        .from('parking_spots')
        .select('*')
        .in('parking_lot_id', lotIds)
        .order('order');

      if (spotsError) throw spotsError;

      const spotsByLot = new Map<string, ParkingSpot[]>();
      for (const lotId of lotIds) {
        spotsByLot.set(lotId, []);
      }
      for (const spot of allSpots || []) {
        const lotId = spot.parking_lot_id as string;
        const list = spotsByLot.get(lotId);
        if (list) {
          list.push(mapSpotRow(spot as Record<string, unknown>));
        }
      }

      const mappedLots = sortParkingLots(
        lotRows.map((lot: Record<string, unknown>) =>
          mapLotRow(lot, spotsByLot.get(lot.id as string) ?? []),
        ),
      );

      setParkingLots((prev) =>
        parkingLotsSpotStateEqual(prev, mappedLots) ? prev : mappedLots,
      );

      const spotIds = (allSpots || []).map((s: { id: string }) => s.id);

      const parkedQuery =
        spotIds.length === 0
          ? Promise.resolve({ data: [] as Record<string, unknown>[], error: null })
          : supabase.from('vehicle_parking_spot').select('*').in('parking_spot_id', spotIds);

      const [{ data: parkedVehicles, error: parkedVehiclesError }, { data: knownVehiclesData, error: knownVehiclesError }] =
        await Promise.all([parkedQuery, supabase.from('vehicles').select('*')]);

      if (parkedVehiclesError) throw parkedVehiclesError;
      if (knownVehiclesError) throw knownVehiclesError;

      const arrivalFlagsByPlate = new Map<string, ArrivalFlags>(
        (knownVehiclesData || []).map((vehicle: Record<string, unknown>) => {
          const plate = formatLicensePlate(vehicle.license_plate as string);
          return [
            plate,
            {
              notifyOnArrival: Boolean(vehicle.notify_on_arrival),
              arrivalNote: (vehicle.arrival_note as string) || '',
            },
          ];
        })
      );

      const mappedVehicles = (parkedVehicles || []).map(
        (vehicle: Record<string, unknown>) => {
          const plate = formatLicensePlate(vehicle.license_plate as string);
          return {
            id: vehicle.id as string,
            contact: vehicle.contact as string,
            phoneNumber: vehicle.phone_number as string,
            licensePlate: plate,
            make: vehicle.make as string,
            model: (vehicle.model as string) || '',
            color: vehicle.color as string,
            parkingSpotId: vehicle.parking_spot_id as string,
            timeParked: vehicle.time_parked as string,
            ...arrivalFlagsByPlate.get(plate),
          };
        }
      );

      setVehicles((prev) =>
        keepIfEqual(prev, mappedVehicles),
      );

      const knownVehiclesMap = new Map<
        string,
        Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>
      >();

      mappedVehicles.forEach((vehicle) => {
        knownVehiclesMap.set(vehicle.licensePlate, {
          contact: vehicle.contact,
          phoneNumber: vehicle.phoneNumber,
          licensePlate: vehicle.licensePlate,
          make: vehicle.make,
          model: vehicle.model || '',
          color: vehicle.color,
          notifyOnArrival: vehicle.notifyOnArrival,
          arrivalNote: vehicle.arrivalNote,
        });
      });

      (knownVehiclesData || []).forEach((vehicle: Record<string, unknown>) => {
        const plate = formatLicensePlate(vehicle.license_plate as string);
        if (!knownVehiclesMap.has(plate)) {
          knownVehiclesMap.set(plate, {
            contact: vehicle.contact as string,
            phoneNumber: vehicle.phone_number as string,
            licensePlate: plate,
            make: vehicle.make as string,
            model: (vehicle.model as string) || '',
            color: vehicle.color as string,
            ...arrivalFlagsByPlate.get(plate),
          });
        }
      });

      const nextKnown = Array.from(knownVehiclesMap.values());
      setKnownVehicles((prev) =>
        keepIfEqual(prev, nextKnown),
      );
    } catch (error) {
      console.error('Error loading parking data:', error);
      throw error;
    }
    })();

    loadParkingDataInFlightRef.current = run;
    try {
      await run;
    } finally {
      if (loadParkingDataInFlightRef.current === run) {
        loadParkingDataInFlightRef.current = null;
      }
    }
  }, []);

  loadParkingDataRef.current = loadParkingData;

  useEffect(() => {
    const applySession = (
      session: { user: { id: string } } | null,
      redirectIfMissing: boolean,
    ) => {
      if (session) {
        const uid = session.user.id;
        if (sessionUserIdRef.current === uid) {
          // Same user (getSession + INITIAL_SESSION/SIGNED_IN, or Supabase re-emitting
          // SIGNED_IN when the tab regains focus). Nothing to reload.
          setIsAuthenticated(true);
          setIsLoading(false);
          return;
        }
        sessionUserIdRef.current = uid;
        setIsAuthenticated(true);
        setRoleResolved(false);
        void loadAppRole(uid);
        setIsLoading(false);
        return;
      }
      if (sessionUserIdRef.current != null) {
        // Session ended without handleLogout (e.g. expired): drop the old user's bootstrap
        // so the next sign-in loads fresh data.
        resetParkingSession();
        clearViolationsCache();
      }
      sessionUserIdRef.current = null;
      setIsAuthenticated(false);
      setParkingReady(false);
      setAppRole(null);
      setRoleResolved(true);
      setIsLoading(false);
      if (redirectIfMissing) {
        navigate('/login');
      }
    };

    const checkAuth = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        applySession(session as { user: { id: string } } | null, !session);
      } catch (error) {
        console.error('Error checking auth:', error);
        applySession(null, true);
      }
    };

    void checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
        applySession(session, false);
      } else if (event === 'SIGNED_OUT') {
        applySession(null, true);
      } else if (event === 'TOKEN_REFRESHED' && session) {
        setIsAuthenticated(true);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadAppRole, navigate]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let existingBootstrap = getParkingBootstrapPromise();
    if (!existingBootstrap) {
      existingBootstrap = loadParkingData().catch((err) => {
        setParkingBootstrapPromise(null);
        throw err;
      });
      setParkingBootstrapPromise(existingBootstrap);
    }
    let cancelled = false;
    existingBootstrap
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setParkingReady(true);
      });

    let channel = getParkingRealtimeChannel();
    if (!channel) {
      channel = supabase
        .channel('db-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'parking_spots' },
          () => {
            scheduleRealtimeReload();
          },
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'vehicle_parking_spot' },
          () => {
            scheduleRealtimeReload();
          },
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'vehicles' },
          () => {
            scheduleRealtimeReload();
          },
        )
        .subscribe((status, error) => {
          if (error) {
            console.error('Subscription error:', error);
            return;
          }
          if (status === 'SUBSCRIBED') {
            realtimeSubscribedAtRef.current = Date.now();
          }
        });
      setParkingRealtimeChannel(channel);
    }

    return () => {
      cancelled = true;
      if (realtimeReloadTimerRef.current != null) {
        clearTimeout(realtimeReloadTimerRef.current);
        realtimeReloadTimerRef.current = null;
      }
    };
  }, [isAuthenticated, loadParkingData, scheduleRealtimeReload]);

  // Once the first data load is in, warm the primary lot's violations in the background
  // (vehicle form, Vehicles and Violations all read them).
  const primaryLotId = parkingLots[0]?.id;
  useEffect(() => {
    if (!isAuthenticated || !parkingReady) return;
    const id = setTimeout(() => prefetchViolations(primaryLotId), 0);
    return () => clearTimeout(id);
  }, [isAuthenticated, parkingReady, primaryLotId]);

  /** Latest state for stable callbacks (keeps the context value from changing every render). */
  const latestRef = useRef({ vehicles, knownVehicles, parkingLots, appRole });
  latestRef.current = { vehicles, knownVehicles, parkingLots, appRole };

  const updateVehicle = useCallback(async (
    vehicleData: Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>,
    spotId: string
  ) => {
    const { vehicles, knownVehicles, parkingLots } = latestRef.current;
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        setIsAuthenticated(false);
        navigate('/login');
        return;
      }

      const now = new Date().toISOString();
      const normalizedPlate = formatLicensePlate(vehicleData.licensePlate);

      const dbVehicleData = {
        contact: vehicleData.contact,
        phone_number: vehicleData.phoneNumber.replace(/\D/g, ''),
        license_plate: normalizedPlate,
        make: vehicleData.make,
        model: vehicleData.model || '',
        color: vehicleData.color,
      };

      const knownFlags = knownVehicles.find(
        (v) => v.licensePlate.toLowerCase() === normalizedPlate.toLowerCase()
      );
      const arrivalFlags: ArrivalFlags = {
        notifyOnArrival: vehicleData.notifyOnArrival ?? knownFlags?.notifyOnArrival ?? false,
        arrivalNote: vehicleData.arrivalNote ?? knownFlags?.arrivalNote ?? '',
      };

      // Arrival flags live only on `vehicles`; `vehicle_parking_spot` has no such columns.
      const vehiclesRow = {
        ...dbVehicleData,
        ...(vehicleData.notifyOnArrival !== undefined && {
          notify_on_arrival: vehicleData.notifyOnArrival,
          arrival_note: vehicleData.arrivalNote?.trim() || null,
        }),
      };

      const { error: vehiclesError } = await supabase.from('vehicles').upsert([vehiclesRow], {
        onConflict: 'license_plate',
      });

      if (vehiclesError) throw vehiclesError;

      if (spotId) {
        const spot = parkingLots
          .flatMap((lot) => lot.spots)
          .find((s) => s.id === spotId);
        if (!spot) return;

        const currentVehicle = vehicles.find(
          (v) => v.licensePlate.toLowerCase() === normalizedPlate.toLowerCase()
        );
        if (currentVehicle) {
          const { error: oldSpotError } = await supabase
            .from('parking_spots')
            .update({ status: 'available' })
            .eq('id', currentVehicle.parkingSpotId);

          if (oldSpotError) throw oldSpotError;

          const { error: removeError } = await supabase
            .from('vehicle_parking_spot')
            .delete()
            .eq('parking_spot_id', currentVehicle.parkingSpotId);

          if (removeError) throw removeError;
        }

        const insertPayload = {
          ...dbVehicleData,
          parking_spot_id: spotId,
          time_parked: now,
        };

        let insertedRow: Record<string, unknown>;

        if (currentVehicle) {
          const { error: spotError } = await supabase
            .from('parking_spots')
            .update({ status: 'occupied' })
            .eq('id', spotId);

          if (spotError) throw spotError;

          const { data: inserted, error: vehicleError } = await supabase
            .from('vehicle_parking_spot')
            .insert(insertPayload)
            .select('*')
            .single();

          if (vehicleError) throw vehicleError;
          if (!inserted) throw new Error('No row returned after parking vehicle');
          insertedRow = inserted as Record<string, unknown>;
        } else {
          const [spotRes, insertRes] = await Promise.all([
            supabase.from('parking_spots').update({ status: 'occupied' }).eq('id', spotId),
            supabase.from('vehicle_parking_spot').insert(insertPayload).select('*').single(),
          ]);

          if (spotRes.error) throw spotRes.error;
          if (insertRes.error) throw insertRes.error;
          if (!insertRes.data) throw new Error('No row returned after parking vehicle');
          insertedRow = insertRes.data as Record<string, unknown>;
        }

        const mapped = { ...mapVpsRowToVehicle(insertedRow), ...arrivalFlags };

        if (arrivalFlags.notifyOnArrival) {
          apiFetchJson('/api/arrival-alerts/notify', {
            method: 'POST',
            body: { licensePlate: normalizedPlate },
          }).catch((err) => console.error('Error sending arrival alert:', err));
        }

        setParkingLots((prev) =>
          prev.map((lot) => ({
            ...lot,
            spots: lot.spots.map((s) => {
              if (s.id === spotId) return { ...s, status: 'occupied' as const };
              if (currentVehicle && s.id === currentVehicle.parkingSpotId) {
                return { ...s, status: 'available' as const };
              }
              return s;
            }),
          })),
        );

        setVehicles((prev) => {
          const without = currentVehicle
            ? prev.filter(
                (v) => v.licensePlate.toLowerCase() !== normalizedPlate.toLowerCase()
              )
            : prev;
          return [...without, mapped];
        });

        setKnownVehicles((prev) => {
          const m = new Map(prev.map((v) => [v.licensePlate, v]));
          m.set(normalizedPlate, {
            contact: vehicleData.contact,
            phoneNumber: vehicleData.phoneNumber,
            licensePlate: normalizedPlate,
            make: vehicleData.make,
            model: vehicleData.model || '',
            color: vehicleData.color,
            ...arrivalFlags,
          });
          return Array.from(m.values());
        });

        void loadParkingData();
        return;
      }

      await loadParkingData();
    } catch (error) {
      console.error('Error updating vehicle:', error);
      throw error;
    }
  }, [loadParkingData, navigate]);

  const deleteVehicle = useCallback(async (licensePlate: string) => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        setIsAuthenticated(false);
        navigate('/login');
        return;
      }

      const { error: deleteError } = await supabase
        .from('vehicles')
        .delete()
        .eq('license_plate', formatLicensePlate(licensePlate));

      if (deleteError) throw deleteError;

      await loadParkingData();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      throw error;
    }
  }, [loadParkingData, navigate]);

  const removeVehicle = useCallback(async (spotId: string) => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        setIsAuthenticated(false);
        navigate('/login');
        return;
      }

      const { error: spotError } = await supabase
        .from('parking_spots')
        .update({ status: 'available' })
        .eq('id', spotId);

      if (spotError) throw spotError;

      const { error: vehicleError } = await supabase
        .from('vehicle_parking_spot')
        .delete()
        .eq('parking_spot_id', spotId);

      if (vehicleError) throw vehicleError;

      await loadParkingData();
    } catch (error) {
      console.error('Error removing vehicle from spot:', error);
      throw error;
    }
  }, [loadParkingData, navigate]);

  const resetParking = useCallback(async (lotId?: string) => {
    const { appRole, parkingLots } = latestRef.current;
    try {
      if (!isAppAdmin(appRole)) {
        throw new Error('Only admins can reset parking lots');
      }

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        setIsAuthenticated(false);
        navigate('/login');
        return;
      }

      const targetLotId = lotId ?? parkingLots[0]?.id;
      if (!targetLotId) return;

      const { data: spots, error: spotsError } = await supabase
        .from('parking_spots')
        .select('id')
        .eq('parking_lot_id', targetLotId);

      if (spotsError) throw spotsError;

      const spotIds = spots.map((s) => s.id);

      const { error: spotError } = await supabase
        .from('parking_spots')
        .update({ status: 'available' })
        .eq('parking_lot_id', targetLotId);

      if (spotError) throw spotError;

      const { error: vehicleError } = await supabase
        .from('vehicle_parking_spot')
        .delete()
        .in('parking_spot_id', spotIds);

      if (vehicleError) throw vehicleError;

      await loadParkingData();
      setSelectedSpot(null);
      setSearchQuery('');
    } catch (error) {
      console.error('Error resetting parking:', error);
      throw error;
    }
  }, [loadParkingData, navigate]);

  const getVehicleBySpotId = useCallback(
    (spotId: string): Vehicle | undefined => vehicles.find((v) => v.parkingSpotId === spotId),
    [vehicles],
  );

  const lotById = useCallback(
    (lotId: string) => parkingLots.find((lot) => lot.id === lotId),
    [parkingLots],
  );

  const vehiclesForLot = useCallback(
    (lotId: string) => {
      const lot = lotById(lotId);
      if (!lot) return [];
      const spotIds = new Set(lot.spots.map((s) => s.id));
      return vehicles.filter((v) => spotIds.has(v.parkingSpotId));
    },
    [lotById, vehicles],
  );

  const filteredResultsForLot = useCallback(
    (lotId: string) => {
      const lot = lotById(lotId);
      if (!lot) return { spots: [] as ParkingSpot[], filteredVehicles: [] as Vehicle[] };

      const lotVehicles = vehiclesForLot(lotId);
      if (!searchQuery.trim()) {
        return { spots: lot.spots, filteredVehicles: lotVehicles };
      }

      const query = searchQuery.toLowerCase();
      const filteredVehicles = lotVehicles.filter(
        (vehicle) =>
          vehicle.contact.toLowerCase().includes(query) ||
          vehicle.licensePlate.toLowerCase().includes(query) ||
          vehicle.make.toLowerCase().includes(query) ||
          (vehicle.model && vehicle.model.toLowerCase().includes(query)) ||
          vehicle.color.toLowerCase().includes(query) ||
          vehicle.phoneNumber.includes(query),
      );

      const spotIds = filteredVehicles.map((v) => v.parkingSpotId);
      const spots = lot.spots.map((spot) => ({
        ...spot,
        highlighted: spotIds.includes(spot.id),
      }));

      return { spots, filteredVehicles };
    },
    [lotById, searchQuery, vehiclesForLot],
  );

  const availableSpotsForLot = useCallback(
    (lotId: string) => lotById(lotId)?.spots.filter((s) => s.status === 'available').length ?? 0,
    [lotById],
  );

  const occupiedSpotsForLot = useCallback(
    (lotId: string) => lotById(lotId)?.spots.filter((s) => s.status === 'occupied').length ?? 0,
    [lotById],
  );

  const handleLogout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      resetParkingSession();
      clearViolationsCache();
      setIsAuthenticated(false);
      setVehicles([]);
      setParkingLots([initialParkingLot]);
      setSelectedSpot(null);
      setSearchQuery('');
      setKnownVehicles([]);
      setAppRole(null);
      setIsWelcomeTeam(false);
      setOnboardingComplete(true);
      setRoleResolved(true);
      setParkingReady(false);
      sessionUserIdRef.current = null;
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
      resetParkingSession();
      setIsAuthenticated(false);
      setAppRole(null);
      setIsWelcomeTeam(false);
      setOnboardingComplete(true);
      setRoleResolved(true);
      setParkingReady(false);
      sessionUserIdRef.current = null;
      navigate('/login');
    }
  }, [navigate]);

  const parkingLot = parkingLots[0] ?? initialParkingLot;
  // Hold the first paint until role AND parking data are in, so pages never render with
  // the placeholder lot and then pop in real data. Background reloads never re-enter this.
  const isAdmin = isAppAdmin(appRole);
  const loading = isLoading || (isAuthenticated && (!roleResolved || !parkingReady));

  const sessionValue = useMemo<SessionContextValue>(
    () => ({
      isAuthenticated,
      isLoading: loading,
      appRole,
      isAdmin,
      isWelcomeTeam,
      onboardingComplete,
      completeOnboarding,
      refreshAppRole,
      handleLogout,
    }),
    [
      isAuthenticated,
      loading,
      appRole,
      isAdmin,
      isWelcomeTeam,
      onboardingComplete,
      completeOnboarding,
      refreshAppRole,
      handleLogout,
    ],
  );

  const dataValue = useMemo<ParkingDataContextValue>(
    () => ({
      parkingLots,
      parkingLot,
      vehicles,
      knownVehicles,
      updateVehicle,
      removeVehicle,
      deleteVehicle,
      resetParking,
      getVehicleBySpotId,
      availableSpotsForLot,
      occupiedSpotsForLot,
    }),
    [
      parkingLots,
      parkingLot,
      vehicles,
      knownVehicles,
      updateVehicle,
      removeVehicle,
      deleteVehicle,
      resetParking,
      getVehicleBySpotId,
      availableSpotsForLot,
      occupiedSpotsForLot,
    ],
  );

  const uiValue = useMemo<ParkingUiContextValue>(
    () => ({ selectedSpot, setSelectedSpot, searchQuery, setSearchQuery, filteredResultsForLot }),
    [selectedSpot, searchQuery, filteredResultsForLot],
  );

  return (
    <SessionContext.Provider value={sessionValue}>
      <ParkingDataContext.Provider value={dataValue}>
        <ParkingUiContext.Provider value={uiValue}>{children}</ParkingUiContext.Provider>
      </ParkingDataContext.Provider>
    </SessionContext.Provider>
  );
}

function required<T>(value: T | null, hook: string): T {
  if (!value) throw new Error(`${hook} must be used within a ParkingProvider`);
  return value;
}

/** Auth + role + onboarding. Doesn't re-render on parking data or search changes. */
export function useSession(): SessionContextValue {
  return required(useContext(SessionContext), 'useSession');
}

/** Lots, vehicles and the actions that change them. */
export function useParkingData(): ParkingDataContextValue {
  return required(useContext(ParkingDataContext), 'useParkingData');
}

/** Map selection + search (changes per keystroke). */
export function useParkingUi(): ParkingUiContextValue {
  return required(useContext(ParkingUiContext), 'useParkingUi');
}

/** Everything; re-renders on any change. Prefer the focused hooks above. */
export function useParking(): ParkingContextValue {
  const session = useSession();
  const data = useParkingData();
  const ui = useParkingUi();
  return useMemo(() => ({ ...session, ...data, ...ui }), [session, data, ui]);
}
