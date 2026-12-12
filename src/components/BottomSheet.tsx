import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';
import { OverlayPortal } from './OverlayPortal';

const CLOSE_ANIMATION_MS = 280;
const SWIPE_DISMISS_PX = 96;

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-height when `size` is `default`. */
  maxHeightClass?: string;
  title?: string;
  subtitle?: string;
  /** `full` fills the screen below the status bar (mobile). */
  size?: 'default' | 'full';
  /** Show ✕ in the header (defaults to on when `size="full"`). */
  showCloseButton?: boolean;
  /** Drag handle / header down to dismiss (defaults to on when `size="full"`). */
  swipeToDismiss?: boolean;
  /** Minimum dimmed area above the sheet when `size` is `default`. */
  minTopScrimPx?: number;
  /** Drag handle: pull up for taller height, down to shrink (half sheets only). */
  snapExpand?: boolean;
};

export function BottomSheet({
  open,
  onClose,
  children,
  maxHeightClass = 'max-h-[min(52dvh,28rem)]',
  title,
  subtitle,
  size = 'default',
  showCloseButton,
  swipeToDismiss,
  minTopScrimPx = 56,
  snapExpand = false,
}: BottomSheetProps) {
  const { t } = useI18n();
  const titleId = useId();
  const isFull = size === 'full';
  const resolvedShowClose = showCloseButton ?? isFull;
  const resolvedSwipe = swipeToDismiss ?? isFull;

  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dragY, setDragY] = useState(0);
  const dragStartY = useRef(0);
  const dragStartExpanded = useRef(false);
  const isDragging = useRef(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      setExpanded(false);
      setDragY(0);
    } else if (mounted) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, CLOSE_ANIMATION_MS);
      return () => window.clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted || closing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, closing, onClose]);

  useEffect(() => {
    if (!mounted || closing) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, closing]);

  const fullHeightStyle = {
    maxHeight: 'calc(100dvh - env(safe-area-inset-top, 0px))',
    height: 'calc(100dvh - env(safe-area-inset-top, 0px))',
  };

  const tallMaxHeight = `calc(100dvh - ${minTopScrimPx}px - env(safe-area-inset-top, 0px))`;

  const finishDrag = useCallback(
    (dy: number) => {
      isDragging.current = false;
      if (resolvedSwipe && dy > SWIPE_DISMISS_PX) {
        onClose();
        return;
      }
      if (snapExpand && !isFull) {
        if (dy < -36) setExpanded(true);
        else if (dy > 28) setExpanded(false);
      }
      setDragY(0);
    },
    [resolvedSwipe, snapExpand, isFull, onClose],
  );

  const onChromePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!resolvedSwipe && !snapExpand) return;
      dragStartY.current = e.clientY;
      dragStartExpanded.current = expanded;
      isDragging.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [resolvedSwipe, snapExpand, expanded],
  );

  const onChromePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const dy = e.clientY - dragStartY.current;
      if (resolvedSwipe && dy > 0) {
        setDragY(dy);
        return;
      }
      if (snapExpand && !isFull) {
        if (dy < -24) setExpanded(true);
        if (dy > 24 && dragStartExpanded.current) setExpanded(false);
      }
    },
    [resolvedSwipe, snapExpand, isFull],
  );

  const onChromePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      e.currentTarget.releasePointerCapture(e.pointerId);
      const dy = e.clientY - dragStartY.current;
      finishDrag(dy);
    },
    [finishDrag],
  );

  if (!mounted) return null;

  const panelMotion = closing ? 'animate-sheet-slide-out' : dragY > 0 ? '' : 'animate-sheet-slide-up';
  const backdropMotion = closing ? 'animate-backdrop-fade-out' : 'animate-backdrop-fade-in';

  return (
    <OverlayPortal>
      <div
        className={`fixed inset-0 z-50 flex justify-center max-lg:items-end lg:items-center lg:p-4 ${
          isFull ? 'max-lg:items-stretch' : ''
        }`}
      >
        {!isFull ? (
          <button
            type="button"
            className={`absolute inset-0 bg-black/40 ${backdropMotion}`}
            aria-label={t('common.close')}
            onClick={onClose}
          />
        ) : null}
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          className={`relative flex w-full min-h-0 flex-col overflow-hidden border border-weak bg-primary shadow-lg will-change-transform lg:max-h-[90vh] lg:max-w-lg lg:rounded-sm ${
            isFull ? 'max-lg:rounded-none max-lg:border-x-0 max-lg:border-t-0' : 'rounded-t-sm'
          } transition-[max-height] duration-300 ease-out ${panelMotion} ${
            isFull ? '' : expanded ? '' : maxHeightClass
          }`}
          style={{
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0px)',
            paddingTop: isFull ? 'env(safe-area-inset-top, 0px)' : undefined,
            ...(isFull ? fullHeightStyle : {}),
            ...(!isFull && expanded ? { maxHeight: tallMaxHeight } : {}),
            transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
            transition: dragY > 0 ? 'none' : undefined,
          }}
        >
          <div
            className="flex shrink-0 touch-none flex-col border-b border-weak px-4 pb-2 pt-2 lg:hidden"
            onPointerDown={onChromePointerDown}
            onPointerMove={onChromePointerMove}
            onPointerUp={onChromePointerUp}
            onPointerCancel={onChromePointerUp}
          >
            <div className="mb-2 grid w-full grid-cols-[2.75rem_1fr_2.75rem] items-center">
              <div />
              <div className="mx-auto h-1 w-10 rounded-full bg-tertiary" aria-hidden />
              {resolvedShowClose ? (
                <button
                  type="button"
                  className="flex min-h-10 min-w-10 items-center justify-center justify-self-end rounded-sm text-secondary active:bg-hover"
                  aria-label={t('common.close')}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              ) : (
                <div />
              )}
            </div>
            {title ? (
              <h2 id={titleId} className="w-full text-center text-base font-semibold text-primary">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-1 w-full text-center text-xs leading-snug text-secondary">{subtitle}</p>
            ) : null}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </div>
      </div>
    </OverlayPortal>
  );
}