import { useCallback, useRef, useState } from 'react';

import {
  detectHorizontalSwipe,
  type HorizontalSwipeDirection,
} from './useHorizontalSwipe';

const MIN_SCALE = 1;
const MAX_SCALE = 2.75;

type Transform = { scale: number; x: number; y: number };

export function useMapPanZoom(
  enabled: boolean,
  onHorizontalSwipe?: (direction: HorizontalSwipeDirection) => void,
) {
  const [transform, setTransform] = useState<Transform>({ scale: 1, x: 0, y: 0 });
  const transformRef = useRef(transform);
  transformRef.current = transform;
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null);
  const usedMultiTouchRef = useRef(false);
  const panOrigin = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const pinchOrigin = useRef<{
    distance: number;
    scale: number;
    midX: number;
    midY: number;
    tx: number;
    ty: number;
  } | null>(null);
  const dragMovedRef = useRef(false);

  const reset = useCallback(() => {
    setTransform({ scale: 1, x: 0, y: 0 });
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setTransform((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale + delta));
      return { ...prev, scale: nextScale };
    });
  }, []);

  const onPointerDown = useCallback(
    (event: React.PointerEvent) => {
      if (!enabled) return;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      dragMovedRef.current = false;

      if (pointers.current.size === 2) {
        const pts = [...pointers.current.values()];
        const dx = pts[1].x - pts[0].x;
        const dy = pts[1].y - pts[0].y;
        const distance = Math.hypot(dx, dy);
        pinchOrigin.current = {
          distance,
          scale: transform.scale,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
          tx: transform.x,
          ty: transform.y,
        };
        panOrigin.current = null;
      } else if (pointers.current.size === 1) {
        gestureStartRef.current = { x: event.clientX, y: event.clientY };
        panOrigin.current = {
          x: event.clientX,
          y: event.clientY,
          tx: transform.x,
          ty: transform.y,
        };
        pinchOrigin.current = null;
      }
      if (pointers.current.size >= 2) {
        usedMultiTouchRef.current = true;
      }
    },
    [enabled, transform.scale, transform.x, transform.y],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent) => {
      if (!enabled || !pointers.current.has(event.pointerId)) return;
      const prev = pointers.current.get(event.pointerId)!;
      if (Math.hypot(event.clientX - prev.x, event.clientY - prev.y) > 6) {
        dragMovedRef.current = true;
      }
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.current.size >= 2 && pinchOrigin.current) {
        const pts = [...pointers.current.values()];
        const dx = pts[1].x - pts[0].x;
        const dy = pts[1].y - pts[0].y;
        const distance = Math.hypot(dx, dy);
        const origin = pinchOrigin.current;
        const nextScale = Math.min(
          MAX_SCALE,
          Math.max(MIN_SCALE, (origin.scale * distance) / origin.distance),
        );
        setTransform((prev) => ({ ...prev, scale: nextScale, x: origin.tx, y: origin.ty }));
        return;
      }

      if (pointers.current.size === 1 && panOrigin.current && transform.scale > 1) {
        const origin = panOrigin.current;
        const dx = event.clientX - origin.x;
        const dy = event.clientY - origin.y;
        setTransform((prev) => ({
          ...prev,
          x: origin.tx + dx,
          y: origin.ty + dy,
        }));
      }
    },
    [enabled, transform.scale],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent) => {
      pointers.current.delete(event.pointerId);
      if (pointers.current.size < 2) {
        pinchOrigin.current = null;
      }
      if (pointers.current.size === 0) {
        const start = gestureStartRef.current;
        gestureStartRef.current = null;
        const multiTouch = usedMultiTouchRef.current;
        usedMultiTouchRef.current = false;
        panOrigin.current = null;

        if (
          enabled &&
          onHorizontalSwipe &&
          start &&
          !multiTouch &&
          transformRef.current.scale <= 1.01
        ) {
          const direction = detectHorizontalSwipe(
            event.clientX - start.x,
            event.clientY - start.y,
          );
          if (direction) {
            onHorizontalSwipe(direction);
          }
        }
      }
      try {
        (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
    },
    [enabled, onHorizontalSwipe],
  );

  const consumeDragFlag = useCallback(() => {
    const moved = dragMovedRef.current;
    dragMovedRef.current = false;
    return moved;
  }, []);

  return {
    transform,
    reset,
    zoomIn: () => zoomBy(0.35),
    zoomOut: () => zoomBy(-0.35),
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
    consumeDragFlag,
  };
}