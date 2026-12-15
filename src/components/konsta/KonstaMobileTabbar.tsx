import React, { useState } from 'react';
import { AlertTriangle, Bell, Database, Map as MapIcon, Menu, Users } from 'lucide-react';
import { Tabbar, TabbarLink, ToolbarPane } from 'konsta/react';
import { NavLink, useLocation } from 'react-router';

import { bottomNavPrimaryIds, moreNavIds, navigationForRole } from '../../config/navigation';
import { useI18n } from '../../i18n/I18nProvider';
import { useSession } from '../../hooks/useParking';
import { KONSTA_TOOLBAR_COLORS } from './konstaMaterialColors';
import { KonstaMoreSheet } from './KonstaMoreSheet';

/** Neutral active tab — weight only, no accent pill behind icon */
const tabbarLinkColors = {
  textMaterial: 'text-secondary',
  textActiveMaterial: 'text-primary font-semibold',
  iconBgMaterial: 'bg-transparent',
  iconBgActiveMaterial: 'bg-transparent',
};

const iconById: Record<string, React.ReactNode> = {
  map: <MapIcon className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />,
  vehicles: <Database className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />,
  violations: <AlertTriangle className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />,
  notifications: <Bell className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />,
  users: <Users className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />,
};

type KonstaMobileTabbarProps = {
  onLogout: () => void | Promise<void>;
  onShowTour: () => void;
};

function isMoreRoute(
  pathname: string,
  items: ReturnType<typeof navigationForRole>,
): boolean {
  return (
    moreNavIds.some((id) => {
      const item = items.find((n) => n.id === id);
      return item ? pathname.startsWith(item.path) : false;
    }) || pathname === '/more'
  );
}

export function KonstaMobileTabbar({ onLogout, onShowTour }: KonstaMobileTabbarProps) {
  const { t } = useI18n();
  const { appRole } = useSession();
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems = navigationForRole(appRole);
  const primaryItems = navItems.filter((item) =>
    (bottomNavPrimaryIds as readonly string[]).includes(item.id),
  );

  const moreActive = isMoreRoute(pathname, navItems);

  return (
    <>
      <Tabbar
        labels
        icons
        colors={KONSTA_TOOLBAR_COLORS}
        className="fixed bottom-0 left-0 right-0 z-40 !border-t-0 bg-primary"
      >
        <ToolbarPane>
          {primaryItems.map((item) => (
            <TabbarLink
              key={item.id}
              component={NavLink}
              // Konsta forwards unknown props to `component`, but its types don't declare them.
              {...({ to: item.path, end: item.path === '/' } as Record<string, unknown>)}
              active={item.path === '/' ? pathname === '/' : pathname.startsWith(item.path)}
              colors={tabbarLinkColors}
              icon={iconById[item.id]}
              label={t(item.labelKey)}
            />
          ))}
          <TabbarLink
            active={moreActive}
            colors={tabbarLinkColors}
            onClick={() => setMoreOpen(true)}
            icon={<Menu className="mx-auto h-6 w-6" strokeWidth={2} aria-hidden />}
            label={t('nav.more')}
          />
        </ToolbarPane>
      </Tabbar>

      <KonstaMoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        onLogout={onLogout}
        onShowTour={() => {
          setMoreOpen(false);
          onShowTour();
        }}
      />
    </>
  );
}