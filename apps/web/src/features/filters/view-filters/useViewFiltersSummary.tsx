
import {
  useMemo,
  createContext,
  useContext,
} from 'react';
import type {
  ReactNode,
} from 'react';
import {
  type UseQueryResult,
} from '@tanstack/react-query';
import { useUser } from '@clerk/react';
import {
  getRouteApi,
} from '@tanstack/react-router';



// Internal imports
import type {
  IReadRequest,
} from "@/app-types";
import {
  decodeState
} from '@/helpers/encoders';
import type {
  IFilterReadResponse,
  IFilter,
} from "../filter";
import {
  useViewFilterSummaryQuery,
} from '../queries';





export type IViewFiltersSummaryContext = {
  summary: IFilter[],
  isPending: boolean,
  isError: boolean,
  error: Error | null,
}


const ViewFiltersSummaryContext = createContext<IViewFiltersSummaryContext | undefined>(undefined);


export function useViewFiltersSummary() {
  const context = useContext(ViewFiltersSummaryContext);
  if (!context) {
    throw new Error('useViewFiltersSummary must be used within a ViewFiltersSummaryProvider');
  }
  return context;
}


export function ViewFiltersSummaryProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const routeApi = getRouteApi("/filters");
  const {
    query: urlQuery,
    pagination: urlPagination } = decodeState(
      routeApi.useSearch({ select: (search) => search.p, })) as unknown as IReadRequest;
  const opts = {
    pagination: { ...urlPagination },
    query: { ...urlQuery, userId: user?.id ?? "", },
  };

  const { data, isPending, isError, error }: UseQueryResult<IFilterReadResponse> = useViewFilterSummaryQuery(opts);
  const serverfilters = data?.filters ?? [];
  const summary = serverfilters.map(
    (v: IFilter) => ({ ...v, tempUpdatedAt: new Date(v.updatedAt) })
  ).map(
    (v: IFilter) => ({
      ...v,
      updatedAt: `${v.tempUpdatedAt?.getFullYear()}-${String(v.tempUpdatedAt?.getMonth()).padStart(2, '0')}-${String(v.tempUpdatedAt?.getDay()).padStart(2, '0')}`
    })
  );

  console.info({ serverfilters: serverfilters.slice(0, 2) });
  console.info({ summary: summary.slice(0, 2) });




  const contextValue = useMemo(() => ({
    summary,
    isPending,
    isError,
    error,
  } as unknown as IViewFiltersSummaryContext), [opts]);


  return <ViewFiltersSummaryContext.Provider value={contextValue}>
    {children}
  </ViewFiltersSummaryContext.Provider>
}
