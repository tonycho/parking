import React from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { Block, BlockTitle, List, ListItem, Sheet } from 'konsta/react';
import { NavLink } from 'react-router-dom';

import { moreNavIds, navigationForRole } from '../../config/navigation';
import { useI18n } from '../../i18n/I18nProvider';
import { useParking } from '../../hooks/useParking';
import { useTheme } from '../../hooks/useTheme';
import { LanguageSwitcher } from '../LanguageSwitcher';

export type KonstaMoreSheetProps = {
  open: boolean;
  onClose: () => void;
  onLogout: () => void | Promise<void>;
};

export function KonstaMoreSheet({ open, onClose, onLogout }: KonstaMoreSheetProps) {
  const { t } = useI18n();
  const { appRole } = useParking();
  const { currentTheme, toggleTheme } = useTheme();

  const moreItems = navigationForRole(appRole).filter((item) =>
    (moreNavIds as readonly string[]).includes(item.id),
  );

  return (
    <Sheet
      className="!h-auto max-h-[min(85dvh,32rem)] pb-safe"
      opened={open}
      onBackdropClick={onClose}
    >
      <BlockTitle className="text-center">{t('nav.more')}</BlockTitle>
      <List strong outline>
        {moreItems.map((item) => {
          const Icon = item.iconActive ?? item.icon;
          return (
            <ListItem
              key={item.id}
              component={NavLink}
              to={item.path}
              onClick={onClose}
              title={t(item.labelKey)}
              media={<Icon className="h-5 w-5 opacity-70" strokeWidth={2} aria-hidden />}
            />
          );
        })}
        <ListItem
          title={currentTheme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
          media={
            currentTheme === 'dark' ? (
              <Sun className="h-5 w-5 opacity-70" aria-hidden />
            ) : (
              <Moon className="h-5 w-5 opacity-70" aria-hidden />
            )
          }
          link
          onClick={toggleTheme}
        />
        <ListItem
          title={t('nav.logout')}
          media={<LogOut className="h-5 w-5 opacity-70" aria-hidden />}
          link
          onClick={() => void onLogout()}
        />
      </List>
      <Block strong inset className="mt-2">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-black/45 dark:text-white/45">
          {t('language.label')}
        </p>
        <LanguageSwitcher />
      </Block>
    </Sheet>
  );
}