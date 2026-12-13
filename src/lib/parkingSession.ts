import type { RealtimeChannel } from '@supabase/supabase-js';

/** Survives React StrictMode remounts; reset on logout. */
let bootstrapPromise: Promise<void> | null = null;
let realtimeChannel: RealtimeChannel | null = null;

export function getParkingBootstrapPromise(): Promise<void> | null {
  return bootstrapPromise;
}

export function setParkingBootstrapPromise(promise: Promise<void> | null): void {
  bootstrapPromise = promise;
}

export function getParkingRealtimeChannel(): RealtimeChannel | null {
  return realtimeChannel;
}

export function setParkingRealtimeChannel(channel: RealtimeChannel | null): void {
  realtimeChannel = channel;
}

export function resetParkingSession(): void {
  bootstrapPromise = null;
  if (realtimeChannel) {
    void realtimeChannel.unsubscribe();
    realtimeChannel = null;
  }
}