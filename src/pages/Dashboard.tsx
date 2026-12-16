import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, List, RotateCcw } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { useParking } from '../hooks/useParking';
import ParkingMap from '../components/ParkingMap';
import VehicleForm from '../components/VehicleForm';
import { ParkingLotTabs } from '../components/ParkingLotTabs';
import { BottomSheet } from '../components/BottomSheet';
import { DashboardVehicleListPopup } from '../components/konsta/DashboardVehicleListPopup';
import { KonstaTabScreen } from '../components/konsta/KonstaTabScreen';
import { ConfirmSheet } from '../components/ConfirmSheet';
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
  iconButtonOutlinedClassName,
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
    `${import.meta.env.BASE_URL}${activeMapLot?.name === 'Overflow Parking' ? 'c-lot.jpg' : 'image.jpg'}`;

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

  const handleMapLotChange = useCallback(
    (lotId: string) => {
      setMapLotId(lotId);
      setSelectedSpot(null);
      setHighlightSpotId(undefined);
    },
    [setSelectedSpot],
  );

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
    [mapLotId, parkingLots, handleMapLotChange],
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
                    className={`${iconButtonOutlinedClassName} lg:hidden`}
                    title={t('dashboard.vehicleList')}
                    aria-label={t('dashboard.openVehicleList')}
                  >
                    <List className="h-5 w-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMapImage(true)}
                    className={iconButtonOutlinedClassName}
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

      <BottomSheet
        open={showMapImage}
        onClose={() => setShowMapImage(false)}
        title={t('dashboard.viewMapImage')}
        subtitle={activeMapLotLabel}
        maxHeightClass="max-h-[90dvh]"
        desktopMaxWidthClass="lg:max-w-4xl"
      >
        <img
          src={mapReferenceImage}
          alt={t('dashboard.mapAlt', { lot: activeMapLotLabel })}
          className="h-auto w-full"
        />
      </BottomSheet>

      <BottomSheet
        open={Boolean(selectedSpot) && !isMapMobile}
        onClose={handleCancel}
        title={
          selectedSpot
            ? getVehicleBySpotId(selectedSpot.id)
              ? t('vehicleForm.editTitle')
              : t('vehicleForm.registerTitle')
            : undefined
        }
        subtitle={selectedSpot ? t('vehicleForm.spot', { label: selectedSpot.label }) : undefined}
        maxHeightClass="max-h-[90dvh]"
      >
        {selectedSpot ? (
          <VehicleForm
            spot={selectedSpot}
            existingVehicle={getVehicleBySpotId(selectedSpot.id)}
            onSave={handleVehicleUpdate}
            onCancel={handleCancel}
            onRemove={handleVehicleRemove}
            knownVehicles={knownVehicles}
            showChrome={false}
          />
        ) : null}
      </BottomSheet>

      <ConfirmSheet
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleReset}
        title={t('dashboard.resetTitle', { lot: activeMapLotLabel })}
        body={t('dashboard.resetBody')}
        confirmLabel={t('common.reset')}
      />
    </div>
  );
}

export default Dashboard;