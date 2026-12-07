import type {
  ReactNode
} from 'react';

export type INavItem = {
  name: string;
  urlPrefix: string;
  url: string;
  isActive: boolean;
  icon: ReactNode;
};

export type INavContext = {
  routeName: string;
  navItems: INavItem[];
  desktopDrawerWidth: Number;
  tabletRailWidth: Number;
};
