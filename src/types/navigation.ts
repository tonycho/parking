import type { LucideIcon } from 'lucide-react';

export interface NavigationItem {
  id: string;
  path: string;
  icon: LucideIcon;
  iconActive?: LucideIcon;
  labelKey: string;
  tooltipKey: string;
  badge?: number;
  disabled?: boolean;
  /** Hidden from nav and blocked at route unless the signed-in user is an admin. */
  adminOnly?: boolean;
}
