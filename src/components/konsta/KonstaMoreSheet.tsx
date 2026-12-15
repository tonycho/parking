import { Compass, LogOut, Moon, Sun } from 'lucide-react';
import { Block, List, ListItem, Sheet } from 'konsta/react';
import { NavLink } from 'react-router';

import { moreNavIds, navigationForRole } from '../../config/navigation';
import { useI18n } from '../../i18n/I18nProvider';
import { useSession } from '../../hooks/useParking';
import { useTheme } from '../../hooks/useTheme';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { SlideUpSheetHeader } from '../mobile/SlideUpSheetHeader';
import {
  KONSTA_BLOCK_COLORS,
  KONSTA_LIST_COLORS,
  KONSTA_LIST_ITEM_COLORS,
  KONSTA_SHEET_COLORS,
} from './konstaMaterialColors';

export type KonstaMoreSheetProps = {
  open: boolean;
  onClose: () => void;
  onLogout: () => void | Promise<void>;
  onShowTour: () => void;
};

export function KonstaMoreSheet({ open, onClose, onLogout, onShowTour }: KonstaMoreSheetProps) {
  const { t } = useI18n();
  const { appRole } = useSession();
  const { currentTheme, toggleTheme } = useTheme();

  const moreItems = navigationForRole(appRole).filter((item) =>
    (moreNavIds as readonly string[]).includes(item.id),
  );

  const sheetListItemColors = {
    ...KONSTA_LIST_ITEM_COLORS,
    primaryTextMaterial: '!text-[var(--color-text-primary)]',
    secondaryTextMaterial: '!text-[var(--color-text-secondary)]',
  };

  return (
    <Sheet
      className="!h-auto max-h-[min(85dvh,32rem)] bg-primary pb-safe"
      opened={open}
      onBackdropClick={onClose}
      colors={KONSTA_SHEET_COLORS}
    >
      <SlideUpSheetHeader title={t('nav.more')} onClose={onClose} />
      <List strong outline colors={KONSTA_LIST_COLORS}>
        {moreItems.map((item) => {
          const Icon = item.iconActive ?? item.icon;
          return (
            <ListItem
              key={item.id}
              link
              // Konsta types linkComponent as a tag name; it renders any component.
              linkComponent={NavLink as unknown as string}
              linkProps={{
                to: item.path,
                onClick: onClose,
                end: item.path === '/',
              }}
              title={t(item.labelKey)}
              titleFontSizeMaterial="text-base"
              titleFontSizeIos="text-base"
              colors={sheetListItemColors}
              media={
                <Icon className="h-5 w-5 text-[var(--color-text-primary)] opacity-70" strokeWidth={2} aria-hidden />
              }
            />
          );
        })}
        <ListItem
          title={t('nav.appTour')}
          titleFontSizeMaterial="text-base"
          titleFontSizeIos="text-base"
          colors={sheetListItemColors}
          media={
            <Compass className="h-5 w-5 text-[var(--color-text-primary)] opacity-70" aria-hidden />
          }
          link
          onClick={onShowTour}
        />
        <ListItem
          title={currentTheme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
          titleFontSizeMaterial="text-base"
          titleFontSizeIos="text-base"
          colors={sheetListItemColors}
          media={
            currentTheme === 'dark' ? (
              <Sun className="h-5 w-5 text-[var(--color-text-primary)] opacity-70" aria-hidden />
            ) : (
              <Moon className="h-5 w-5 text-[var(--color-text-primary)] opacity-70" aria-hidden />
            )
          }
          link
          onClick={toggleTheme}
        />
        <ListItem
          title={t('nav.logout')}
          titleFontSizeMaterial="text-base"
          titleFontSizeIos="text-base"
          colors={sheetListItemColors}
          media={
            <LogOut className="h-5 w-5 text-[var(--color-text-primary)] opacity-70" aria-hidden />
          }
          link
          onClick={() => void onLogout()}
        />
      </List>
      <Block strong inset className="mt-2" colors={KONSTA_BLOCK_COLORS}>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-black/45 dark:text-white/45">
          {t('language.label')}
        </p>
        <LanguageSwitcher />
      </Block>
    </Sheet>
  );
}