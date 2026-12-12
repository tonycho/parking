import { Bell, Database, Map, AlertTriangle, Users } from 'lucide-react';

import type { NavigationItem } from '../types/navigation';

/** Primary destinations in the mobile bottom tab bar. */
export const bottomNavPrimaryIds = ['map', 'vehicles', 'violations'] as const;

/** Linked from the mobile “More” menu (still on the desktop side rail). */
export const moreNavIds = ['notifications', 'users'] as const;

export const navigationConfig: NavigationItem[] = [
  {
    id: 'map',
    path: '/',
    icon: Map,
    iconActive: Map,
    labelKey: 'nav.map',
    tooltipKey: 'nav.mapTooltip',
  },
  {
    id: 'vehicles',
    path: '/vehicles',
    icon: Database,
    iconActive: Database,
    labelKey: 'nav.vehicles',
    tooltipKey: 'nav.vehiclesTooltip',
  },
  {
    id: 'violations',
    path: '/violations',
    icon: AlertTriangle,
    iconActive: AlertTriangle,
    labelKey: 'nav.violations',
    tooltipKey: 'nav.violationsTooltip',
  },
  {
    id: 'notifications',
    path: '/settings/notifications',
    icon: Bell,
    iconActive: Bell,
    labelKey: 'nav.alerts',
    tooltipKey: 'nav.alertsTooltip',
  },
  {
    id: 'users',
    path: '/users',
    icon: Users,
    iconActive: Users,
    labelKey: 'nav.users',
    tooltipKey: 'nav.usersTooltip',
  },
];
