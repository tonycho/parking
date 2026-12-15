import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  } else if (locale === 'vi') {
    document.documentElement.lang = 'vi';
  } else {
    document.documentElement.lang = 'en';
  }
}

function readStoredLocale(): AppLocale | null {
  if (typeof localStorage === 'undefined') return null;
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  return isAppLocale(stored) ? stored : null;
}

/** Synchronous boot locale — applied before React first paint to avoid en→zh flash. */
function readBootstrapLocale(): AppLocale {
  return readStoredLocale() ?? 'en';
}

const bootstrapLocale = readBootstrapLocale();
applyDocumentLocale(bootstrapLocale);

function applyLocaleIfChanged(
  setLocaleState: React.Dispatch<React.SetStateAction<AppLocale>>,
  resolved: AppLocale,
): void {
  setLocaleState((current) => {
    if (current === resolved) return current;
    applyDocumentLocale(resolved);
    localStorage.setItem(LOCALE_STORAGE_KEY, resolved);
    return resolved;
  });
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
  const [locale, setLocaleState] = useState<AppLocale>(bootstrapLocale);
  const [isLocaleReady, setIsLocaleReady] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  /** Last user whose saved language we fetched; auth events repeat (focus, token refresh). */
  const loadedForUserRef = useRef<string | null>(null);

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

      if (uid && loadedForUserRef.current !== uid) {
        loadedForUserRef.current = uid;
        const fromDb = await loadLocaleFromUser(uid);
        if (cancelled) return;
        const resolved = fromDb ?? readStoredLocale() ?? bootstrapLocale;
        applyLocaleIfChanged(setLocaleState, resolved);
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
        loadedForUserRef.current = null;
        return;
      }
      if (loadedForUserRef.current === uid) return;
      loadedForUserRef.current = uid;
      void (async () => {
        const fromDb = await loadLocaleFromUser(uid);
        const resolved = fromDb ?? readStoredLocale() ?? bootstrapLocale;
        applyLocaleIfChanged(setLocaleState, resolved);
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
      t: (key: string, params?: Record<string, string | number>) => translate(locale, key, params),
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