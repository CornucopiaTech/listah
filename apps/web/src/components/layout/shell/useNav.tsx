
import {
  useMemo,
  createContext,
  useCallback,
  useContext,
} from "react";
import type {
  ReactNode,
} from 'react';
import {
  useLocation,
} from '@tanstack/react-router';
import { useTheme } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import TagIcon from '@mui/icons-material/Tag';



// Internal imports
import type { AppTheme } from '@/system/theme';
import type {
  INavItem,
  INavContext,
} from "./nav-types";
import {
  DefaultUrlSearch,
} from '@/helpers/encoders';
import {
  useAppStore,
} from '@/hooks/store/boundStore';


const NavContext = createContext<INavContext | undefined>(undefined);


export function NavProvider({ children }: { children: ReactNode }) {
  const theme: AppTheme = useTheme();
  const pathname = useLocation({
    select: (location) => location.pathname
  });
  const routeName = (
    pathname.includes("/tags") ? "/tags" :
      pathname.includes("/items") ? "/items" :
        pathname.includes("/filters") ? "/filters" :
          ""
  );
  // const getRouteName = useCallback(() => {
  //   if (pathname.includes("/tags")) return "Tags"
  //   else if (pathname.includes("/items")) return "Items"
  //   else if (pathname.includes("/filters")) return "Filters"
  //   else return ""
  // }, []);

  // const routeName = getRouteName();
  // const checkActive = useCallback((val: string) => pathname.includes(val), []);
  const queryParams = new URLSearchParams(DefaultUrlSearch).toString();
  const bottomIconSx = { color: theme.palette.primary.dark };
  const desktopDrawerWidth = 240;
  const tabletRailWidth = 72;
  const drawer = useAppStore((state) => state.drawerOpen);
  const setDrawer = useAppStore((state) => state.setDrawer);
  const openDrawer = () => setDrawer(true);
  const closeDrawer = () => setDrawer(false);



  const navItems: Array<INavItem> = [
    {
      name: "Tags",
      urlPrefix: `/tags?`,
      url: `/tags?${queryParams}`,
      isActive: routeName == "/tags",
      icon: <TagIcon style={bottomIconSx} />,

    },
    {
      name: "Filters",
      urlPrefix: `/filters`,
      url: `/filters?${queryParams}`,
      isActive: routeName == "/filters",
      icon: <CategoryIcon style={bottomIconSx} />,
    },
  ];




  const contextValue = useMemo(() => ({
    routeName,
    navItems,
    desktopDrawerWidth,
    tabletRailWidth,
    drawer,
    openDrawer,
    closeDrawer,
  } as unknown as INavContext), []);


  return (
    <NavContext.Provider value={contextValue} >
      {children}
    </NavContext.Provider>
  );
}

export function useNav() {
  const context = useContext(NavContext);

  if (!context) {
    throw new Error('useNav must be used within a NavProvider');
  }
  return context;
}
