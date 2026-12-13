import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * After route/modal open, the same tap that opened the screen can land on a
 * control underneath (mobile ghost click). Ignore picker opens briefly.
 */
export function useSuppressGhostClick(delayMs = 700, resetKey?: string) {
  const readyAt = useRef(0);
  const [interactionBlocked, setInteractionBlocked] = useState(true);

  useEffect(() => {
    readyAt.current = Date.now() + delayMs;
    setInteractionBlocked(true);
    const timer = window.setTimeout(() => setInteractionBlocked(false), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, resetKey]);

  const isGhostClick = useCallback(() => Date.now() < readyAt.current, []);

  return { isGhostClick, interactionBlocked };
}