import { useCallback, useRef } from 'react';

const MIN_SWIPE_PX = 56;

export type HorizontalSwipeDirection = 'left' | 'right';

function swipeDirection(dx: number, dy: number): HorizontalSwipeDirection | null {
  if (Math.abs(dx) < MIN_SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.25) {
    return null;
  }
  return dx < 0 ? 'left' : 'right';
}

/** Pointer swipe left/right (e.g. switch segmented tabs). */
export function useHorizontalSwipe(
  onSwipe: (direction: HorizontalSwipeDirection) => void,
  enabled: boolean,
) {
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback(
    (event: React.PointerEvent) => {
      if (!enabled || event.button !== 0) {
        return;
      }
      startRef.current = { x: event.clientX, y: event.clientY };
    },
    [enabled],
  );

  const clearStart = useCallback(() => {
    startRef.current = null;
  }, []);

  const finishSwipe = useCallback(
    (clientX: number, clientY: number) => {
      const start = startRef.current;
      startRef.current = null;
      if (!enabled || !start) {
        return;
      }
      const direction = swipeDirection(clientX - start.x, clientY - start.y);
      if (direction) {
        onSwipe(direction);
      }
    },
    [enabled, onSwipe],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent) => {
      finishSwipe(event.clientX, event.clientY);
    },
    [finishSwipe],
  );

  const onPointerCancel = useCallback(() => {
    clearStart();
  }, [clearStart]);

  return {
    onPointerDown,
    onPointerUp,
    onPointerCancel,
  };
}

export function detectHorizontalSwipe(
  dx: number,
  dy: number,
): HorizontalSwipeDirection | null {
  return swipeDirection(dx, dy);
}