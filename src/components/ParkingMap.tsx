import React, { useCallback, useMemo } from 'react';
import {
  parkingSpotMapGreenClass,
  parkingSpotMapOrangeClass,
} from '../constants/parkingSpotPalette';
import { useI18n } from '../i18n/I18nProvider';
import { ParkingSpot as ParkingSpotType } from '../types';

interface ParkingMapProps {
  spots: ParkingSpotType[];
  onSpotClick: (spot: ParkingSpotType) => void;
  selectedSpotId?: string;
  getDriverName: (spotId: string) => string | undefined;
  /** School / C-only lot: single green vacancy count, no hour-based legend or orange spots. */
  simpleLegend?: boolean;
  /** Taller map cells (Bank lot) — more room for plate + contact when occupied. */
  tallSpots?: boolean;
  className?: string;
}

const ParkingMap: React.FC<ParkingMapProps> = ({
  spots,
  onSpotClick,
  selectedSpotId,
  getDriverName,
  simpleLegend = false,
  tallSpots = false,
  className = '',
}) => {
  const { t } = useI18n();
  const compactLabels = simpleLegend;

  const getSpotColor = useCallback(
    (spot: ParkingSpotType) => {
      if (spot.id === selectedSpotId) return 'bg-blue-500 border-blue-600';
      if (spot.status === 'occupied') return 'bg-red-500 border-red-600';
      if (simpleLegend) return parkingSpotMapGreenClass;
      return spot.priority === 2
        ? parkingSpotMapGreenClass
        : parkingSpotMapOrangeClass;
    },
    [selectedSpotId, simpleLegend],
  );

  // Sort spots by order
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

  return (
    <div className={`relative flex h-full min-h-0 w-full flex-col ${className}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-transparent">
        <div className="absolute inset-0 overflow-hidden">
          {sortedSpots.map((spot) => {
            const driverName = getDriverName(spot.id);
            const colorClasses = getSpotColor(spot);
            const isOccupied = spot.status === 'occupied';

            return (
              <div
                key={spot.id}
                className={`absolute box-border cursor-pointer transition-all duration-300 ease-in-out ${colorClasses} 
                       border-2 rounded-xs flex flex-col items-center font-semibold text-white
                       ${isOccupied ? 'justify-center gap-0.5 px-0.5 py-1' : 'justify-center'}
                       ${tallSpots && isOccupied ? 'hover:scale-[1.02]' : 'hover:scale-105'} overflow-hidden`}
                style={{
                  left: `${spot.position.x}%`,
                  top: `${spot.position.y}%`,
                  width: `${spot.size.width}%`,
                  height: `${spot.size.height}%`,
                  transform: spot.rotation ? `rotate(${spot.rotation}deg)` : undefined,
                }}
                onClick={() => onSpotClick(spot)}
              >
                {isOccupied ? (
                  <div className="flex min-h-0 w-full flex-col items-center justify-center leading-snug">
                    <div
                      className={`shrink-0 opacity-90 ${
                        compactLabels
                          ? 'text-[9px] sm:text-[10px]'
                          : tallSpots
                            ? 'text-[0.65rem]'
                            : 'text-[0.6rem]'
                      }`}
                    >
                      {spot.label}
                    </div>
                    {driverName && (
                      <div
                        className={`w-full hyphens-auto break-words text-center ${
                          compactLabels
                            ? 'line-clamp-2 text-[9px] sm:text-[10px]'
                            : tallSpots
                              ? 'line-clamp-3 text-[0.7rem] sm:text-xs'
                              : 'text-xs'
                        }`}
                        style={{ wordBreak: 'break-word' }}
                      >
                        {driverName}
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className={
                      compactLabels
                        ? 'text-xs sm:text-sm'
                        : tallSpots
                          ? 'text-sm'
                          : undefined
                    }
                  >
                    {spot.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex shrink-0 flex-wrap justify-center gap-x-4 gap-y-2 px-1 py-2">
        {simpleLegend ? (
          <div className="flex max-w-[min(100%,20rem)] items-center gap-1.5">
            <div
              className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapGreenClass}`}
            />
            <span className="text-left text-xs leading-snug tabular-nums text-secondary">
              {legendCounts.total - legendCounts.occupied}/{legendCounts.total}
            </span>
          </div>
        ) : (
          <>
            <div className="flex max-w-[min(100%,20rem)] items-center gap-1.5">
              <div
                className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapGreenClass}`}
              />
              <span className="text-left text-xs leading-snug tabular-nums text-secondary">
                {legendCounts.secondHourVacant}/{legendCounts.secondHourTotal} ({t('map.secondHour')})
              </span>
            </div>
            <div className="flex max-w-[min(100%,20rem)] items-center gap-1.5">
              <div
                className={`h-3.5 w-3.5 shrink-0 rounded-xs border-2 ${parkingSpotMapOrangeClass}`}
              />
              <span className="text-left text-xs leading-snug tabular-nums text-secondary">
                {legendCounts.firstHourVacant}/{legendCounts.firstHourTotal} ({t('map.firstHour')})
              </span>
            </div>
            <div className="flex max-w-[min(100%,20rem)] items-center gap-1.5">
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