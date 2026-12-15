import type { Page, Route } from '@playwright/test';

/**
 * Offline Supabase + /api mock so the UI audit runs without credentials or network.
 * Start Vite with VITE_SUPABASE_URL=https://mock.supabase.co (see playwright.mock.config.ts).
 */
export const MOCK_SUPABASE_URL = 'https://mock.supabase.co';
const STORAGE_KEY = 'sb-mock-auth-token';

const USER_ID = '00000000-0000-4000-8000-000000000001';
const LOT_ID = '00000000-0000-4000-8000-0000000000a1';

function b64url(obj: unknown) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

const accessToken = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({
  sub: USER_ID,
  email: 'admin@example.com',
  role: 'authenticated',
  aud: 'authenticated',
  exp: 4102444800,
})}.sig`;

const authUser = {
  id: USER_ID,
  aud: 'authenticated',
  role: 'authenticated',
  email: 'admin@example.com',
  app_metadata: { provider: 'email' },
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
};

const session = {
  access_token: accessToken,
  refresh_token: 'mock-refresh',
  token_type: 'bearer',
  expires_in: 3600 * 24 * 365,
  expires_at: 4102444800,
  user: authUser,
};

const spots = Array.from({ length: 12 }, (_, i) => ({
  id: `spot-${i + 1}`,
  parking_lot_id: LOT_ID,
  label: `A${i + 1}`,
  status: i < 3 ? 'occupied' : 'available',
  position_x: 8 + (i % 6) * 14,
  position_y: i < 6 ? 15 : 60,
  width: 10,
  height: 25,
  rotation: 0,
  priority: i % 2 ? 2 : 1,
  order: i,
}));

const vehicles = [
  { license_plate: 'ABC1234', make: 'Toyota', model: 'Camry', color: 'Silver', contact: 'Grace Lee', phone_number: '4155550101' },
  { license_plate: 'XYZ9876', make: 'Honda', model: 'Civic', color: 'Blue', contact: 'Daniel Kim', phone_number: '4155550102' },
  { license_plate: 'JKL4455', make: 'Tesla', model: 'Model 3', color: 'White', contact: 'Ruth Park', phone_number: '' },
  { license_plate: 'MNO7788', make: 'Ford', model: 'F-150', color: 'Black', contact: 'Paul Chen', phone_number: '4155550104' },
];

const parked = vehicles.slice(0, 3).map((v, i) => ({
  id: `vps-${i + 1}`,
  parking_spot_id: `spot-${i + 1}`,
  time_parked: '2026-12-14T17:30:00Z',
  ...v,
}));

const violations = [
  { id: 'vio-1', license_plate: 'XYZ9876', make: 'Honda', model: 'Civic', color: 'Blue', contact: 'Daniel Kim', phone_number: '4155550102', notes: 'Blocked the fire lane', violation_time: '2026-12-14T18:00:00Z', parking_lot_id: LOT_ID },
  { id: 'vio-2', license_plate: 'XYZ9876', make: 'Honda', model: 'Civic', color: 'Blue', contact: 'Daniel Kim', phone_number: '4155550102', notes: null, violation_time: '2026-12-07T18:00:00Z', parking_lot_id: LOT_ID },
  { id: 'vio-3', license_plate: 'MNO7788', make: 'Ford', model: 'F-150', color: 'Black', contact: null, phone_number: null, notes: null, violation_time: '2026-11-30T18:00:00Z', parking_lot_id: LOT_ID },
];

const users = [
  { id: USER_ID, email: 'admin@example.com', name: 'Admin User', phone_number: '4155550100', is_welcome_team: true, app_role: 'admin', onboarding_completed_at: '2026-01-01T00:00:00Z', created_at: '2026-01-01T00:00:00Z' },
  { id: 'user-2', email: 'greeter@example.com', name: 'Greeter One', phone_number: null, is_welcome_team: true, app_role: 'user', onboarding_completed_at: '2026-01-01T00:00:00Z', created_at: '2026-02-01T00:00:00Z' },
  { id: 'user-3', email: 'volunteer@example.com', name: null, phone_number: '4155550109', is_welcome_team: false, app_role: 'user', onboarding_completed_at: null, created_at: '2026-03-01T00:00:00Z' },
];

const tables: Record<string, unknown[]> = {
  parking_lots: [{ id: LOT_ID, name: 'Cumberland Parking', tab_label: 'Cumberland', map_sort_order: 0 }],
  parking_spots: spots,
  vehicle_parking_spot: parked,
  vehicles,
  violations,
  users,
  notification_settings: [
    {
      id: 'ns-1',
      enabled: true,
      spot_prefix: 'B',
      message_template: 'Hi {{name}}, please move your car from spot {{spot}}.',
      send_time: '11:30:00',
      days_of_week: [0],
      recurrence_type: 'weekly',
      cron_expression: null,
      last_fired_at: null,
      last_fired_key: null,
    },
  ],
  notification_job_logs: [],
  arrival_alert_logs: [],
};

function json(route: Route, body: unknown, status = 200, headers: Record<string, string> = {}) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', ...headers },
    body: JSON.stringify(body),
  });
}

export async function installMockBackend(page: Page) {
  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
      window.localStorage.setItem('parksmart-a2hs-dismissed', '1');
    },
    [STORAGE_KEY, JSON.stringify(session)] as const,
  );

  await page.route(`${MOCK_SUPABASE_URL}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'OPTIONS') return json(route, {});
    if (url.pathname.startsWith('/auth/v1/user')) return json(route, authUser);
    if (url.pathname.startsWith('/auth/v1/token')) return json(route, session);
    if (url.pathname.startsWith('/auth/v1/logout')) return route.fulfill({ status: 204 });
    if (url.pathname.startsWith('/rest/v1/')) {
      const table = url.pathname.replace('/rest/v1/', '').split('/')[0];
      const rows = tables[table] ?? [];
      const wantsObject = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object');
      if (req.method() === 'GET' || req.method() === 'HEAD') {
        let result = rows as Record<string, unknown>[];
        const id = url.searchParams.get('id');
        if (id?.startsWith('eq.')) result = result.filter((r) => r.id === id.slice(3));
        return json(route, wantsObject ? (result[0] ?? null) : result, 200, {
          'content-range': `0-${Math.max(result.length - 1, 0)}/${result.length}`,
        });
      }
      return json(route, wantsObject ? (rows[0] ?? {}) : rows.slice(0, 1));
    }
    return json(route, {});
  });

  await page.route('**/api/**', (route) => json(route, { ok: true, count: 0 }));
}
