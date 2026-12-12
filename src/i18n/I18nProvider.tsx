import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';
import {
  AppLocale,
  LOCALE_STORAGE_KEY,
  dateLocaleForApp,
  isAppLocale,
  translate,
} from './translate';

type I18nContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  dateLocale: string;
  isLocaleReady: boolean;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function applyDocumentLocale(locale: AppLocale): void {
  if (locale === 'zh-TW') {
    document.documentElement.lang = 'zh-Hant';
  } else if (locale === 'zh-CN') {
    document.documentElement.lang = 'zh-Hans';
  } else {
    document.documentElement.lang = 'en';
  }
}

function readStoredLocale(): AppLocale | null {
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  return isAppLocale(stored) ? stored : null;
}

async function persistLocaleForUser(userId: string, locale: AppLocale): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ preferred_language: locale })
    .eq('id', userId);
  if (error) {
    console.error('Failed to save preferred language:', error);
  }
}

async function loadLocaleFromUser(userId: string): Promise<AppLocale | null> {
  const { data, error } = await supabase
    .from('users')
    .select('preferred_language')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Failed to load preferred language:', error);
    return null;
  }

  return isAppLocale(data?.preferred_language) ? data.preferred_language : null;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>('en');
  const [isLocaleReady, setIsLocaleReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const setLocale = useCallback(
    (next: AppLocale) => {
      setLocaleState(next);
      applyDocumentLocale(next);
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
      if (userId) {
        void persistLocaleForUser(userId, next);
      }
    },
    [userId],
  );

  useEffect(() => {
    let cancelled = false;

    const syncFromSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled) return;

      const uid = session?.user?.id ?? null;
      setUserId(uid);

      if (uid) {
        const fromDb = await loadLocaleFromUser(uid);
        if (cancelled) return;
        const resolved = fromDb ?? readStoredLocale() ?? 'en';
        setLocaleState(resolved);
        applyDocumentLocale(resolved);
        localStorage.setItem(LOCALE_STORAGE_KEY, resolved);
      } else {
        const resolved = readStoredLocale() ?? 'en';
        setLocaleState(resolved);
        applyDocumentLocale(resolved);
      }

      setIsLocaleReady(true);
    };

    void syncFromSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) {
        const resolved = readStoredLocale() ?? 'en';
        setLocaleState(resolved);
        applyDocumentLocale(resolved);
        return;
      }
      void (async () => {
        const fromDb = await loadLocaleFromUser(uid);
        const resolved = fromDb ?? readStoredLocale() ?? 'en';
        setLocaleState(resolved);
        applyDocumentLocale(resolved);
        localStorage.setItem(LOCALE_STORAGE_KEY, resolved);
      })();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key, params) => translate(locale, key, params),
      dateLocale: dateLocaleForApp(locale),
      isLocaleReady,
    }),
    [locale, setLocale, isLocaleReady],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}