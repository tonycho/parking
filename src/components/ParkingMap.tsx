import React, { useCallback, useMemo, useRef } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import {
  parkingSpotMapGreenClass,
  parkingSpotMapOrangeClass,
} from '../constants/parkingSpotPalette';
import { useI18n } from '../i18n/I18nProvider';
import { useElementSize } from '../hooks/useElementSize';
import { useMapPanZoom } from '../hooks/useMapPanZoom';
import type { HorizontalSwipeDirection } from '../hooks/useHorizontalSwipe';
import { ParkingSpot as ParkingSpotType } from '../types';

const MIN_TOUCH_PX = 44;

/** Neutral map chrome — explicit CSS vars (Konsta/TW `primary` is brand-colored). */
const mapZoomButtonClassName =
  'flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[var(--color-border-weak)] bg-[var(--color-primary-bg)] p-2 text-[var(--color-text-secondary)] shadow-sm hover:bg-[var(--color-tertiary)] hover:text-[var(--color-text-primary)] active:opacity-90';

interface ParkingMapProps {
  spots: ParkingSpotType[];
  onSpotClick: (spot: ParkingSpotType) => void;
  selectedSpotId?: string;
  highlightSpotId?: string;
  getDriverName: (spotId: string) => string | undefined;
  simpleLegend?: boolean;
  tallSpots?: boolean;
  /** Enable pan/pinch on narrow viewports (pass from parent). */
  panZoomEnabled?: boolean;
  /** At default zoom: horizontal swipe switches lots (mobile). */
  onSwipeBetweenLots?: (direction: HorizontalSwipeDirection) => void;
  className?: string;
}

/**
 * Tap target may be larger than the painted spot when spots are sparse.
 * Dense lots (`expandTouch` false): tap exactly what you see; use map zoom on mobile.
 */
function spotTouchTarget(
  spot: ParkingSpotType,
  containerWidth: number,
  containerHeight: number,
  mapScale: number,
  expandTouch: boolean,
) {
  const visual = {
    left: spot.position.x,
    top: spot.position.y,
    width: spot.size.width,
    height: spot.size.height,
  };
  if (!expandTouch || !containerWidth || !containerHeight) {
    return { touch: visual, visual };
  }
  const scale = Math.max(mapScale, 0.25);
  const minW = (MIN_TOUCH_PX / (containerWidth * scale)) * 100;
  const minH = (MIN_TOUCH_PX / (containerHeight * scale)) * 100;
  const width = Math.max(spot.size.width, minW);
  const height = Math.max(spot.size.height, minH);
  if (width <= spot.size.width && height <= spot.size.height) {
    return { touch: visual, visual };
  }
  const cx = spot.position.x + spot.size.width / 2;
  const cy = spot.position.y + spot.size.height / 2;
  return {
    touch: {
      left: cx - width / 2,
      top: cy - height / 2,
      width,
      height,
    },
    visual,
  };
}

