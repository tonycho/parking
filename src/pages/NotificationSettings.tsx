import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { CHURCH_NOTIFICATION_TIMEZONE } from '../lib/churchNotification';
import { supabase } from '../lib/supabase';
import { apiFetchJson } from '../lib/apiFetch';
import type { NotificationJobLogRow, NotificationSettingsRow, RecurrenceType } from '../types';
import {
  PageHeader,
  pageBodyScrollClassName,
  pageBodyScrollInnerClassName,
} from '../components/PageHeader/PageHeader';
import { MobileLargeTitle } from '../components/mobile/MobileLargeTitle';
import { MobileInlineAccordion } from '../components/mobile/MobileInlineAccordion';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useI18n } from '../i18n/I18nProvider';

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

const defaultRow = (): Omit<NotificationSettingsRow, 'id' | 'created_at' | 'updated_at' | 'last_fired_at' | 'last_fired_key'> => ({
  enabled: false,
  spot_prefix: 'B',
  message_template:
    'Hi {{contact}}! Reminder from ParkSmart: your vehicle ({{license_plate}}) in spot {{spot}}. Second service starts soon. Thank you!',
  send_time: '10:45:00',
  timezone: CHURCH_NOTIFICATION_TIMEZONE,
  days_of_week: [0],
  recurrence_type: 'weekly',
  cron_expression: null,
  ringcentral_from_number: null,
  parking_lot_id: null,
});

