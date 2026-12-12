import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const E2E_AUTO_EMAIL = 'e2e-playwright@example.com';
export const E2E_AUTO_PASSWORD = 'Parksmart-E2E-Playwright-12!';

export function getE2ECredentials(): { email: string; password: string } | null {
  const email = process.env.E2E_TEST_EMAIL?.trim();
  const password = process.env.E2E_TEST_PASSWORD;
  if (email && password) {
    return { email, password };
  }
  if (process.env.E2E_AUTO_PROVISION === '1') {
    return { email: E2E_AUTO_EMAIL, password: E2E_AUTO_PASSWORD };
  }
  return null;
}

export function createAdminClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/** Ensure auth user + public.users row exist (when E2E_AUTO_PROVISION=1). */
export async function ensureE2EUser(credentials: {
  email: string;
  password: string;
}): Promise<void> {
  const admin = createAdminClient();
  if (!admin) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required for E2E_AUTO_PROVISION');
  }

  const { data: listed, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listError) {
    throw listError;
  }

  const existing = listed.users.find((u) => u.email?.toLowerCase() === credentials.email.toLowerCase());
  let userId = existing?.id;

  if (!userId) {
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: credentials.email,
      password: credentials.password,
      email_confirm: true,
    });
    if (createError) {
      throw createError;
    }
    userId = created.user.id;
  } else {
    const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
      password: credentials.password,
    });
    if (updateError) {
      throw updateError;
    }
  }

  const { data: row } = await admin.from('users').select('id').eq('id', userId).maybeSingle();
  if (!row) {
    const { error: insertError } = await admin.from('users').insert({
      id: userId,
      email: credentials.email,
    });
    if (insertError) {
      throw insertError;
    }
  }
}