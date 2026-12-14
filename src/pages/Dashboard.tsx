import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, List, RotateCcw, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useParking } from '../hooks/useParking';
import ParkingMap from '../components/ParkingMap';
import VehicleForm from '../components/VehicleForm';
import { ParkingLotTabs } from '../components/ParkingLotTabs';
import { BottomSheet } from '../components/BottomSheet';
import { DashboardVehicleListPopup } from '../components/konsta/DashboardVehicleListPopup';
import { KonstaTabScreen } from '../components/konsta/KonstaTabScreen';
import { OverlayPortal } from '../components/OverlayPortal';
import { MapVehicleSearch } from '../components/MapVehicleSearch';
import { MapViewModeToggle } from '../components/MapViewModeToggle';
import { useMapViewMode } from '../hooks/useMapViewMode';
import { useI18n } from '../i18n/I18nProvider';
import { getParkingLotDisplayLabel } from '../i18n/lotLabel';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  useHorizontalSwipe,
  type HorizontalSwipeDirection,
} from '../hooks/useHorizontalSwipe';
import {
  destructiveOutlinedButtonClassName,
  slideUpSecondaryActionButtonClassName,
  slideUpDestructiveActionButtonClassName,
} from '../components/form/formFieldStyles';

function Dashboard() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isMapMobile = useMediaQuery('(max-width: 1023px)');
  const {
    parkingLots,
    selectedSpot,
    setSelectedSpot,
    updateVehicle,
    removeVehicle,
    getVehicleBySpotId,
    searchQuery,
    setSearchQuery,
    filteredResultsForLot,
    resetParking,
    knownVehicles,
    isAdmin,
  } = useParking();

  const [mapLotId, setMapLotId] = useState<string | null>(null);
  const [vehicleListOpen, setVehicleListOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showMapImage, setShowMapImage] = useState(false);
  const [highlightSpotId, setHighlightSpotId] = useState<string | undefined>();
  const [mapViewMode, setMapViewMode] = useMapViewMode();
  const mapDetailMode = isMapMobile && mapViewMode === 'detail';

  useEffect(() => {
    if (!parkingLots.length) return;
    const fromUrl = searchParams.get('lot');
    setMapLotId((current) => {
      if (fromUrl && parkingLots.some((lot) => lot.id === fromUrl)) return fromUrl;
      return current && parkingLots.some((lot) => lot.id === current)
        ? current
        : parkingLots[0].id;
    });
  }, [parkingLots, searchParams]);

  const activeMapLot = useMemo(
    () => parkingLots.find((lot) => lot.id === mapLotId) ?? parkingLots[0],
    [mapLotId, parkingLots],
  );

  const activeMapLotLabel = activeMapLot
    ? getParkingLotDisplayLabel(activeMapLot, t)
    : t('dashboard.parkingLot');

  const mapReferenceImage =
    activeMapLot?.name === 'Overflow Parking' ? '/c-lot.jpg' : '/image.jpg';

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedSpot) {
          setSelectedSpot(null);
        } else if (showResetConfirm) {
          setShowResetConfirm(false);
        } else if (showMapImage) {
          setShowMapImage(false);
        } else if (vehicleListOpen) {
          setVehicleListOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleEscapeKey);

    return () => {
      window.removeEventListener('keydown', handleEscapeKey);
    };
  }, [selectedSpot, showResetConfirm, showMapImage, vehicleListOpen, setSelectedSpot]);

  const { spots, filteredVehicles } = activeMapLot
    ? filteredResultsForLot(activeMapLot.id)
    : { spots: [], filteredVehicles: [] };

  const openSpotById = (spotId: string) => {
    const spot = activeMapLot?.spots.find((s) => s.id === spotId);
    if (!spot) return;
    setHighlightSpotId(spotId);
    setVehicleListOpen(false);
    if (isMapMobile && activeMapLot) {
      navigate(`/spot/${spot.id}?lot=${activeMapLot.id}`);
      return;
    }
    setSelectedSpot(spot);
  };

  const handleSpotClick = (spot: (typeof spots)[0]) => {
    setHighlightSpotId(spot.id);
    if (isMapMobile && activeMapLot) {
      navigate(`/spot/${spot.id}?lot=${activeMapLot.id}`);
      return;
    }
    setSelectedSpot(spot);
  };

  const handleVehicleUpdate = (vehicleData: Parameters<typeof updateVehicle>[0], spotId: string) => {
    updateVehicle(vehicleData, spotId);
    setSelectedSpot(null);
    setHighlightSpotId(undefined);
  };

  const handleVehicleRemove = (spotId: string) => {
    removeVehicle(spotId);
    setSelectedSpot(null);
    setHighlightSpotId(undefined);
  };

  const handleCancel = () => {
    setSelectedSpot(null);
    setHighlightSpotId(undefined);
  };

  const handleReset = () => {
    if (activeMapLot) {
      void resetParking(activeMapLot.id);
    }
    setShowResetConfirm(false);
    setHighlightSpotId(undefined);
  };

  const handleMapLotChange = (lotId: string) => {
    setMapLotId(lotId);
    setSelectedSpot(null);
    setHighlightSpotId(undefined);
  };

  const canSwipeLots = isMapMobile && parkingLots.length > 1;

  const swipeToAdjacentLot = useCallback(
    (direction: HorizontalSwipeDirection) => {
      if (parkingLots.length < 2) {
        return;
      }
      const currentId = mapLotId ?? parkingLots[0].id;
      const index = parkingLots.findIndex((lot) => lot.id === currentId);
      const delta = direction === 'left' ? 1 : -1;
      const next =
        parkingLots[(index + delta + parkingLots.length) % parkingLots.length];
      handleMapLotChange(next.id);
    },
    [mapLotId, parkingLots],
  );

  const lotTabSwipeHandlers = useHorizontalSwipe(swipeToAdjacentLot, canSwipeLots);

  const getDriverName = (spotId: string) => {
    const vehicle = getVehicleBySpotId(spotId);
    return vehicle?.contact;
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <KonstaTabScreen
          scrollBody={false}
          title={t('dashboard.title')}
          subtitle={t('dashboard.subtitle')}
          toolbarDivider={false}
          toolbar={
            <div className="space-y-3">
              <div
                className="touch-pan-y"
                {...(canSwipeLots ? lotTabSwipeHandlers : {})}
              >
                <ParkingLotTabs
                  lots={parkingLots}
                  value={activeMapLot?.id ?? ''}
                  onChange={handleMapLotChange}
                />
              </div>
              {isMapMobile ? (
                <MapVehicleSearch
                  value={searchQuery}
                  onChange={setSearchQuery}
                  vehicles={filteredVehicles}
                  spots={activeMapLot?.spots ?? []}
                  onSelectVehicle={openSpotById}
                />
              ) : null}
            </div>
          }
        >
            <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-3">
              <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVehicleListOpen(true)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[var(--color-border-weak)] bg-[var(--color-primary-bg)] p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-tertiary)] hover:text-[var(--color-text-primary)] lg:hidden"
                    title={t('dashboard.vehicleList')}
                    aria-label={t('dashboard.openVehicleList')}
                  >
                    <List className="h-5 w-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMapImage(true)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[var(--color-border-weak)] bg-[var(--color-primary-bg)] p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-tertiary)] hover:text-[var(--color-text-primary)]"
                    title={t('dashboard.viewMapImage')}
                    aria-label={t('dashboard.viewMapImage')}
                  >
                    <Image className="h-5 w-5" aria-hidden />
                  </button>
                </div>

                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className={`inline-flex min-h-11 shrink-0 items-center text-xs sm:text-sm ${destructiveOutlinedButtonClassName}`}
                  >
                    <RotateCcw className="mr-1.5 h-4 w-4 shrink-0" />
                    {t('dashboard.resetAll')}
                  </button>
                ) : null}
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm border border-weak bg-primary p-3 sm:p-4">
                <ParkingMap
                  key={activeMapLot?.id}
                  className="h-full min-h-0"
                  spots={spots}
                  onSpotClick={handleSpotClick}
                  selectedSpotId={selectedSpot?.id}
                  highlightSpotId={highlightSpotId}
                  getDriverName={getDriverName}
                  simpleLegend={activeMapLot?.name === 'Overflow Parking'}
                  tallSpots={
                    activeMapLot?.name === 'Cumberland Parking' ||
                    activeMapLot?.name === 'Overflow Parking'
                  }
                  panZoomEnabled={isMapMobile}
                  detailMode={mapDetailMode}
                  legendAccessory={
                    isMapMobile ? (
                      <MapViewModeToggle value={mapViewMode} onChange={setMapViewMode} />
                    ) : undefined
                  }
                  onSwipeBetweenLots={canSwipeLots ? swipeToAdjacentLot : undefined}
                />
              </div>
            </div>
        </KonstaTabScreen>

      <DashboardVehicleListPopup
        open={vehicleListOpen}
        onClose={() => setVehicleListOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        vehicles={filteredVehicles}
        spots={activeMapLot?.spots ?? []}
        onVehicleClick={openSpotById}
      />

      {showMapImage ? (
        <OverlayPortal>
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-screen items-center justify-center px-2 pb-20 pt-4 text-center sm:px-4">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-black/40" onClick={() => setShowMapImage(false)} />
              </div>

              <div className="relative z-10 inline-block w-[calc(100vw-1rem)] max-w-none overflow-hidden rounded-sm border border-weak bg-primary text-left sm:max-w-4xl sm:w-full">
                <div className="absolute right-0 top-0 z-10 pt-4 pr-4">
                  <button
                    type="button"
                    className="rounded-sm border border-weak bg-primary p-1 text-secondary hover:text-primary focus:outline-none"
                    onClick={() => setShowMapImage(false)}
                  >
                    <span className="sr-only">{t('common.close')}</span>
                    <X className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>
                <img
                  src={mapReferenceImage}
                  alt={t('dashboard.mapAlt', { lot: activeMapLotLabel })}
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </OverlayPortal>
      ) : null}

      <BottomSheet
        open={Boolean(selectedSpot) && !isMapMobile}
        onClose={handleCancel}
        title={
          selectedSpot
            ? t('vehicleForm.spot', { label: selectedSpot.label })
            : undefined
        }
      >
        {selectedSpot ? (
          <VehicleForm
            spot={selectedSpot}
            existingVehicle={getVehicleBySpotId(selectedSpot.id)}
            onSave={handleVehicleUpdate}
            onCancel={handleCancel}
            onRemove={handleVehicleRemove}
            knownVehicles={knownVehicles}
          />
        ) : null}
      </BottomSheet>

      <BottomSheet
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title={t('dashboard.resetTitle', { lot: activeMapLotLabel })}
        maxHeightClass="max-h-[min(50dvh,22rem)]"
      >
        <div className="space-y-6 px-4 pb-4">
          <p className="text-sm leading-relaxed text-secondary">{t('dashboard.resetBody')}</p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleReset}
              className={`w-full ${slideUpDestructiveActionButtonClassName}`}
            >
              {t('common.reset')}
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              className={`w-full ${slideUpSecondaryActionButtonClassName}`}
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

export default Dashboard;