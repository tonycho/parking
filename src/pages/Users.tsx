import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HeartHandshake, Loader2, MessageSquare, Pencil, Phone, ShieldCheck } from 'lucide-react';
import { pageBodyScrollInnerClassName } from '../components/PageHeader/PageHeader';
import { KonstaTabScreen } from '../components/konsta/KonstaTabScreen';
import { MobileListRow, MobileListSection } from '../components/mobile/MobileGroupedList';
import { MobileListToolbar } from '../components/mobile/MobileListToolbar';
import { MobileSortSheet } from '../components/mobile/MobileSortSheet';
import { MobileCollapsibleSection } from '../components/mobile/MobileCollapsibleSection';
import { BottomSheet } from '../components/BottomSheet';
import { SlideUpSheetHeader } from '../components/mobile/SlideUpSheetHeader';
import { OverlayPortal } from '../components/OverlayPortal';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  SortableTableHeader,
  compareStrings,
} from '../components/SortableTableHeader';
import { supabase } from '../lib/supabase';
import { apiFetchJson } from '../lib/apiFetch';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import {
  formatAbsoluteDateTime,
  formatCardDateTime,
} from '../lib/formatCardDateTime';
import { useI18n } from '../i18n/I18nProvider';
import { isAppAdmin, parseAppRole } from '../lib/appRole';
import { useParking } from '../hooks/useParking';
import { AppUser } from '../types';
import {
  desktopCompactSelectClassName,
  desktopFieldClassName,
  desktopSecondaryButtonClassName,
  neutralCtaButtonClassName,
  slideUpActionButtonClassName,
  slideUpSecondaryActionButtonClassName,
} from '../components/form/formFieldStyles';
import {
  AppFormMenuItem,
  AppFormSelect,
  AppFormStack,
  AppFormTextField,
} from '../components/mui/AppForm';
import { useSuppressGhostClick } from '../hooks/useSuppressGhostClick';
import type { SelectChangeEvent } from '@mui/material/Select';

type ArrivalAlertLog = {
  id: string;
  license_plate: string;
  recipient_phone: string;
  spot_label: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
};

type RowStatus = { userId: string; type: 'success' | 'error'; message: string };

type UserSortKey = 'name' | 'email' | 'phone' | 'welcomeTeam';
type SortDirection = 'asc' | 'desc';

function mapUserRow(row: Record<string, unknown>): AppUser {
  return {
    id: row.id as string,
    email: row.email as string,
    name: (row.name as string | null) ?? null,
    phoneNumber: (row.phone_number as string | null) ?? null,
    isWelcomeTeam: Boolean(row.is_welcome_team),
    appRole: parseAppRole(row.app_role),
    createdAt: row.created_at as string,
  };
}

const selectClass = desktopCompactSelectClassName;