const ParkingMap: React.FC<ParkingMapProps> = ({
  spots,
  onSpotClick,
  selectedSpotId,
  highlightSpotId,
  getDriverName,
  simpleLegend = false,
  tallSpots = false,
  panZoomEnabled = false,
  onSwipeBetweenLots,
  className = '',
}) => {
  const { t } = useI18n();
  const compactLabels = simpleLegend;
  const viewportRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(viewportRef);
  const { transform, reset, zoomIn, zoomOut, handlers, consumeDragFlag } =
    useMapPanZoom(panZoomEnabled, onSwipeBetweenLots);

  const getSpotColor = useCallback(
    (spot: ParkingSpotType) => {
      if (spot.id === selectedSpotId) return 'bg-blue-500 border-blue-600';
      if (spot.id === highlightSpotId) return 'bg-blue-400 border-blue-500';
      if (spot.status === 'occupied') return 'bg-red-500 border-red-600';
      if (simpleLegend) return parkingSpotMapGreenClass;
      return spot.priority === 2
        ? parkingSpotMapGreenClass
        : parkingSpotMapOrangeClass;
    },
    [selectedSpotId, highlightSpotId, simpleLegend],
  );

  const sortedSpots = [...spots].sort((a, b) => a.order - b.order);

  const legendCounts = useMemo(() => {
    const total = spots.length;
    const secondHourTotal = spots.filter((s) => s.priority === 2).length;
    const secondHourVacant = spots.filter(
      (s) => s.priority === 2 && s.status === 'available',
    ).length;
    const firstHourTotal = spots.filter((s) => s.priority !== 2).length;
    const firstHourVacant = spots.filter(
      (s) => s.priority !== 2 && s.status === 'available',
    ).length;
    const occupied = spots.filter((s) => s.status === 'occupied').length;
    return {
      total,
      secondHourTotal,
      secondHourVacant,
      firstHourTotal,
      firstHourVacant,
      occupied,
    };
  }, [spots]);

  const handleSpotPointerUp = (spot: ParkingSpotType) => {
    if (consumeDragFlag()) return;
    onSpotClick(spot);
  };

  const labelClassOccupied = compactLabels
    ? 'text-[11px] leading-tight min-[375px]:text-xs'
    : tallSpots
      ? 'text-xs min-[375px]:text-sm'
      : 'text-xs sm:text-sm';
  const labelClassVacant = compactLabels ? 'text-xs sm:text-sm' : tallSpots ? 'text-sm' : 'text-sm';

  return (
    <div className={`relative flex h-full min-h-0 w-full flex-col ${className}`}>
      <div
        ref={viewportRef}
        className="relative min-h-0 flex-1 touch-none overflow-hidden bg-transparent"
        {...(panZoomEnabled ? handlers : {})}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: 'center center',
          }}
        >
          {sortedSpots.map((spot) => {
            const driverName = getDriverName(spot.id);
            const colorClasses = getSpotColor(spot);
            const isOccupied = spot.status === 'occupied';
            const { touch, visual } = spotTouchTarget(
              spot,
              width,
              height,
              transform.scale,
              !simpleLegend,
            );
            const isSelected = spot.id === selectedSpotId;
            const isHighlighted = spot.id === highlightSpotId;
            const innerLeft = ((visual.left - touch.left) / touch.width) * 100;
            const innerTop = ((visual.top - touch.top) / touch.height) * 100;
            const innerWidth = (visual.width / touch.width) * 100;
            const innerHeight = (visual.height / touch.height) * 100;

            return (
              <button
                key={spot.id}
                type="button"
                className="absolute cursor-pointer border-0 bg-transparent p-0"
                style={{
                  left: `${touch.left}%`,
                  top: `${touch.top}%`,
                  width: `${touch.width}%`,
                  height: `${touch.height}%`,
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  handleSpotPointerUp(spot);
                }}
                aria-label={t('a11y.parkingSpot', {
                  label: spot.label,
                  status: isOccupied ? t('map.occupied') : t('map.available'),
                })}
              >
                <span
                  className={`absolute box-border flex flex-col items-center justify-center overflow-hidden rounded-xs border-2 font-semibold text-white transition-all duration-200 ease-out active:scale-95 ${colorClasses}
                    ${isOccupied ? 'gap-0.5 px-0.5 py-1' : ''}
                    ${isSelected ? 'z-10 ring-2 ring-white ring-offset-1 ring-offset-primary' : ''}
                    ${isHighlighted && !isSelected ? 'z-[5] animate-pulse ring-2 ring-amber-200' : ''}`}
                  style={{
                    left: `${innerLeft}%`,
                    top: `${innerTop}%`,
                    width: `${innerWidth}%`,
                    height: `${innerHeight}%`,
                    transform: spot.rotation ? `rotate(${spot.rotation}deg)` : undefined,
                  }}
                >
                  {isOccupied ? (
                    <span className="flex min-h-0 w-full flex-col items-center justify-center leading-snug">
                      <span className={`shrink-0 opacity-90 ${labelClassOccupied}`}>{spot.label}</span>
                      {driverName && (
                        <span
                          className={`w-full hyphens-auto break-words text-center ${labelClassOccupied} line-clamp-2`}
                          style={{ wordBreak: 'break-word' }}
                        >
                          {driverName}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className={labelClassVacant}>{spot.label}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {panZoomEnabled ? (
          <div className="pointer-events-auto absolute bottom-2 right-2 flex flex-col gap-1 lg:hidden">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={zoomIn}
              className={mapZoomButtonClassName}
              aria-label={t('dashboard.mapZoomIn')}
            >
              <Plus className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={zoomOut}
              className={mapZoomButtonClassName}
              aria-label={t('dashboard.mapZoomOut')}
            >
              <Minus className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={reset}
              className={mapZoomButtonClassName}
              aria-label={t('dashboard.mapZoomReset')}
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-2 flex shrink-0 flex-wrap justify-center gap-x-3 gap-y-1 px-1 py-2 lg:gap-x-4 lg:gap-y-2">
        {simpleLegend ? (
          <div className="flex items-center gap-1.5">
            <div
              className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapGreenClass}`}
            />
            <span className="text-left text-xs leading-snug tabular-nums text-secondary">
              {legendCounts.total - legendCounts.occupied}/{legendCounts.total}
            </span>
          </div>
        ) : (
          <>
            <p className="w-full text-center text-xs tabular-nums text-secondary sm:hidden">
              {t('dashboard.mapLegendMobile', {
                vacant: legendCounts.total - legendCounts.occupied,
                total: legendCounts.total,
                occupied: legendCounts.occupied,
                occupiedLabel: t('map.occupied'),
              })}
            </p>
            <div className="hidden max-w-[min(100%,20rem)] items-center gap-1.5 sm:flex">
              <div
                className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapGreenClass}`}
              />
              <span className="text-left text-xs leading-snug tabular-nums text-secondary">
                {legendCounts.secondHourVacant}/{legendCounts.secondHourTotal} ({t('map.secondHour')})
              </span>
            </div>
            <div className="hidden max-w-[min(100%,20rem)] items-center gap-1.5 sm:flex">
              <div
                className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapOrangeClass}`}
              />
              <span className="text-left text-xs leading-snug tabular-nums text-secondary">
                {legendCounts.firstHourVacant}/{legendCounts.firstHourTotal} ({t('map.firstHour')})
              </span>
            </div>
            <div className="hidden max-w-[min(100%,20rem)] items-center gap-1.5 sm:flex">
              <div className="h-3.5 w-3.5 shrink-0 rounded-xs border-2 border-red-600 bg-red-500" />
              <span className="text-left text-xs leading-snug tabular-nums text-secondary">
                {legendCounts.occupied}/{legendCounts.total} ({t('map.occupied')})
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ParkingMap;