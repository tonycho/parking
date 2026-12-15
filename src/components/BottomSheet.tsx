import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

import { useI18n } from '../i18n/I18nProvider';
import { SlideUpSheetHeader } from './mobile/SlideUpSheetHeader';
import { OverlayPortal } from './OverlayPortal';

const CLOSE_ANIMATION_MS = 280;
const SWIPE_DISMISS_PX = 96;
/** Visible scrim strip above `size="full"` sheets (mobile). */
const FULL_SHEET_TOP_GAP_DVH = 5;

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
  /** Children manage scroll (e.g. pinned footer). Sheet body does not scroll. */
  embedBodyScroll?: boolean;
  /** Header close button label (default Close). */
  headerCloseLabel?: string;
  /** Desktop dialog width (default `lg:max-w-lg`). */
  desktopMaxWidthClass?: string;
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
  embedBodyScroll = false,
  headerCloseLabel,
  desktopMaxWidthClass = 'lg:max-w-lg',
}: BottomSheetProps) {
  const { t } = useI18n();
  const titleId = useId();
  const isFull = size === 'full';
  const resolvedShowClose = showCloseButton ?? true;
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
      document.body.style.overflow = prev || '';
    };
  }, [mounted, closing]);

  const fullHeightStyle = {
    maxHeight: `calc(${100 - FULL_SHEET_TOP_GAP_DVH}dvh - env(safe-area-inset-top, 0px))`,
    height: `calc(${100 - FULL_SHEET_TOP_GAP_DVH}dvh - env(safe-area-inset-top, 0px))`,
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
        className="fixed inset-0 z-50 flex justify-center max-lg:items-end lg:items-center lg:p-4"
      >
        <button
          type="button"
          className={`absolute inset-0 bg-black/40 ${backdropMotion}`}
          aria-label={t('common.close')}
          onClick={onClose}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          className={`relative flex w-full min-h-0 flex-col overflow-hidden border border-weak bg-primary shadow-lg will-change-transform lg:max-h-[90vh] ${desktopMaxWidthClass} lg:rounded-sm ${
            isFull ? 'max-lg:rounded-t-sm max-lg:border-b-0' : 'rounded-t-sm'
          } transition-[max-height] duration-300 ease-out ${panelMotion} ${
            isFull ? '' : expanded ? '' : maxHeightClass
          }`}
          style={{
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0px)',
            ...(isFull ? fullHeightStyle : {}),
            ...(!isFull && expanded ? { maxHeight: tallMaxHeight } : {}),
            transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
            transition: dragY > 0 ? 'none' : undefined,
          }}
        >
          {title || subtitle ? (
            <div
              className="shrink-0 touch-none"
              onPointerDown={onChromePointerDown}
              onPointerMove={onChromePointerMove}
              onPointerUp={onChromePointerUp}
              onPointerCancel={onChromePointerUp}
            >
              {title ? (
                <SlideUpSheetHeader
                  title={title}
                  onClose={onClose}
                  titleId={titleId}
                  showClose={resolvedShowClose}
                  closeLabel={headerCloseLabel}
                  className={subtitle ? 'border-b-0' : ''}
                />
              ) : null}
              {subtitle ? (
                <p className="border-b border-weak px-4 pb-3 text-left text-xs leading-snug text-secondary">
                  {subtitle}
                </p>
              ) : null}
            </div>
          ) : null}
          <div
            className={
              embedBodyScroll
                ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
                : 'min-h-0 flex-1 overflow-y-auto overscroll-contain'
            }
          >
            {children}
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
}