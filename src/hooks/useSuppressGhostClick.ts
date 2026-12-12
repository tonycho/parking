import { useCallback, useEffect, useRef } from 'react';

/**
 * After route/modal open, the same tap that opened the screen can land on a
 * control underneath (mobile ghost click). Ignore picker opens briefly.
 */
export function useSuppressGhostClick(delayMs = 700, resetKey?: string) {
  const readyAt = useRef(0);

  useEffect(() => {
    readyAt.current = Date.now() + delayMs;
  }, [delayMs, resetKey]);

  return useCallback(() => Date.now() < readyAt.current, []);
}