function timeInputValue(sendTime: string): string {
  const parts = sendTime.split(':');
  const h = parts[0] || '10';
  const m = parts[1] || '45';
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

function toSendTime(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return `${(h || '10').padStart(2, '0')}:${(m || '45').padStart(2, '0')}:00`;
}

type RingCentralUiStatus = 'loading' | 'not_configured' | 'checking' | 'verified' | 'invalid';

function NotificationSettings() {
  const { t } = useI18n();
  const isPhoneUi = useMediaQuery('(max-width: 1023px)');
  const dayLabels = useMemo(() => WEEKDAY_KEYS.map((key) => t(`weekdays.${key}`)), [t]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingId, setSettingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultRow);
  const [logs, setLogs] = useState<NotificationJobLogRow[]>([]);
  const [connected, setConnected] = useState(false);
  const [usingJwtEnv, setUsingJwtEnv] = useState(false);
  const [rcUiStatus, setRcUiStatus] = useState<RingCentralUiStatus>('loading');
  const [rcUiDetail, setRcUiDetail] = useState<string | null>(null);
  const [testPhone, setTestPhone] = useState('');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ count: number } | null>(null);

  const fetchRingCentralValidation = useCallback(
    () =>
      apiFetchJson<{ ok: boolean; error?: string }>('/api/notifications/validate-ringcentral', {
        method: 'POST',
        body: '{}',
      }),
    []
  );

  const loadLogs = useCallback(
    async (sid: string) => {
      const { data } = await supabase
        .from('notification_job_logs')
        .select('*')
        .eq('notification_setting_id', sid)
        .order('created_at', { ascending: false })
        .limit(25);
      setLogs((data as NotificationJobLogRow[]) || []);
    },
    []
  );

  const load = useCallback(async () => {
    setLoading(true);
    setRcUiStatus('loading');
    setRcUiDetail(null);
    try {
      const { data: row, error } = await supabase
        .from('notification_settings')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      let r: NotificationSettingsRow;
      if (!row) {
        const ins = { ...defaultRow() };
        const { data: created, error: cErr } = await supabase
          .from('notification_settings')
          .insert(ins)
          .select('*')
          .single();
        if (cErr) throw cErr;
        r = created as NotificationSettingsRow;
      } else {
        r = row as NotificationSettingsRow;
      }

      setSettingId(r.id);
      setForm({
        enabled: r.enabled,
        spot_prefix: r.spot_prefix,
        message_template: r.message_template,
        send_time: r.send_time,
        timezone: CHURCH_NOTIFICATION_TIMEZONE,
        days_of_week: r.days_of_week || [0],
        recurrence_type: r.recurrence_type as RecurrenceType,
        cron_expression: r.cron_expression,
        ringcentral_from_number: null,
        parking_lot_id: r.parking_lot_id,
      });

      const loadRingCentralStatus = async () => {
        try {
          const j = await apiFetchJson<{ connected: boolean; usingJwtEnv?: boolean }>(
            '/api/ringcentral/status'
          );
          const isConnected = Boolean(j.connected);
          setConnected(isConnected);
          setUsingJwtEnv(Boolean(j.usingJwtEnv));
          if (!isConnected) {
            setRcUiStatus('not_configured');
          } else {
            setRcUiStatus('checking');
            void (async () => {
              try {
                const v = await fetchRingCentralValidation();
                if (v.ok) {
                  setRcUiStatus('verified');
                  setRcUiDetail(null);
                } else {
                  setRcUiStatus('invalid');
                  setRcUiDetail(v.error || t('notificationsPage.rcRejected'));
                }
              } catch (e) {
                setRcUiStatus('invalid');
                setRcUiDetail(
                  e instanceof Error ? e.message : t('notificationsPage.rcReachFailed')
                );
              }
            })();
          }
        } catch {
          setConnected(false);
          setUsingJwtEnv(false);
          setRcUiStatus('not_configured');
          setRcUiDetail(t('notificationsPage.loadStatusFailed'));
        }
      };

      await Promise.all([loadLogs(r.id), loadRingCentralStatus()]);
    } catch (e) {
      setBanner({
        type: 'error',
        text: e instanceof Error ? e.message : t('notificationsPage.loadSettingsFailed'),
      });
    } finally {
      setLoading(false);
    }
  }, [fetchRingCentralValidation, loadLogs, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!settingId) return;
    setSaving(true);
    setBanner(null);
    try {
      const payload = {
        enabled: form.enabled,
        spot_prefix: form.spot_prefix.trim() || 'B',
        message_template: form.message_template,
        send_time: form.send_time,
        timezone: CHURCH_NOTIFICATION_TIMEZONE,
        days_of_week: form.days_of_week,
        recurrence_type: form.recurrence_type,
        cron_expression: form.recurrence_type === 'cron' ? form.cron_expression : null,
        ringcentral_from_number: null,
        parking_lot_id: form.parking_lot_id,
      };
      const { error } = await supabase.from('notification_settings').update(payload).eq('id', settingId);
      if (error) throw error;
      setBanner({ type: 'success', text: t('notificationsPage.settingsSaved') });
      await loadLogs(settingId);
    } catch (e) {
      setBanner({ type: 'error', text: e instanceof Error ? e.message : t('notificationsPage.saveSettingsFailed') });
    } finally {
      setSaving(false);
    }
  };

  const validateRc = async () => {
    setBusy('validate');
    setBanner(null);
    setRcUiStatus('checking');
    setRcUiDetail(null);
    try {
      const j = await fetchRingCentralValidation();
      if (j.ok) {
        setRcUiStatus('verified');
        setRcUiDetail(null);
        setBanner({ type: 'success', text: t('notificationsPage.rcCredentialsOk') });
      } else {
        setRcUiStatus('invalid');
        setRcUiDetail(j.error || t('notificationsPage.validationFailed'));
        setBanner({ type: 'error', text: j.error || t('notificationsPage.validationFailed') });
      }
    } catch (e) {
      setRcUiStatus('invalid');
      const msg = e instanceof Error ? e.message : t('notificationsPage.validateFailed');
      setRcUiDetail(msg);
      setBanner({ type: 'error', text: msg });
    } finally {
      setBusy(null);
    }
  };

  const testSms = async () => {
    if (!testPhone.trim()) {
      setBanner({ type: 'error', text: t('notificationsPage.testPhoneRequired') });
      return;
    }
    setBusy('test');
    setBanner(null);
    try {
      const digits = testPhone.replace(/\D/g, '');
      const j = await apiFetchJson<{
        success?: boolean;
        id?: string;
        messageStatus?: string | null;
        toE164?: string;
      }>('/api/notifications/test-sms', {
        method: 'POST',
        body: { to: digits },
      });
      setRcUiStatus('verified');
      setRcUiDetail(null);
      const status = j.messageStatus || 'unknown';
      const idPart = j.id ? t('notificationsPage.messageIdPart', { id: j.id }) : '';
      const toPart = j.toE164 ? t('notificationsPage.toPart', { e164: j.toE164 }) : '';
      setBanner({
        type: 'success',
        text: t('notificationsPage.testSmsAccepted', { status, idPart, toPart }),
      });
    } catch (e) {
      setBanner({ type: 'error', text: e instanceof Error ? e.message : t('notificationsPage.testSmsFailed') });
    } finally {
      setBusy(null);
    }
  };

  const runPreview = async () => {
    setBusy('preview');
    try {
      const j = await apiFetchJson<{ count: number }>('/api/notifications/preview', {
        method: 'POST',
        body: {
          spotPrefix: form.spot_prefix,
          parkingLotId: form.parking_lot_id,
        },
      });
      setPreview({ count: j.count });
      setBanner({ type: 'success', text: t('notificationsPage.previewRecipientsBanner', { count: j.count }) });
    } catch (e) {
      setBanner({ type: 'error', text: e instanceof Error ? e.message : t('notificationsPage.previewFailed') });
    } finally {
      setBusy(null);
    }
  };

  const runJob = async (dryRun: boolean) => {
    if (!settingId) return;
    setBusy(dryRun ? 'dry' : 'run');
    setBanner(null);
    try {
      const j = await apiFetchJson<{ results?: unknown }>('/api/notifications/run', {
        method: 'POST',
        body: {
          runNow: true,
          dryRun,
          settingId,
        },
      });
      setBanner({
        type: 'success',
        text: dryRun
          ? t('notificationsPage.dryRunComplete')
          : t('notificationsPage.sentResults', { results: JSON.stringify(j.results) }),
      });
      await loadLogs(settingId);
    } catch (e) {
      setBanner({ type: 'error', text: e instanceof Error ? e.message : t('notificationsPage.runFailed') });
    } finally {
      setBusy(null);
    }
  };

  const toggleDay = (d: number) => {
    setForm((f) => {
      const set = new Set(f.days_of_week);
      if (set.has(d)) set.delete(d);
      else set.add(d);
      return { ...f, days_of_week: Array.from(set).sort((a, b) => a - b) };
    });
  };

  const timeValue = useMemo(() => timeInputValue(form.send_time), [form.send_time]);
  const visibleLogs = useMemo(
    () => (isPhoneUi ? logs.slice(0, 10) : logs),
    [isPhoneUi, logs],
  );

  if (loading) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center bg-secondary">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-secondary">
      <MobileLargeTitle
        title={t('notificationsPage.title')}
        subtitle={t('notificationsPage.subtitle')}
      />
      <PageHeader
        className="hidden lg:block"
        title={t('notificationsPage.title')}
        subtitle={t('notificationsPage.subtitle')}
      />

      <main className={pageBodyScrollClassName}>
        <div className={`${pageBodyScrollInnerClassName} space-y-6`}>
        {banner && (
          <div
            className={`rounded-sm border px-4 py-3 text-sm ${
              banner.type === 'success'
                ? 'border-success bg-success-weak text-success'
                : 'border-danger bg-danger-weak text-danger'
            }`}
          >
            {banner.text}
          </div>
        )}

        <MobileInlineAccordion
          title={t('notificationsPage.connectionTitle')}
          description={t('notificationsPage.connectionDescription')}
          defaultOpen
        >
          <div className="mb-4 flex items-center gap-2 lg:hidden">
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          </div>

          <div
            className={`rounded-lg border p-4 mb-4 ${
              rcUiStatus === 'verified'
                ? 'border-green-200 bg-green-50'
                : rcUiStatus === 'invalid'
                  ? 'border-red-200 bg-red-50'
                  : rcUiStatus === 'not_configured'
                    ? 'border-amber-200 bg-amber-50'
                    : rcUiStatus === 'checking'
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex gap-3">
              {rcUiStatus === 'verified' ? (
                <CheckCircle2 className="w-6 h-6 shrink-0 text-green-600" aria-hidden />
              ) : rcUiStatus === 'invalid' ? (
                <XCircle className="w-6 h-6 shrink-0 text-red-600" aria-hidden />
              ) : rcUiStatus === 'not_configured' ? (
                <AlertCircle className="w-6 h-6 shrink-0 text-amber-600" aria-hidden />
              ) : rcUiStatus === 'checking' ? (
                <Loader2 className="w-6 h-6 shrink-0 text-blue-600 animate-spin" aria-hidden />
              ) : (
                <Loader2 className="w-6 h-6 shrink-0 text-gray-400 animate-spin" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900 text-sm">
                  {rcUiStatus === 'verified' && t('notificationsPage.rcVerifiedTitle')}
                  {rcUiStatus === 'invalid' && t('notificationsPage.rcInvalidTitle')}
                  {rcUiStatus === 'not_configured' && t('notificationsPage.rcNotConfiguredTitle')}
                  {rcUiStatus === 'checking' && t('notificationsPage.rcCheckingTitle')}
                  {rcUiStatus === 'loading' && t('notificationsPage.rcLoadingTitle')}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {rcUiStatus === 'verified' && t('notificationsPage.rcVerifiedDetail')}
                  {rcUiStatus === 'invalid' && t('notificationsPage.rcInvalidDetail')}
                  {rcUiStatus === 'not_configured' && t('notificationsPage.rcNotConfiguredDetail')}
                  {rcUiStatus === 'checking' && t('notificationsPage.rcCheckingDetail')}
                  {rcUiStatus === 'loading' && t('notificationsPage.rcLoadingDetail')}
                </p>
                {rcUiDetail && rcUiStatus === 'invalid' && (
                  <p className="text-xs text-red-800 mt-2 font-mono break-words">{rcUiDetail}</p>
                )}
                {rcUiDetail && rcUiStatus === 'not_configured' && (
                  <p className="text-xs text-amber-900 mt-2">{rcUiDetail}</p>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 mb-4">
            {t('notificationsPage.credentialsLabel')}{' '}
            {connected ? (
              <span className="text-gray-700">
                {usingJwtEnv ? (
                  <>
                    <code className="bg-gray-100 px-1 rounded">RINGCENTRAL_JWT</code>{' '}
                    {t('notificationsPage.jwtOnServer')}
                  </>
                ) : (
                  t('notificationsPage.storedRefreshToken')
                )}
              </span>
            ) : (
              <span className="text-amber-800 font-medium">{t('notificationsPage.noneDetected')}</span>
            )}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void validateRc()}
              disabled={busy !== null}
              className="inline-flex items-center px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              {busy === 'validate' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t('notificationsPage.validateConnection')}
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="w-full min-w-0 sm:w-auto">
              <label className="block text-xs font-medium text-gray-500 mb-1">{t('notificationsPage.testPhone')}</label>
              <input
                className="w-full min-h-11 max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm sm:w-44"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder={t('notificationsPage.testPhonePlaceholder')}
              />
            </div>
            <button
              type="button"
              onClick={() => void testSms()}
              disabled={busy !== null}
              className="inline-flex items-center px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
            >
              {busy === 'test' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              {t('notificationsPage.sendTestSms')}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3 max-w-xl leading-relaxed">
            {t('notificationsPage.smsDeliveryHint')}
          </p>
        </MobileInlineAccordion>

        <MobileInlineAccordion
          title={t('notificationsPage.scheduledSms')}
          description={t('notificationsPage.scheduleDescription')}
          defaultOpen
        >
          <div className="space-y-4">
          <div className="mb-2 flex items-center gap-2 lg:hidden">
            <Bell className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-800">{t('notificationsPage.enableJob')}</span>
          </label>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('notificationsPage.spotPrefix')}</label>
            <input
              className="w-full max-w-xs border border-gray-300 rounded-md px-3 py-2 text-sm"
              value={form.spot_prefix}
              onChange={(e) => setForm((f) => ({ ...f, spot_prefix: e.target.value }))}
              maxLength={8}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('notificationsPage.messageTemplate')}</label>
            <textarea
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm min-h-[100px]"
              value={form.message_template}
              onChange={(e) => setForm((f) => ({ ...f, message_template: e.target.value }))}
            />
            <p className="text-xs text-gray-500 mt-1">{t('notificationsPage.templatePlaceholders')}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {t('notificationsPage.sendTimePacific')}
            </label>
            <input
              type="time"
              className="w-full max-w-xs border border-gray-300 rounded-md px-3 py-2 text-sm"
              value={timeValue}
              onChange={(e) => setForm((f) => ({ ...f, send_time: toSendTime(e.target.value) }))}
            />
            <p className="text-xs text-gray-500 mt-1">
              {t('notificationsPage.sendTimePacificHint', { tz: CHURCH_NOTIFICATION_TIMEZONE })}
            </p>
          </div>

          <div>
            <span className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {t('notificationsPage.daysOfWeekWeekly')}
            </span>
            <div className="flex flex-wrap gap-2">
              {dayLabels.map((label, i) => (
                <button
                  key={WEEKDAY_KEYS[i]}
                  type="button"
                  onClick={() => toggleDay(i)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                    form.days_of_week.includes(i)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('notificationsPage.recurrence')}</label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={form.recurrence_type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, recurrence_type: e.target.value as RecurrenceType }))
                }
              >
                <option value="weekly">{t('notificationsPage.weekly')}</option>
                <option value="daily">{t('notificationsPage.daily')}</option>
                <option value="cron">{t('notificationsPage.cron')}</option>
              </select>
            </div>
          </div>

          {form.recurrence_type === 'cron' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('notificationsPage.cronExpression')}</label>
              <input
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono"
                value={form.cron_expression || ''}
                onChange={(e) => setForm((f) => ({ ...f, cron_expression: e.target.value || null }))}
                placeholder={t('notificationsPage.cronPlaceholder')}
              />
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap sm:gap-3">
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t('notificationsPage.saveSettings')}
            </button>
            <button
              type="button"
              onClick={() => void runPreview()}
              disabled={busy !== null}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:w-auto"
            >
              {t('notificationsPage.previewRecipients')}
            </button>
            {preview !== null && (
              <span className="text-sm text-gray-600 self-center">
                {t('notificationsPage.currentPreview', { count: preview.count })}
              </span>
            )}
            <button
              type="button"
              onClick={() => void runJob(true)}
              disabled={busy !== null}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100 sm:w-auto"
            >
              {busy === 'dry' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t('notificationsPage.dryRun')}
            </button>
            <button
              type="button"
              onClick={() => void runJob(false)}
              disabled={busy !== null}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 sm:w-auto"
            >
              {busy === 'run' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              {t('notificationsPage.runNow')}
            </button>
          </div>
          </div>
        </MobileInlineAccordion>

        <MobileInlineAccordion title={t('notificationsPage.logsTitle')} description={t('notificationsPage.logsDescription')}>
          {logs.length === 0 ? (
            <div className="py-8 text-center text-sm text-secondary">{t('notificationsPage.noLogs')}</div>
          ) : (
            <>
              <div className="divide-y divide-border-weak text-sm lg:hidden">
                {visibleLogs.map((log) => (
                  <div key={log.id} className="space-y-1 px-1 py-3">
                    <p className="text-primary">{new Date(log.created_at).toLocaleString()}</p>
                    <p className="text-secondary">
                      {log.recipient_phone}
                      {log.spot_name ? ` · spot ${log.spot_name}` : ''}
                    </p>
                    <p className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={
                          log.status === 'success'
                            ? 'text-success'
                            : log.status === 'error'
                              ? 'text-danger'
                              : 'text-secondary'
                        }
                      >
                        {log.status}
                      </span>
                      {log.error_message ? (
                        <span className="text-danger">{log.error_message}</span>
                      ) : null}
                    </p>
                  </div>
                ))}
              </div>
              {isPhoneUi && logs.length > visibleLogs.length ? (
                <p className="mt-2 text-center text-xs text-secondary lg:hidden">
                  {t('notificationsPage.logsShowingRecent', { count: visibleLogs.length })}
                </p>
              ) : null}
              <div className="hidden overflow-x-auto text-sm lg:block">
                <table className="min-w-full divide-y divide-border-weak">
                  <thead>
                    <tr>
                      <th className="py-2 pr-4 text-left font-medium text-gray-500">{t('notificationsPage.colTime')}</th>
                      <th className="py-2 pr-4 text-left font-medium text-gray-500">{t('notificationsPage.colPhone')}</th>
                      <th className="py-2 pr-4 text-left font-medium text-gray-500">{t('notificationsPage.colSpot')}</th>
                      <th className="py-2 pr-4 text-left font-medium text-gray-500">{t('notificationsPage.colStatus')}</th>
                      <th className="py-2 text-left font-medium text-gray-500">{t('notificationsPage.colError')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-weak">
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="whitespace-nowrap py-2 pr-4 text-gray-800">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-2 pr-4">{log.recipient_phone}</td>
                        <td className="py-2 pr-4">{log.spot_name || '—'}</td>
                        <td className="py-2 pr-4">{log.status}</td>
                        <td className="max-w-xs truncate py-2 text-red-600">{log.error_message || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </MobileInlineAccordion>
        </div>
      </main>
    </div>
  );
}

export default NotificationSettings;
