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
}
