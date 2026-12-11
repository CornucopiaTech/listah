
import {
  createContext,
  useContext,
  useMemo,
} from "react";
import type {
  ReactNode
} from 'react';
import {
  useNavigate,
  getRouteApi,
} from '@tanstack/react-router';



// Internal
import type {
  IChildReadRequest,
  IUrlSearch,
} from '@/app-types';
import {
  encodeState,
  decodeState
} from '@/helpers/encoders';
import {
  DefaultUrlSearch,
} from '@/helpers/encoders';
import {
  useNav
} from "./useNav";
import type {
  INavContext,
} from "./nav-types";



export type IBreadcrumbContext = {
  title: string,
  tail: string,
  route: string,
  parent: string,
  homeNav: () => void,
  titleNav: () => void;
}


const BreadcrumbContext = createContext<IBreadcrumbContext | undefined>(undefined);


export function useBreadcrumb() {
  const context = useContext(BreadcrumbContext);

  if (!context) {
    throw new Error('useBreadcrumb must be used within a BreadcrumbProvider');
  }
  return context;
}

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const {
    routeName: route,
  } = useNav() as unknown as INavContext;

  // @ts-ignore
  const routeApi = getRouteApi(route);
  const csearch = decodeState(routeApi.useSearch({
    select: (search: any) => search.c as unknown as string
  })) as unknown as IChildReadRequest;

  const routeTail = csearch?.name ?? "";
  const parent = csearch?.parent ?? "";
  const maxPrint = 10;
  const routeTitle = (parent == "/tags" || route == "/tags") ? "Tags" : (parent == "/filters" || route == "/filters") ? "Filters" : "Items";
  const routeTitlePlus = routeTitle?.length >= maxPrint ? "..." : "";
  const title = routeTitle.substring(0, maxPrint) + routeTitlePlus;
  const routeTailPlus = routeTail.length >= maxPrint ? "..." : "";
  const tail = routeTail.substring(0, maxPrint) + routeTailPlus


  const homeNav = () => navigate({ to: "/" });
  const titleNav = () => {
    navigate({
      to: csearch?.parent ?? ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        return {
          p: prev.p,
          c: encodeState(DefaultUrlSearch.c),
          e: encodeState(DefaultUrlSearch.e),
          s: encodeState(DefaultUrlSearch.s),
        }
      },
    });
  }
  const contextValue = useMemo(() => ({
    title,
    tail,
    homeNav,
    titleNav,
  } as unknown as IBreadcrumbContext), [route, csearch]);


  return <BreadcrumbContext.Provider value={contextValue}> {children} </BreadcrumbContext.Provider>
}
