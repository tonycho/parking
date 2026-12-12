import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, List, RotateCcw, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useParking } from '../hooks/useParking';
import ParkingMap from '../components/ParkingMap';
import VehicleForm from '../components/VehicleForm';
import VehicleList from '../components/VehicleList';
import { ParkingLotTabs } from '../components/ParkingLotTabs';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { BottomSheet } from '../components/BottomSheet';
import { MapVehicleSearch } from '../components/MapVehicleSearch';
import { useI18n } from '../i18n/I18nProvider';
import { getParkingLotDisplayLabel } from '../i18n/lotLabel';
import { useMediaQuery } from '../hooks/useMediaQuery';
import SearchBar from '../components/SearchBar';
import { OverlayPortal } from '../components/OverlayPortal';
import { MobileLargeTitle } from '../components/mobile/MobileLargeTitle';
import {
  useHorizontalSwipe,
  type HorizontalSwipeDirection,
} from '../hooks/useHorizontalSwipe';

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
  } = useParking();

  const [mapLotId, setMapLotId] = useState<string | null>(null);
  const [vehicleListOpen, setVehicleListOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showMapImage, setShowMapImage] = useState(false);
  const [highlightSpotId, setHighlightSpotId] = useState<string | undefined>();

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
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary">
      <div className="flex min-h-0 flex-1 flex-col items-stretch overflow-hidden lg:flex-row">
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <MobileLargeTitle title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />
          <PageHeader
            className="hidden lg:block"
            title={t('dashboard.title')}
            subtitle={t('dashboard.subtitle')}
          />

          <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex min-h-0 flex-1 flex-col px-4 py-4 md:px-8">
              <div
                className="mb-4 shrink-0 touch-pan-y"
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
                  className="mb-3 shrink-0"
                  value={searchQuery}
                  onChange={setSearchQuery}
                  vehicles={filteredVehicles}
                  spots={activeMapLot?.spots ?? []}
                  onSelectVehicle={openSpotById}
                />
              ) : null}

              <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVehicleListOpen(true)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-weak bg-primary p-2 text-secondary hover:bg-tertiary hover:text-primary lg:hidden"
                    title={t('dashboard.vehicleList')}
                    aria-label={t('dashboard.openVehicleList')}
                  >
                    <List className="h-5 w-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMapImage(true)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-weak bg-primary p-2 text-secondary hover:bg-tertiary hover:text-primary"
                    title={t('dashboard.viewMapImage')}
                    aria-label={t('dashboard.viewMapImage')}
                  >
                    <Image className="h-5 w-5" aria-hidden />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-sm border border-danger bg-danger-weak px-3 py-2 text-xs font-medium text-danger hover:bg-danger hover:text-inverse sm:text-sm"
                >
                  <RotateCcw className="mr-1.5 h-4 w-4 shrink-0" />
                  {t('dashboard.resetAll')}
                </button>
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
                  onSwipeBetweenLots={canSwipeLots ? swipeToAdjacentLot : undefined}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="hidden min-h-0 w-96 shrink-0 flex-col self-stretch border-l border-weak bg-primary lg:flex">
          <div className="shrink-0 border-b border-weak bg-primary px-4 pb-4 pt-4">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <VehicleList
              vehicles={filteredVehicles}
              spots={activeMapLot?.spots ?? []}
              onVehicleClick={openSpotById}
            />
          </div>
        </div>
      </div>

      <BottomSheet
        open={vehicleListOpen}
        onClose={() => setVehicleListOpen(false)}
        size="full"
        title={t('dashboard.vehicleList')}
        swipeToDismiss
        showCloseButton
      >
        <div className="border-b border-weak px-4 py-3">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div className="px-2 py-2">
          <VehicleList
            vehicles={filteredVehicles}
            spots={activeMapLot?.spots ?? []}
            onVehicleClick={openSpotById}
          />
        </div>
      </BottomSheet>

      {showMapImage && (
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
      )}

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
              className="min-h-11 w-full rounded-sm bg-danger text-base font-semibold text-inverse active:opacity-90"
            >
              {t('common.reset')}
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              className="min-h-11 w-full rounded-sm text-base font-medium text-secondary"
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