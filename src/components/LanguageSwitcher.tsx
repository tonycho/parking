import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';
import type { AppLocale } from '../i18n/translate';
import { OverlayPortal } from './OverlayPortal';

const locales: AppLocale[] = ['en', 'zh-CN', 'zh-TW', 'vi'];

type LanguageLabelKey =
  | 'language.english'
  | 'language.simplifiedChinese'
  | 'language.traditionalChinese'
  | 'language.vietnamese';

const labelKeys: Record<AppLocale, LanguageLabelKey> = {
  en: 'language.english',
  'zh-CN': 'language.simplifiedChinese',
  'zh-TW': 'language.traditionalChinese',
  vi: 'language.vietnamese',
};

type LanguageShortKey =
  | 'language.shortEn'
  | 'language.shortZhHans'
  | 'language.shortZhHant'
  | 'language.shortVi';

const shortLabels: Record<AppLocale, LanguageShortKey> = {
  en: 'language.shortEn',
  'zh-CN': 'language.shortZhHans',
  'zh-TW': 'language.shortZhHant',
  vi: 'language.shortVi',
};

type MenuPosition = {
  top: number;
  left: number;
  minWidth: number;
  flipAbove: boolean;
};

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const flipAbove = spaceBelow < 168 && rect.top > spaceBelow;
    setMenuPosition({
      top: flipAbove ? rect.top - 4 : rect.bottom + 4,
      left: rect.left,
      minWidth: Math.max(rect.width, 11 * 16),
      flipAbove,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }
    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      const menu = document.getElementById(listId);
      if (menu?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, listId]);

  const pick = (next: AppLocale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex h-8 items-center gap-1.5 rounded-xs border border-weak bg-primary px-2.5 text-sm font-medium text-primary transition-colors hover:bg-hover focus:outline-none focus-visible:border-accent"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        <Languages className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
        <span className="tabular-nums">{t(shortLabels[locale])}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-secondary transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      {open && menuPosition ? (
        <OverlayPortal>
          <ul
            id={listId}
            role="listbox"
            aria-label={t('language.label')}
            className="fixed z-[60] overflow-hidden rounded-xs border border-weak bg-primary py-1 shadow-lg"
            style={{
              top: menuPosition.top,
              left: menuPosition.left,
              minWidth: menuPosition.minWidth,
              transform: menuPosition.flipAbove ? 'translateY(-100%)' : undefined,
            }}
          >
            {locales.map((code) => {
              const selected = code === locale;
              return (
                <li key={code} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                      selected ? 'bg-tertiary font-medium text-primary' : 'text-primary hover:bg-hover'
                    }`}
                    onClick={() => pick(code)}
                  >
                    <Check
                      className={`h-4 w-4 shrink-0 ${selected ? 'text-primary opacity-100' : 'opacity-0'}`}
                      aria-hidden
                    />
                    <span>{t(labelKeys[code])}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </OverlayPortal>
      ) : null}
    </div>
  );
}