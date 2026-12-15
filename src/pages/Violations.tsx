import { useMemo, useState } from 'react';
import { AlertTriangle, Car, Plus, Tag } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useParkingData } from '../hooks/useParking';
import { useViolations } from '../hooks/useViolations';
import {
  pageBodyScrollInnerClassName,
} from '../components/PageHeader/PageHeader';
import ViolationRecordForm from '../components/ViolationRecordForm';
import { BottomSheet } from '../components/BottomSheet';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { EmptyState } from '../components/EmptyState';
import { ViolationHistoryList } from '../components/ViolationHistoryList';
import {
  desktopSecondaryButtonClassName,
  headerIconButtonClassName,
  textLinkClassName,
} from '../components/form/formFieldStyles';
import { KonstaTabScreen } from '../components/konsta/KonstaTabScreen';
import { MobileListRow, MobileListSection } from '../components/mobile/MobileGroupedList';
import { getViolationSeverityClass } from '../lib/violationSeverity';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { MobileListToolbar } from '../components/mobile/MobileListToolbar';
import { MobileSortSheet } from '../components/mobile/MobileSortSheet';
import {
  SortableTableHeader,
  SortDirection,
  compareStrings,
} from '../components/SortableTableHeader';
import { Violation } from '../types';
import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import {
  formatAbsoluteDateTime,
  formatCardDateTime,
} from '../lib/formatCardDateTime';

type ViolationSortKey = 'licensePlate' | 'vehicle' | 'count' | 'latest' | 'contact';

type GroupedViolation = {
  licensePlate: string;
  make?: string;
  model?: string;
  color?: string;
  contact?: string;
  phoneNumber?: string;
  violations: Violation[];
  latestViolation: string;
};