function formatPhone(digits: string | null): string {
  if (!digits) return '-';
  const d = digits.replace(/\D/g, '');
  if (d.length !== 10) return digits;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

function UserNameDisplay({
  user,
  currentUserId,
}: {
  user: AppUser;
  currentUserId: string | null;
}) {
  const { t } = useI18n();
  const welcomeTeamTitle = user.isWelcomeTeam
    ? user.phoneNumber
      ? t('usersPage.welcomeTeamReceives')
      : t('usersPage.welcomeTeamNeedsPhone')
    : undefined;
  const adminTitle = isAppAdmin(user.appRole) ? t('usersPage.adminMember') : undefined;

  return (
    <span className="inline-flex items-center gap-1.5">
      {user.name || <span className="text-secondary">-</span>}
      {adminTitle ? (
        <span className="inline-flex" role="img" aria-label={adminTitle} title={adminTitle}>
          <ShieldCheck className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
        </span>
      ) : null}
      {user.isWelcomeTeam && welcomeTeamTitle ? (
        <span className="inline-flex" role="img" aria-label={welcomeTeamTitle} title={welcomeTeamTitle}>
          <HeartHandshake
            className={`h-4 w-4 shrink-0 ${user.phoneNumber ? 'text-accent' : 'text-warning'}`}
            aria-hidden
          />
        </span>
      ) : null}
      {user.id === currentUserId && (
        <span className="text-xs text-secondary">{t('common.you')}</span>
      )}
    </span>
  );
}

function Users() {
  const { t, dateLocale } = useI18n();
  const { isAdmin, refreshAppRole } = useParking();
  const isPhoneUi = useMediaQuery('(max-width: 1023px)');

  const formatDateTime = (value: string) =>
    formatAbsoluteDateTime(value, dateLocale);

  const formatLogTime = (value: string) =>
    isPhoneUi ? formatCardDateTime(value, dateLocale) : formatDateTime(value);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [logs, setLogs] = useState<ArrivalAlertLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [rowStatus, setRowStatus] = useState<RowStatus | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: UserSortKey; direction: SortDirection }>({
    key: 'email',
    direction: 'asc',
  });
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const handleSort = (key: UserSortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    let nextUsers: AppUser[] = [];
    let viewerId: string | null = null;
    try {
      const [usersRes, authRes] = await Promise.all([
        supabase
          .from('users')
          .select('id, email, name, phone_number, is_welcome_team, app_role, created_at')
          .order('email'),
        supabase.auth.getUser(),
      ]);
      if (usersRes.error) throw usersRes.error;
      nextUsers = (usersRes.data || []).map(mapUserRow);
      viewerId = authRes.data.user?.id ?? null;
      setUsers(nextUsers);
      setCurrentUserId(viewerId);
    } catch (error) {
      console.error('Error loading users:', error);
      setLoadError(error instanceof Error ? error.message : t('usersPage.loadFailed'));
    } finally {
      setLoading(false);
    }

    const viewer = nextUsers.find((u) => u.id === viewerId) ?? null;
    const canLoadArrivalLogs = isAdmin || Boolean(viewer?.isWelcomeTeam);
    if (!canLoadArrivalLogs) {
      setLogs([]);
      return;
    }

    try {
      const logsRes = await supabase
        .from('arrival_alert_logs')
        .select('id, license_plate, recipient_phone, spot_label, status, error_message, created_at')
        .order('created_at', { ascending: false })
        .limit(20);
      if (logsRes.error) {
        console.warn('Arrival alert logs unavailable:', logsRes.error);
        setLogs([]);
        return;
      }
      setLogs((logsRes.data || []) as ArrivalAlertLog[]);
    } catch (error) {
      console.warn('Arrival alert logs unavailable:', error);
      setLogs([]);
    }
  }, [isAdmin, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateUser = async (userId: string, patch: Record<string, unknown>) => {
    if (!isAdmin) {
      throw new Error(t('usersPage.adminOnlyEdit'));
    }
    const { error } = await supabase.from('users').update(patch).eq('id', userId);
    if (error) throw error;
    await loadData();
  };

  const handleSetWelcomeTeam = async (user: AppUser, isWelcomeTeam: boolean) => {
    if (!isAdmin) return;
    setBusyUserId(user.id);
    setRowStatus(null);
    try {
      await updateUser(user.id, { is_welcome_team: isWelcomeTeam });
    } catch (error) {
      setRowStatus({
        userId: user.id,
        type: 'error',
        message: error instanceof Error ? error.message : t('usersPage.updateFailed'),
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleSendTest = async (user: AppUser) => {
    if (!user.phoneNumber) return;
    setBusyUserId(user.id);
    setRowStatus(null);
    try {
      await apiFetchJson('/api/notifications/test-sms', {
        method: 'POST',
        body: {
          to: user.phoneNumber,
          message: t('usersPage.testSmsBody'),
        },
      });
      setRowStatus({ userId: user.id, type: 'success', message: t('usersPage.testSent') });
    } catch (error) {
      setRowStatus({
        userId: user.id,
        type: 'error',
        message: error instanceof Error ? error.message : t('usersPage.sendFailed'),
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const sortedUsers = useMemo(() => {
    const query = searchQuery.toLowerCase();
    const filtered = users.filter((user) => {
      const email = user.email ?? '';
      const name = user.name ?? '';
      const phone = user.phoneNumber ?? '';
      return (
        email.toLowerCase().includes(query) ||
        name.toLowerCase().includes(query) ||
        phone.includes(query)
      );
    });

    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sort.key) {
        case 'name':
          cmp = compareStrings(a.name ?? '', b.name ?? '');
          break;
        case 'email':
          cmp = compareStrings(a.email ?? '', b.email ?? '');
          break;
        case 'phone':
          cmp = compareStrings(a.phoneNumber ?? '', b.phoneNumber ?? '');
          break;
        case 'welcomeTeam':
          cmp = Number(a.isWelcomeTeam) - Number(b.isWelcomeTeam);
          break;
      }
      return cmp * dir;
    });
  }, [users, searchQuery, sort]);

  const nameByPhone = new Map(users.filter((u) => u.phoneNumber).map((u) => [u.phoneNumber!, u.name || u.email]));

  const currentAppUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId],
  );
  const canSeeArrivalAlerts = isAdmin || Boolean(currentAppUser?.isWelcomeTeam);

  const visibleArrivalLogs = useMemo(() => {
    if (!canSeeArrivalAlerts) return [];
    if (isAdmin) return logs;
    const digits = currentAppUser?.phoneNumber?.replace(/\D/g, '') ?? '';
    if (digits.length !== 10) return [];
    return logs.filter((log) => log.recipient_phone.replace(/\D/g, '') === digits);
  }, [canSeeArrivalAlerts, currentAppUser?.phoneNumber, isAdmin, logs]);

  const userSortOptions = useMemo(
    () =>
      [
        { key: 'name' as const, label: t('usersPage.sortName') },
        { key: 'email' as const, label: t('usersPage.sortEmail') },
        { key: 'phone' as const, label: t('usersPage.sortPhone') },
        { key: 'welcomeTeam' as const, label: t('usersPage.sortWelcomeTeam') },
      ] satisfies { key: UserSortKey; label: string }[],
    [t],
  );

  const userSortLabel =
    userSortOptions.find((o) => o.key === sort.key)?.label ?? t('common.sortBy');

  return (
    <>
      <KonstaTabScreen
        title={t('usersPage.title')}
        subtitle={t('usersPage.subtitle')}
        toolbar={
          <MobileListToolbar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder={t('usersPage.searchPlaceholder')}
            sortLabel={userSortLabel}
            onSortPress={() => setSortSheetOpen(true)}
          />
        }
      >
        <div
          className={`${pageBodyScrollInnerClassName} min-h-min !pt-1 max-lg:!px-0 max-lg:!pb-[max(6rem,env(safe-area-inset-bottom))]`}
        >
        {loadError && (
          <div className="mb-4 rounded-sm border border-weak bg-danger-weak p-3 text-sm text-danger">{loadError}</div>
        )}

        <div className="max-lg:overflow-visible lg:overflow-hidden lg:rounded-sm lg:border lg:border-weak lg:bg-primary">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-11 bg-tertiary rounded-sm animate-pulse" />
              ))}
            </div>
          ) : sortedUsers.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-sm text-secondary">{t('usersPage.empty')}</div>
          ) : (
            <>
              <div className="lg:hidden">
                <MobileListSection>
                  {sortedUsers.map((user) => (
                    <MobileListRow
                      key={user.id}
                      primary={<UserNameDisplay user={user} currentUserId={currentUserId} />}
                      secondary={
                        <>
                          <span className="block truncate">{user.email}</span>
                          <span className="block">{formatPhone(user.phoneNumber)}</span>
                        </>
                      }
                      onClick={isAdmin ? () => setEditingUser(user) : undefined}
                      showChevron={isAdmin}
                    />
                  ))}
                </MobileListSection>
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="min-w-full divide-y divide-border-weak">
                  <thead className="sticky top-0 z-10 border-b border-weak bg-primary">
                    <tr>
                      <SortableTableHeader
                        label={t('common.name')}
                        sortKey="name"
                        activeKey={sort.key}
                        direction={sort.direction}
                        onSort={handleSort}
                      />
                      <SortableTableHeader
                        label={t('table.email')}
                        sortKey="email"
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
                        label={t('table.welcomeTeam')}
                        sortKey="welcomeTeam"
                        activeKey={sort.key}
                        direction={sort.direction}
                        onSort={handleSort}
                      />
                      {isAdmin ? (
                        <th
                          scope="col"
                          className="bg-primary px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-secondary"
                        >
                          {t('common.actions')}
                        </th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-weak">
                    {sortedUsers.map((user) => {
                      const isBusy = busyUserId === user.id;
                      const status = rowStatus?.userId === user.id ? rowStatus : null;
                      return (
                        <tr key={user.id} className="transition-colors hover:bg-tertiary">
                          <td className="whitespace-nowrap px-4 py-4 text-sm text-primary lg:px-6">
                            <UserNameDisplay user={user} currentUserId={currentUserId} />
                          </td>
                          <td className="max-w-[12rem] truncate whitespace-nowrap px-4 py-4 text-sm text-secondary lg:max-w-none lg:px-6">
                            {user.email}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-sm text-secondary lg:px-6">
                            <span className="inline-flex items-center">
                              <Phone className="mr-2 h-4 w-4" aria-hidden />
                              {formatPhone(user.phoneNumber)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-sm lg:px-6">
                            {isAdmin ? (
                              <>
                                <select
                                  value={user.isWelcomeTeam ? 'yes' : 'no'}
                                  disabled={isBusy}
                                  onChange={(e) => void handleSetWelcomeTeam(user, e.target.value === 'yes')}
                                  className={selectClass}
                                  aria-label={t('a11y.welcomeTeamFor', { email: user.email })}
                                >
                                  <option value="no">{t('common.no')}</option>
                                  <option value="yes">{t('common.yes')}</option>
                                </select>
                                {user.isWelcomeTeam && !user.phoneNumber && (
                                  <p className="mt-1 text-xs text-warning">{t('usersPage.phoneForTexts')}</p>
                                )}
                              </>
                            ) : user.isWelcomeTeam ? (
                              t('common.yes')
                            ) : (
                              t('common.no')
                            )}
                          </td>
                          {isAdmin ? (
                            <td className="whitespace-nowrap px-4 py-4 text-right text-sm lg:px-6">
                              <div className="flex items-center justify-end gap-2">
                                {status && (
                                  <span
                                    className={`text-xs ${status.type === 'success' ? 'text-success' : 'text-danger'}`}
                                  >
                                    {status.message}
                                  </span>
                                )}
                                {user.isWelcomeTeam && user.phoneNumber && (
                                  <button
                                    type="button"
                                    onClick={() => void handleSendTest(user)}
                                    disabled={isBusy}
                                    className="inline-flex items-center rounded-xs border border-weak px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-hover disabled:opacity-50"
                                  >
                                    {isBusy ? (
                                      <Loader2 className="mr-1 animate-spin" size={14} />
                                    ) : (
                                      <MessageSquare className="mr-1" size={14} />
                                    )}
                                    {t('usersPage.sendTest')}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setEditingUser(user)}
                                  className="rounded-xs p-1.5 text-secondary transition-colors hover:bg-hover hover:text-primary"
                                  aria-label={t('a11y.editUser', { email: user.email })}
                                >
                                  <Pencil size={16} />
                                </button>
                              </div>
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {canSeeArrivalAlerts ? (
        <MobileCollapsibleSection
          title={t('usersPage.arrivalAlertsTitle')}
          description={t('usersPage.arrivalAlertsDescription')}
        >
          {visibleArrivalLogs.length === 0 ? (
            <div className="flex items-center justify-center rounded-sm border border-weak bg-primary py-10 text-sm text-secondary">
              {t('usersPage.noArrivalAlerts')}
            </div>
          ) : (
            <div className="divide-y divide-border-weak rounded-sm border border-weak bg-primary">
              {visibleArrivalLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span className="text-primary">
                    {log.license_plate
                      ? formatLicensePlate(log.license_plate)
                      : t('common.none')}
                    {log.spot_label && (
                      <span className="text-secondary">
                        {' · '}
                        {t('usersPage.spotInLog', { label: log.spot_label })}
                      </span>
                    )}
                    <span className="text-secondary">
                      {' '}
                      → {nameByPhone.get(log.recipient_phone) ?? formatPhone(log.recipient_phone)}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-xs">
                    <span
                      className={
                        log.status === 'success'
                          ? 'text-success'
                          : log.status === 'error'
                            ? 'text-danger'
                            : 'text-secondary'
                      }
                      title={log.error_message ?? undefined}
                    >
                      {log.status === 'success'
                        ? t('usersPage.alertStatusSuccess')
                        : log.status === 'error'
                          ? t('usersPage.alertStatusError')
                          : log.status}
                    </span>
                    <span className="text-secondary" title={formatDateTime(log.created_at)}>
                      {formatLogTime(log.created_at)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </MobileCollapsibleSection>
        ) : null}
        </div>
      </KonstaTabScreen>

      {isAdmin && editingUser && (
        <EditUserModal
          user={editingUser}
          isPhoneUi={isPhoneUi}
          canManageWelcomeTeam={isAdmin}
          canEditAppRole={isAdmin}
          onClose={() => setEditingUser(null)}
          onSave={async (patch) => {
            await updateUser(editingUser.id, patch);
            if (editingUser.id === currentUserId && 'app_role' in patch) {
              await refreshAppRole();
            }
            setEditingUser(null);
          }}
          onSendTest={handleSendTest}
          busyUserId={busyUserId}
          rowStatus={rowStatus}
        />
      )}

      <MobileSortSheet
        open={sortSheetOpen}
        onClose={() => setSortSheetOpen(false)}
        title={t('sort.usersBy')}
        options={userSortOptions}
        sortKey={sort.key}
        direction={sort.direction}
        onChange={(key, direction) => setSort({ key, direction })}
      />
    </>
  );
}

function welcomeTeamNotificationHint(
  t: (key: string) => string,
  isWelcomeTeam: boolean,
  phoneDigits: string,
): string | null {
  if (!isWelcomeTeam) return null;
  if (phoneDigits.length === 10) return t('usersPage.welcomeTeamReceives');
  return t('usersPage.welcomeTeamNeedsPhone');
}

type EditUserModalProps = {
  user: AppUser;
  isPhoneUi: boolean;
  canManageWelcomeTeam: boolean;
  canEditAppRole: boolean;
  onClose: () => void;
  onSave: (patch: Record<string, unknown>) => Promise<void>;
  onSendTest: (user: AppUser) => Promise<void>;
  busyUserId: string | null;
  rowStatus: RowStatus | null;
};

function EditUserModal({
  user,
  isPhoneUi,
  canManageWelcomeTeam,
  canEditAppRole,
  onClose,
  onSave,
  onSendTest,
  busyUserId,
  rowStatus,
}: EditUserModalProps) {
  const { t } = useI18n();
  const [name, setName] = useState(user.name ?? '');
  const [phone, setPhone] = useState(user.phoneNumber ?? '');
  const [isWelcomeTeam, setIsWelcomeTeam] = useState(user.isWelcomeTeam);
  const [appRole, setAppRole] = useState(user.appRole);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isGhostClick } = useSuppressGhostClick(700, user.id);
  const [mobileSelectOpen, setMobileSelectOpen] = useState<string | null>(null);

  const blockGhostSelectInteraction = (event: React.SyntheticEvent) => {
    if (!isGhostClick()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).blur();
  };

  const mobileSelectOpenProps = (fieldKey: string) => ({
    open: mobileSelectOpen === fieldKey,
    onOpen: () => {
      if (isGhostClick()) return;
      setMobileSelectOpen(fieldKey);
    },
    onClose: () => setMobileSelectOpen(null),
    onMouseDown: blockGhostSelectInteraction,
    onTouchEnd: blockGhostSelectInteraction,
    onFocus: blockGhostSelectInteraction,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const phoneInvalid = phone.length > 0 && phone.length !== 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInvalid) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim() || null,
        phone_number: phone || null,
        ...(canManageWelcomeTeam ? { is_welcome_team: isWelcomeTeam } : {}),
        ...(canEditAppRole ? { app_role: appRole } : {}),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('usersPage.saveFailed'));
      setSaving(false);
    }
  };

  const inputClass = `${desktopFieldClassName} text-base`;

  const isBusy = busyUserId === user.id;
  const status = rowStatus?.userId === user.id ? rowStatus : null;

  const welcomeNotifyHint = welcomeTeamNotificationHint(t, isWelcomeTeam, phone);

  const welcomeTeamFields =
    canManageWelcomeTeam || isWelcomeTeam ? (
      isPhoneUi ? (
        <>
          {canManageWelcomeTeam ? (
            <AppFormSelect
              id="edit-user-welcome-team"
              label={t('usersPage.welcomeTeam')}
              value={isWelcomeTeam ? 'yes' : 'no'}
              {...mobileSelectOpenProps('welcomeTeam')}
              onChange={(e: SelectChangeEvent<string>) => setIsWelcomeTeam(e.target.value === 'yes')}
            >
              <AppFormMenuItem value="no">{t('common.no')}</AppFormMenuItem>
              <AppFormMenuItem value="yes">{t('common.yes')}</AppFormMenuItem>
            </AppFormSelect>
          ) : (
            <p className="text-sm text-secondary">{t('usersPage.welcomeTeamMember')}</p>
          )}
          {welcomeNotifyHint ? (
            <p className="text-xs text-secondary">{welcomeNotifyHint}</p>
          ) : null}
        </>
      ) : (
        <div>
          {canManageWelcomeTeam ? (
            <>
              <label className="mb-1 block text-sm font-medium text-primary">{t('usersPage.welcomeTeam')}</label>
              <select
                value={isWelcomeTeam ? 'yes' : 'no'}
                onChange={(e) => setIsWelcomeTeam(e.target.value === 'yes')}
                className={`${selectClass} min-h-11 w-full text-base`}
              >
                <option value="no">{t('common.no')}</option>
                <option value="yes">{t('common.yes')}</option>
              </select>
            </>
          ) : (
            <p className="text-sm text-secondary">{t('usersPage.welcomeTeamMember')}</p>
          )}
          {welcomeNotifyHint ? (
            <p className="mt-1 text-xs text-secondary">{welcomeNotifyHint}</p>
          ) : null}
        </div>
      )
    ) : null;

  const appRoleFields =
    canEditAppRole &&
    (isPhoneUi ? (
      <>
        <AppFormSelect
          id="edit-user-app-role"
          label={t('usersPage.appRole')}
          value={appRole}
          {...mobileSelectOpenProps('appRole')}
          onChange={(e: SelectChangeEvent<string>) =>
            setAppRole(e.target.value === 'admin' ? 'admin' : 'user')
          }
        >
          <AppFormMenuItem value="user">{t('usersPage.appRoleUser')}</AppFormMenuItem>
          <AppFormMenuItem value="admin">{t('usersPage.appRoleAdmin')}</AppFormMenuItem>
        </AppFormSelect>
        <p className="text-xs text-secondary">{t('usersPage.appRoleHint')}</p>
      </>
    ) : (
      <div>
        <label className="mb-1 block text-sm font-medium text-primary">{t('usersPage.appRole')}</label>
        <select
          value={appRole}
          onChange={(e) => setAppRole(e.target.value === 'admin' ? 'admin' : 'user')}
          className={`${selectClass} min-h-11 w-full text-base`}
        >
          <option value="user">{t('usersPage.appRoleUser')}</option>
          <option value="admin">{t('usersPage.appRoleAdmin')}</option>
        </select>
        <p className="mt-1 text-xs text-secondary">{t('usersPage.appRoleHint')}</p>
      </div>
    ));

  const formBody = (
    <>
      <div className="space-y-4 p-4">
        <p className="text-sm text-secondary">{user.email}</p>
        {isPhoneUi ? (
          <AppFormStack>
            <AppFormTextField
              label={t('common.name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('usersPage.namePlaceholder')}
            />
            <AppFormTextField
              label={t('usersPage.mobilePhone')}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder={t('usersPage.phonePlaceholder')}
              error={phoneInvalid}
              helperText={phoneInvalid ? t('usersPage.phoneInvalid') : undefined}
              slotProps={{ htmlInput: { inputMode: 'tel' } }}
            />
            {welcomeTeamFields}
            {appRoleFields}
          </AppFormStack>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium text-primary">{t('common.name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder={t('usersPage.namePlaceholder')}
                autoFocus
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-primary">{t('usersPage.mobilePhone')}</label>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className={inputClass}
                placeholder={t('usersPage.phonePlaceholder')}
              />
              {phoneInvalid && <p className="mt-1 text-xs text-danger">{t('usersPage.phoneInvalid')}</p>}
            </div>
            {welcomeTeamFields}
            {appRoleFields}
          </>
        )}
        {isWelcomeTeam && phone.length === 10 && (
          <button
            type="button"
            onClick={() => void onSendTest(user)}
            disabled={isBusy}
            className={`inline-flex w-full items-center justify-center ${slideUpSecondaryActionButtonClassName} disabled:opacity-50`}
          >
            {isBusy ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <MessageSquare className="mr-2 h-4 w-4" aria-hidden />
            )}
            {t('usersPage.sendTest')}
          </button>
        )}
        {status && (
          <p className={`text-sm ${status.type === 'success' ? 'text-success' : 'text-danger'}`}>
            {status.message}
          </p>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>

      <div
        className={`flex gap-2 border-t border-weak px-4 py-3 ${
          isPhoneUi ? 'shrink-0 flex-col bg-primary' : 'justify-end'
        }`}
      >
        <button
          type="submit"
          disabled={saving || phoneInvalid}
          className={`inline-flex items-center justify-center ${
            isPhoneUi
              ? `w-full ${slideUpActionButtonClassName}`
              : `px-4 py-2 text-sm ${neutralCtaButtonClassName}`
          }`}
        >
          {saving && <Loader2 className="mr-2 animate-spin" size={16} />}
          {t('common.save')}
        </button>
        {!isPhoneUi ? (
          <button
            type="button"
            onClick={onClose}
            className={desktopSecondaryButtonClassName}
          >
            {t('common.cancel')}
          </button>
        ) : null}
      </div>
    </>
  );

  if (isPhoneUi) {
    return (
      <BottomSheet
        open={true}
        onClose={onClose}
        title={t('usersPage.editUser')}
        size="full"
        swipeToDismiss
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          {formBody}
        </form>
      </BottomSheet>
    );
  }

  return (
    <OverlayPortal>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center px-2 py-4 sm:px-4">
          <div className="fixed inset-0 bg-black/40" onClick={onClose} />
          <form
            onSubmit={handleSubmit}
            className="relative w-[calc(100vw-1rem)] rounded-sm border border-weak bg-primary sm:w-full sm:max-w-md"
          >
            <SlideUpSheetHeader title={t('usersPage.editUser')} onClose={onClose} />
            {formBody}
          </form>
        </div>
      </div>
    </OverlayPortal>
  );
}

export default Users;
