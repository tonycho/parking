import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useParkingData, useSession } from '../hooks/useParking';
import { useViolations } from '../hooks/useViolations';
import {
  SortableTableHeader,
  SortDirection,
  compareStrings,
} from '../components/SortableTableHeader';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import { formatPhoneDisplay } from '../lib/formatPhone';
import {
  Car,
  Phone,
  Tag,
  X,
  Trash2,
  Plus,
  ParkingSquare,
  MessageSquare,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import VehicleForm from '../components/VehicleForm';
import { BottomSheet } from '../components/BottomSheet';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { EmptyState } from '../components/EmptyState';
import { MultiLotParkingSpotPicker } from '../components/MultiLotParkingSpotPicker';
import { KonstaTabScreen } from '../components/konsta/KonstaTabScreen';
import { MobileListSection } from '../components/mobile/MobileGroupedList';
import { VehicleListRow } from '../components/vehicles/VehicleListRow';
import { getViolationSeverityClass } from '../lib/violationSeverity';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { MobileListToolbar } from '../components/mobile/MobileListToolbar';
import { MobileSortSheet } from '../components/mobile/MobileSortSheet';
import { MobileActionSheet } from '../components/mobile/MobileActionSheet';
import { apiFetchJson } from '../lib/apiFetch';
import {
  pageBodyScrollInnerClassName,
} from '../components/PageHeader/PageHeader';
import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import {
  destructiveOutlinedButtonClassName,
  desktopSecondaryButtonClassName,
  headerIconButtonClassName,
  iconButtonClassName,
  textLinkClassName,
} from '../components/form/formFieldStyles';

type VehicleSortKey = 'licensePlate' | 'vehicle' | 'contact' | 'phone' | 'spot' | 'violations';

function Vehicles() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const isPhoneUi = useMediaQuery('(max-width: 1023px)');
  const { knownVehicles, parkingLots, parkingLot, updateVehicle, removeVehicle, deleteVehicle, vehicles } =
    useParkingData();
  const { isAdmin } = useSession();
  const { violations } = useViolations(parkingLot?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<typeof knownVehicles[0] | null>(null);
  const [showParkingModal, setShowParkingModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [reminderStatus, setReminderStatus] = useState<{ licensePlate: string; type: 'success' | 'error'; message: string } | null>(null);
  const [sort, setSort] = useState<{ key: VehicleSortKey; direction: SortDirection }>({
    key: 'licensePlate',
    direction: 'asc',
  });
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [actionsVehicle, setActionsVehicle] = useState<(typeof knownVehicles)[0] | null>(null);

  const handleSort = (key: VehicleSortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  // Lookup tables built once per data change, so rendering/sorting the list is O(n)
  // instead of scanning every vehicle, spot and violation for each row.
  const parkedSpotByPlate = useMemo(() => {
    const spotById = new Map<string, { label: string; priority: number; id: string }>();
    for (const lot of parkingLots) {
      for (const spot of lot.spots) {
        spotById.set(spot.id, { label: spot.label, priority: spot.priority, id: spot.id });
      }
    }
    const byPlate = new Map<string, { label: string; priority: number; id: string }>();
    for (const v of vehicles) {
      const spot = spotById.get(v.parkingSpotId);
      if (spot && !byPlate.has(v.licensePlate)) byPlate.set(v.licensePlate, spot);
    }
    return byPlate;
  }, [parkingLots, vehicles]);

  const getParkedSpot = useCallback(
    (licensePlate: string) => parkedSpotByPlate.get(licensePlate) ?? null,
    [parkedSpotByPlate],
  );

  const getVehicleBySpotId = (spotId: string) => {
    return vehicles.find(v => v.parkingSpotId === spotId);
  };

  const handlePark = (vehicle: typeof knownVehicles[0]) => {
    setActionsVehicle(null);
    if (isPhoneUi) {
      navigate(`/vehicles/park/${encodeURIComponent(vehicle.licensePlate)}`);
      return;
    }
    setSelectedVehicle(vehicle);
    setShowParkingModal(true);
  };

  const handleSpotSelect = async (spotId: string) => {
    if (selectedVehicle) {
      // Get the currently parked vehicle data if it exists
      const parkedVehicle = vehicles.find(v => v.licensePlate === selectedVehicle.licensePlate);
      
      // If the vehicle is already parked, include its ID in the update
      const vehicleData = {
        ...selectedVehicle,
        ...(parkedVehicle && { id: parkedVehicle.id }),
        parkingSpotId: spotId,
        timeParked: new Date().toISOString()
      };

      await updateVehicle(vehicleData, spotId);
      setShowParkingModal(false);
      setSelectedVehicle(null);
    }
  };

  const handleDelete = async (licensePlate: string) => {
    try {
      await deleteVehicle(licensePlate);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting vehicle:', error);
    }
  };

  const handleAddVehicle = async (vehicleData: Parameters<typeof updateVehicle>[0]) => {
    try {
      await updateVehicle(vehicleData, '');
      setShowAddVehicleModal(false);
    } catch (error) {
      console.error('Error adding vehicle:', error);
    }
  };

  const handleEditVehicle = async (vehicleData: Parameters<typeof updateVehicle>[0]) => {
    try {
      await updateVehicle(vehicleData, '');
      setShowEditModal(false);
      setSelectedVehicle(null);
    } catch (error) {
      console.error('Error updating vehicle:', error);
    }
  };

  const handleRemoveFromSpot = async (spotId: string) => {
    try {
      await removeVehicle(spotId);
    } catch (error) {
      console.error('Error removing vehicle from spot:', error);
    }
  };

  const handleSendReminder = async (vehicle: typeof knownVehicles[0]) => {
    if (!vehicle.phoneNumber || vehicle.phoneNumber.length !== 10) {
      setReminderStatus({ 
        licensePlate: vehicle.licensePlate, 
        type: 'error', 
        message: t('vehiclesPage.reminderPhoneRequired') 
      });
      return;
    }

    const parkedSpot = getParkedSpot(vehicle.licensePlate);
    
    setSendingReminder(vehicle.licensePlate);
    setReminderStatus(null);

    try {
      await apiFetchJson('/api/send-reminder', {
        method: 'POST',
        body: {
          phoneNumber: vehicle.phoneNumber,
          contact: vehicle.contact,
          licensePlate: formatLicensePlate(vehicle.licensePlate),
          spotLabel: parkedSpot?.label,
        },
      });

      setReminderStatus({ 
        licensePlate: vehicle.licensePlate, 
        type: 'success', 
        message: t('vehiclesPage.reminderSent') 
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setReminderStatus(prev => 
          prev?.licensePlate === vehicle.licensePlate ? null : prev
        );
      }, 3000);
    } catch (error) {
      setReminderStatus({ 
        licensePlate: vehicle.licensePlate, 
        type: 'error', 
        message: error instanceof Error ? error.message : t('vehiclesPage.reminderFailed') 
      });
    } finally {
      setSendingReminder(null);
    }
  };

  const getColorHex = (colorName: string): string => {
    const colorMap: { [key: string]: string } = {
      'Black': '#000000',
      'White': '#FFFFFF',
      'Silver': '#C0C0C0',
      'Gray': '#808080',
      'Red': '#FF0000',
      'Blue': '#0000FF',
      'Brown': '#964B00',
      'Green': '#008000',
      'Beige': '#F5F5DC',
      'Gold': '#FFD700',
      'Orange': '#FFA500',
      'Yellow': '#FFFF00',
      'Purple': '#800080'
    };
    return colorMap[colorName] || '#808080';
  };

  const violationCountByPlate = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of violations) {
      const key = v.licensePlate.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [violations]);

  const getViolationCountForVehicle = useCallback(
    (licensePlate: string) => violationCountByPlate.get(licensePlate.toLowerCase()) ?? 0,
    [violationCountByPlate],
  );

  const filteredVehicles = useMemo(() => {
    const query = searchQuery.toLowerCase();
    const filtered = knownVehicles.filter((vehicle) => {
      return (
        vehicle.contact.toLowerCase().includes(query) ||
        vehicle.licensePlate.toLowerCase().includes(query) ||
        vehicle.make.toLowerCase().includes(query) ||
        (vehicle.model && vehicle.model.toLowerCase().includes(query)) ||
        vehicle.color.toLowerCase().includes(query) ||
        vehicle.phoneNumber.includes(query)
      );
    });

    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sort.key) {
        case 'licensePlate':
          cmp = compareStrings(a.licensePlate, b.licensePlate);
          break;
        case 'vehicle':
          cmp = compareStrings(`${a.make} ${a.model}`.trim(), `${b.make} ${b.model}`.trim());
          break;
        case 'contact':
          cmp = compareStrings(a.contact || '', b.contact || '');
          break;
        case 'phone':
          cmp = compareStrings(a.phoneNumber || '', b.phoneNumber || '');
          break;
        case 'spot': {
          const spotA = getParkedSpot(a.licensePlate)?.label ?? '';
          const spotB = getParkedSpot(b.licensePlate)?.label ?? '';
          if (!spotA && !spotB) cmp = 0;
          else if (!spotA) cmp = 1;
          else if (!spotB) cmp = -1;
          else cmp = compareStrings(spotA, spotB);
          break;
        }
        case 'violations':
          cmp =
            getViolationCountForVehicle(a.licensePlate) - getViolationCountForVehicle(b.licensePlate);
          break;
      }
      return cmp * dir;
    });
  }, [knownVehicles, searchQuery, sort, getParkedSpot, getViolationCountForVehicle]);

  const vehicleSortOptions = useMemo(
    () =>
      [
        { key: 'licensePlate' as const, label: t('vehiclesPage.sortLicensePlate') },
        { key: 'vehicle' as const, label: t('vehiclesPage.sortVehicle') },
        { key: 'contact' as const, label: t('vehiclesPage.sortContact') },
        { key: 'phone' as const, label: t('vehiclesPage.sortPhone') },
        { key: 'spot' as const, label: t('vehiclesPage.sortSpot') },
        { key: 'violations' as const, label: t('vehiclesPage.sortViolations') },
      ] satisfies { key: VehicleSortKey; label: string }[],
    [t],
  );

  const vehicleSortLabel =
    vehicleSortOptions.find((o) => o.key === sort.key)?.label ?? t('common.sortBy');

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedVehicle(null);
  };

  const openEditVehicle = (vehicle: (typeof knownVehicles)[0]) => {
    if (isPhoneUi) {
      navigate(`/vehicles/edit/${encodeURIComponent(vehicle.licensePlate)}`);
      return;
    }
    setSelectedVehicle(vehicle);
    setShowEditModal(true);
  };

  return (
    <>
      <KonstaTabScreen
        title={t('vehiclesPage.title')}
        subtitle={t('vehiclesPage.subtitle')}
        trailing={
          <button
            type="button"
            onClick={() =>
              isPhoneUi ? navigate('/vehicles/new') : setShowAddVehicleModal(true)
            }
            className={headerIconButtonClassName}
            aria-label={t('vehiclesPage.addVehicle')}
          >
            <Plus className="h-6 w-6" strokeWidth={2.25} aria-hidden />
          </button>
        }
        toolbar={
          <MobileListToolbar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder={t('vehiclesPage.searchPlaceholder')}
            sortLabel={vehicleSortLabel}
            onSortPress={() => setSortSheetOpen(true)}
          />
        }
      >
        <div className={`${pageBodyScrollInnerClassName} !pt-1 max-lg:!px-0 max-lg:!pb-4`}>
        <div className="overflow-hidden lg:rounded-sm lg:border lg:border-weak lg:bg-[var(--color-primary-bg)]">
            {filteredVehicles.length === 0 ? (
              <EmptyState message={t('vehiclesPage.noVehiclesFound')} />
            ) : (
              <>
                <div className="lg:hidden">
                  <MobileListSection dividers>
                    {filteredVehicles.map((vehicle) => {
                      const parkedSpot = getParkedSpot(vehicle.licensePlate);
                      const violationCount = getViolationCountForVehicle(vehicle.licensePlate);
                      return (
                        <VehicleListRow
                          key={vehicle.licensePlate}
                          licensePlate={vehicle.licensePlate}
                          make={vehicle.make}
                          model={vehicle.model}
                          contact={vehicle.contact}
                          phoneNumber={vehicle.phoneNumber}
                          spotLabel={parkedSpot?.label}
                          violationCount={violationCount}
                          onClick={() => setActionsVehicle(vehicle)}
                          showChevron
                        />
                      );
                    })}
                  </MobileListSection>
                </div>

                <div className="hidden overflow-x-auto lg:block">
                  <table className="min-w-full divide-y divide-border-weak">
                    <thead className="sticky top-0 z-10 border-b border-weak bg-primary">
                      <tr>
                        <SortableTableHeader
                          label={t('table.licensePlate')}
                          sortKey="licensePlate"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.vehicle')}
                          sortKey="vehicle"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.contact')}
                          sortKey="contact"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.phone')}
                          sortKey="phone"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.currentSpot')}
                          sortKey="spot"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.violations')}
                          sortKey="violations"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <th
                          scope="col"
                          className="bg-primary px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-secondary"
                        >
                          {t('common.actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-weak">
                      {filteredVehicles.map((vehicle) => {
                        const parkedSpot = getParkedSpot(vehicle.licensePlate);
                        const colorHex = getColorHex(vehicle.color);

                        return (
                          <tr key={vehicle.licensePlate} className="bg-primary transition-colors hover:bg-tertiary">
                            <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-primary lg:px-6">
                              <div className="flex items-center">
                                <Tag className="mr-2 h-4 w-4 text-secondary" aria-hidden />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedVehicle(vehicle);
                                    setShowEditModal(true);
                                  }}
                                  className={textLinkClassName}
                                >
                                  {formatLicensePlate(vehicle.licensePlate)}
                                </button>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              <div className="flex items-center">
                                <Car className="mr-2 h-4 w-4 text-secondary" aria-hidden />
                                {vehicle.make} {vehicle.model}
                                <div
                                  className="ml-2 h-4 w-4 rounded-full"
                                  style={{
                                    backgroundColor: colorHex,
                                    border: vehicle.color === 'White' ? '1px solid #e5e7eb' : 'none',
                                  }}
                                  title={translateColorName(t, vehicle.color)}
                                />
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              <div className="flex items-center">
                                {vehicle.contact || '-'}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              <div className="flex items-center">
                                <Phone className="mr-2 h-4 w-4 text-secondary" aria-hidden />
                                {vehicle.phoneNumber ? (
                                  <a
                                    href={`tel:${vehicle.phoneNumber}`}
                                    className={textLinkClassName}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {formatPhoneDisplay(vehicle.phoneNumber)}
                                  </a>
                                ) : (
                                  '-'
                                )}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              <div className="flex items-center space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handlePark(vehicle)}
                                  className={`inline-flex items-center ${desktopSecondaryButtonClassName}`}
                                >
                                  <ParkingSquare className="mr-1 h-4 w-4" />
                                  {parkedSpot
                                    ? t('common.spotLabel', { label: parkedSpot.label })
                                    : t('vehiclesPage.parkVehicle')}
                                </button>
                                {parkedSpot && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFromSpot(parkedSpot.id)}
                                    className={`!min-h-8 !min-w-8 ${iconButtonClassName}`}
                                    title={t('vehiclesPage.removeFromSpot')}
                                    aria-label={t('a11y.removeFromSpot')}
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm lg:px-6">
                              {(() => {
                                const violationCount = getViolationCountForVehicle(vehicle.licensePlate);
                                return (
                                  <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getViolationSeverityClass(violationCount)}`}
                                  >
                                    <AlertTriangle className="mr-1 h-3 w-3" />
                                    {violationCount}
                                  </span>
                                );
                              })()}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-medium lg:px-6">
                              <div className="flex items-center justify-end space-x-2">
                                {isAdmin && vehicle.phoneNumber && vehicle.phoneNumber.length === 10 && (
                                  <div className="flex items-center space-x-2">
                                    <button
                                      type="button"
                                      onClick={() => handleSendReminder(vehicle)}
                                      disabled={sendingReminder === vehicle.licensePlate}
                                      className={`inline-flex items-center disabled:cursor-not-allowed disabled:opacity-50 ${desktopSecondaryButtonClassName}`}
                                      title={t('vehiclesPage.sendMoveReminder')}
                                    >
                                      {sendingReminder === vehicle.licensePlate ? (
                                        <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                                      ) : (
                                        <MessageSquare className="mr-1 h-4 w-4" />
                                      )}
                                      {sendingReminder === vehicle.licensePlate
                                        ? t('vehicleForm.sending')
                                        : t('vehiclesPage.remind')}
                                    </button>
                                    {reminderStatus?.licensePlate === vehicle.licensePlate && (
                                      <span
                                        className={`text-xs ${
                                          reminderStatus.type === 'success'
                                            ? 'text-success'
                                            : 'text-danger'
                                        }`}
                                      >
                                        {reminderStatus.message}
                                      </span>
                                    )}
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setShowDeleteConfirm(vehicle.licensePlate)}
                                  className={`inline-flex items-center ${destructiveOutlinedButtonClassName}`}
                                >
                                  <Trash2 className="mr-1 h-4 w-4" />
                                  {t('common.delete')}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
        </div>
        </div>
      </KonstaTabScreen>

      <BottomSheet
        open={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        title={t('vehicleForm.registerTitle')}
        maxHeightClass="max-h-[90dvh]"
      >
        <VehicleForm
          spot={{ id: '', label: '', status: 'available', position: { x: 0, y: 0 }, size: { width: 0, height: 0 }, priority: 1, order: 0 }}
          onSave={handleAddVehicle}
          onCancel={() => setShowAddVehicleModal(false)}
          knownVehicles={knownVehicles}
          showChrome={false}
        />
      </BottomSheet>

      <BottomSheet
        open={showEditModal && Boolean(selectedVehicle)}
        onClose={closeEditModal}
        title={t('vehicleForm.editTitle')}
        subtitle={selectedVehicle ? formatLicensePlate(selectedVehicle.licensePlate) : undefined}
        maxHeightClass="max-h-[90dvh]"
      >
        {selectedVehicle ? (
          <VehicleForm
            spot={{ id: '', label: '', status: 'available', position: { x: 0, y: 0 }, size: { width: 0, height: 0 }, priority: 1, order: 0 }}
            existingVehicle={{
              id: '',
              ...selectedVehicle,
              parkingSpotId: '',
              timeParked: new Date().toISOString(),
            }}
            onSave={handleEditVehicle}
            onCancel={closeEditModal}
            knownVehicles={knownVehicles}
            showChrome={false}
          />
        ) : null}
      </BottomSheet>

      <BottomSheet
        open={showParkingModal && Boolean(selectedVehicle)}
        onClose={() => setShowParkingModal(false)}
        title={t('vehiclesPage.selectSpotTitle')}
        subtitle={
          selectedVehicle
            ? t('vehiclesPage.selectSpotVehicle', {
                make: selectedVehicle.make,
                model: selectedVehicle.model,
                plate: formatLicensePlate(selectedVehicle.licensePlate),
              })
            : undefined
        }
        maxHeightClass="max-h-[85dvh]"
      >
        {selectedVehicle ? (
          <div className="p-4">
            <MultiLotParkingSpotPicker
              lots={parkingLots}
              selectedLicensePlate={selectedVehicle.licensePlate}
              getVehicleBySpotId={getVehicleBySpotId}
              onSelectSpot={(spotId) => void handleSpotSelect(spotId)}
            />
          </div>
        ) : null}
      </BottomSheet>

      <ConfirmSheet
        open={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        onConfirm={() => {
          if (showDeleteConfirm) void handleDelete(showDeleteConfirm);
        }}
        title={t('vehiclesPage.deleteVehicleTitle')}
        body={t('vehiclesPage.deleteVehicleBody')}
      />

      <MobileSortSheet
        open={sortSheetOpen}
        onClose={() => setSortSheetOpen(false)}
        title={t('sort.vehiclesBy')}
        options={vehicleSortOptions}
        sortKey={sort.key}
        direction={sort.direction}
        onChange={(key, direction) => setSort({ key, direction })}
      />

      <MobileActionSheet
        open={Boolean(actionsVehicle)}
        onClose={() => setActionsVehicle(null)}
        title={
          actionsVehicle
            ? formatLicensePlate(actionsVehicle.licensePlate)
            : t('common.actions')
        }
        actions={
          actionsVehicle
            ? [
                {
                  id: 'edit',
                  label: t('vehicleForm.editTitle'),
                  onPress: () => {
                    const v = actionsVehicle;
                    setActionsVehicle(null);
                    if (v) openEditVehicle(v);
                  },
                },
                {
                  id: 'park',
                  label: getParkedSpot(actionsVehicle.licensePlate)
                    ? t('vehiclesPage.changeSpot')
                    : t('vehiclesPage.parkVehicle'),
                  onPress: () => handlePark(actionsVehicle),
                },
                ...(isAdmin && actionsVehicle.phoneNumber?.length === 10
                  ? [
                      {
                        id: 'remind',
                        label: t('vehiclesPage.sendMoveReminder'),
                        onPress: () => void handleSendReminder(actionsVehicle),
                      },
                    ]
                  : []),
                {
                  id: 'delete',
                  label: t('common.delete'),
                  destructive: true,
                  onPress: () => setShowDeleteConfirm(actionsVehicle.licensePlate),
                },
              ]
            : []
        }
      />
    </>
  );
}

export default Vehicles;