function Violations() {
  const { t, dateLocale } = useI18n();
  const navigate = useNavigate();
  const isPhoneUi = useMediaQuery('(max-width: 1023px)');

  const formatDateTime = (dateString: string) =>
    formatAbsoluteDateTime(dateString, dateLocale);

  const formatListTime = (dateString: string) =>
    isPhoneUi
      ? formatCardDateTime(dateString, dateLocale)
      : formatDateTime(dateString);
  const { knownVehicles, parkingLot } = useParkingData();
  const { violations, loading, recordViolation, deleteViolation } = useViolations(parkingLot?.id || null);

  const [searchQuery, setSearchQuery] = useState('');
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyLicensePlate, setHistoryLicensePlate] = useState('');
  const [sort, setSort] = useState<{ key: ViolationSortKey; direction: SortDirection }>({
    key: 'latest',
    direction: 'desc',
  });
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const handleSort = (key: ViolationSortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: key === 'latest' || key === 'count' ? 'desc' : 'asc' }
    );
  };

  const handleRecordViolation = async (violationData: {
    licensePlate: string;
    make?: string;
    model?: string;
    color?: string;
    notes?: string;
  }) => {
    if (!parkingLot?.id) return;

    await recordViolation({
      licensePlate: violationData.licensePlate,
      make: violationData.make,
      model: violationData.model,
      color: violationData.color,
      notes: violationData.notes,
      parkingLotId: parkingLot.id,
    });

    setShowRecordModal(false);
  };

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const confirmDeleteViolation = async () => {
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    if (id) await deleteViolation(id);
  };

  const handleViewHistory = (licensePlate: string) => {
    if (isPhoneUi) {
      navigate(`/violations/history/${encodeURIComponent(licensePlate)}`);
      return;
    }
    setHistoryLicensePlate(licensePlate);
    setShowHistoryModal(true);
  };

  const violationSortOptions = useMemo(
    () =>
      [
        { key: 'latest' as const, label: t('violationsPage.sortLatest') },
        { key: 'licensePlate' as const, label: t('violationsPage.sortLicensePlate') },
        { key: 'vehicle' as const, label: t('violationsPage.sortVehicle') },
        { key: 'count' as const, label: t('violationsPage.sortCount') },
        { key: 'contact' as const, label: t('violationsPage.sortContact') },
      ] satisfies { key: ViolationSortKey; label: string }[],
    [t],
  );

  const violationSortLabel =
    violationSortOptions.find((o) => o.key === sort.key)?.label ?? t('common.sortBy');

  const openRecordViolation = () => {
    if (isPhoneUi) {
      navigate('/violations/new');
      return;
    }
    setShowRecordModal(true);
  };

  const sortedGroups = useMemo(() => {
    const query = searchQuery.toLowerCase();
    const filtered = violations.filter((violation) => {
      return (
        violation.licensePlate.toLowerCase().includes(query) ||
        (violation.contact && violation.contact.toLowerCase().includes(query)) ||
        (violation.make && violation.make.toLowerCase().includes(query)) ||
        (violation.model && violation.model.toLowerCase().includes(query)) ||
        (violation.phoneNumber && violation.phoneNumber.includes(query))
      );
    });

    const grouped = filtered.reduce(
      (acc, violation) => {
        const plateKey = violation.licensePlate.toLowerCase();
        if (!acc[plateKey]) {
          acc[plateKey] = {
            licensePlate: formatLicensePlate(violation.licensePlate),
            make: violation.make,
            model: violation.model,
            color: violation.color,
            contact: violation.contact,
            phoneNumber: violation.phoneNumber,
            violations: [],
            latestViolation: violation.violationTime,
          };
        }
        acc[plateKey].violations.push(violation);

        if (new Date(violation.violationTime) > new Date(acc[plateKey].latestViolation)) {
          acc[plateKey].latestViolation = violation.violationTime;
          acc[plateKey].make = violation.make || acc[plateKey].make;
          acc[plateKey].model = violation.model || acc[plateKey].model;
          acc[plateKey].color = violation.color || acc[plateKey].color;
          acc[plateKey].contact = violation.contact || acc[plateKey].contact;
          acc[plateKey].phoneNumber = violation.phoneNumber || acc[plateKey].phoneNumber;
        }

        return acc;
      },
      {} as Record<string, GroupedViolation>
    );

    const dir = sort.direction === 'asc' ? 1 : -1;

    return Object.values(grouped).sort((a, b) => {
      let cmp = 0;
      switch (sort.key) {
        case 'licensePlate':
          cmp = compareStrings(a.licensePlate, b.licensePlate);
          break;
        case 'vehicle':
          cmp = compareStrings(
            `${a.make ?? ''} ${a.model ?? ''}`.trim(),
            `${b.make ?? ''} ${b.model ?? ''}`.trim()
          );
          break;
        case 'count':
          cmp = a.violations.length - b.violations.length;
          break;
        case 'latest':
          cmp = new Date(a.latestViolation).getTime() - new Date(b.latestViolation).getTime();
          break;
        case 'contact':
          cmp = compareStrings(a.contact ?? '', b.contact ?? '');
          break;
      }
      return cmp * dir;
    });
  }, [violations, searchQuery, sort]);

  const historyViolations = violations
    .filter((v) => v.licensePlate.toLowerCase() === historyLicensePlate.toLowerCase())
    .sort((a, b) => new Date(b.violationTime).getTime() - new Date(a.violationTime).getTime());

  return (
    <>
      <KonstaTabScreen
        title={t('violationsPage.title')}
        subtitle={t('violationsPage.subtitle')}
        trailing={
          <button
            type="button"
            onClick={openRecordViolation}
            className={headerIconButtonClassName}
            aria-label={t('violationsPage.recordViolation')}
          >
            <Plus className="h-6 w-6" strokeWidth={2.25} aria-hidden />
          </button>
        }
        toolbar={
          <MobileListToolbar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder={t('violationsPage.searchPlaceholder')}
            sortLabel={violationSortLabel}
            onSortPress={() => setSortSheetOpen(true)}
          />
        }
      >
        <div className={`${pageBodyScrollInnerClassName} !pt-1 max-lg:!px-0 max-lg:!pb-4`}>
          <div className="overflow-hidden lg:rounded-sm lg:border lg:border-weak lg:bg-[var(--color-primary-bg)]">
            {loading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-11 animate-pulse rounded-sm bg-tertiary" />
                ))}
              </div>
            ) : sortedGroups.length === 0 ? (
              <EmptyState icon={AlertTriangle} message={t('violationsPage.empty')} />
            ) : (
              <>
                <div className="lg:hidden">
                  <MobileListSection>
                    {sortedGroups.map((group) => {
                      const totalCount = group.violations.length;
                      const vehicleLine =
                        group.make || group.model
                          ? `${group.make ?? ''} ${group.model ?? ''}${
                              group.color
                                ? ` (${translateColorName(t, group.color)})`
                                : ''
                            }`.trim()
                          : undefined;
                      return (
                        <MobileListRow
                          key={group.licensePlate}
                          primary={formatLicensePlate(group.licensePlate)}
                          secondary={
                            <>
                              {vehicleLine ? <span className="block">{vehicleLine}</span> : null}
                              <span
                                className="block"
                                title={formatDateTime(group.latestViolation)}
                              >
                                {t('violationsPage.latestLabel', {
                                  time: formatListTime(group.latestViolation),
                                })}
                              </span>
                              {group.contact ? (
                                <span className="block">{group.contact}</span>
                              ) : null}
                            </>
                          }
                          meta={
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getViolationSeverityClass(totalCount)}`}
                            >
                              <AlertTriangle className="mr-1 h-3 w-3" aria-hidden />
                              {totalCount}
                            </span>
                          }
                          onClick={() => handleViewHistory(group.licensePlate)}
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
                          label={t('table.violations')}
                          sortKey="count"
                          activeKey={sort.key}
                          direction={sort.direction}
                          onSort={handleSort}
                        />
                        <SortableTableHeader
                          label={t('table.latest')}
                          sortKey="latest"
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
                        <th
                          scope="col"
                          className="bg-primary px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-secondary"
                        >
                          {t('common.actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-weak">
                      {sortedGroups.map((group) => {
                        const totalCount = group.violations.length;
                        return (
                          <tr
                            key={group.licensePlate}
                            className="bg-primary transition-colors hover:bg-tertiary"
                          >
                            <td className="whitespace-nowrap px-4 py-4 text-sm font-medium lg:px-6">
                              <div className="flex items-center">
                                <Tag className="mr-2 h-4 w-4 text-secondary" aria-hidden />
                                <button
                                  type="button"
                                  onClick={() => handleViewHistory(group.licensePlate)}
                                  className={textLinkClassName}
                                >
                                  {formatLicensePlate(group.licensePlate)}
                                </button>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              <div className="flex items-center">
                                <Car className="mr-2 h-4 w-4 text-secondary" aria-hidden />
                                {group.make || group.model ? (
                                  <>
                                    {group.make} {group.model}
                                    {group.color && (
                                      <span className="ml-1">({translateColorName(t, group.color)})</span>
                                    )}
                                  </>
                                ) : (
                                  '-'
                                )}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm lg:px-6">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getViolationSeverityClass(totalCount)}`}
                              >
                                <AlertTriangle className="mr-1 h-3 w-3" aria-hidden />
                                {totalCount}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              {formatDateTime(group.latestViolation)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                              {group.contact || t('common.none')}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-right text-sm lg:px-6">
                              <button
                                type="button"
                                onClick={() => handleViewHistory(group.licensePlate)}
                                className={`inline-flex items-center !px-3 !py-1.5 !text-xs ${desktopSecondaryButtonClassName}`}
                              >
                                {t('violationsPage.viewHistory')}
                              </button>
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
        open={showRecordModal}
        onClose={() => setShowRecordModal(false)}
        title={t('violationForm.title')}
        subtitle={t('violationForm.subtitle')}
        maxHeightClass="max-h-[90dvh]"
      >
        <ViolationRecordForm
          onSubmit={handleRecordViolation}
          onCancel={() => setShowRecordModal(false)}
          knownVehicles={knownVehicles}
          violations={violations}
          showChrome={false}
        />
      </BottomSheet>

      <BottomSheet
        open={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title={t('violationsPage.historyTitle')}
        subtitle={t('violationsPage.historyPlate', {
          plate: formatLicensePlate(historyLicensePlate),
        })}
        maxHeightClass="max-h-[85dvh]"
      >
        <ViolationHistoryList
          violations={historyViolations}
          onDelete={(id) => setPendingDeleteId(id)}
        />
      </BottomSheet>

      <ConfirmSheet
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => void confirmDeleteViolation()}
        title={t('violationsPage.deleteTitle')}
        body={t('violationsPage.deleteConfirm')}
      />

      <MobileSortSheet
        open={sortSheetOpen}
        onClose={() => setSortSheetOpen(false)}
        title={t('sort.violationsBy')}
        options={violationSortOptions}
        sortKey={sort.key}
        direction={sort.direction}
        onChange={(key, direction) => setSort({ key, direction })}
      />
    </>
  );
}

export default Violations;