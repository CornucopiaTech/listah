
import {
  useCallback,
  useMemo,
  createContext,
  useContext,
} from 'react';
import type {
  ReactNode,
  ChangeEvent,
  MouseEvent,
} from 'react';
import {
  type UseQueryResult,
} from '@tanstack/react-query';
import { useUser } from '@clerk/react';
import {
  useNavigate,
  getRouteApi,
} from '@tanstack/react-router';



// Internal imports
import {
  useAppStore,
} from '@/hooks/store/boundStore';
import type {

  IReadRequest,
  IUrlSearch,
} from "@/app-types";
import {
  DefaultReadQuery,
  DefaultPagination,
  Pagination,
} from '@/app-types';
import {
  useViewTagsQuery,
  useViewTagsSummaryQuery,
} from '../queries';
import {
  encodeState,
  decodeState
} from '@/helpers/encoders';
import {
  type ITag,
  type ITagReadResponse,
} from "../tag";




export type IViewTagsContext = {
  tags: ITag[],
  pagination: Pagination,
  isPending: boolean,
  isError: boolean,
  error: Error | null,
  pageChange: (event: MouseEvent<HTMLButtonElement> | null, value: number) => void,
  pageSizeChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  pageSortChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  viewItemsClick: (idx: number) => void,
  editTagClick: (idx: number) => void,
  bulkDelete: () => void,
  selectAll: () => void,
  check: (checkedId: string) => void,
  toggleSelectAll: () => void,
}

export type IViewTagsSummaryContext = {
  summary: ITag[],
  pagination: Pagination,
  isPending: boolean,
  isError: boolean,
  error: Error | null,
}


const ViewTagsContext = createContext<IViewTagsContext | undefined>(undefined);

export function useViewTags() {
  const context = useContext(ViewTagsContext);
  if (!context) {
    throw new Error('useViewTags must be used within a ViewTagsProvider');
  }
  return context;
}

const ViewTagsSummaryContext = createContext<IViewTagsSummaryContext | undefined>(undefined);

export function useViewTagsSummary() {
  const context = useContext(ViewTagsSummaryContext);
  if (!context) {
    throw new Error('useViewTagsSummary must be used within a ViewTagsSummaryProvider');
  }
  return context;
}

export function ViewTagsProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const storeSetTagScroll = useAppStore((state) => state.setTagScroll);
  const storeSetItemScroll = useAppStore((state) => state.setItemScroll);
  const tagsChecked = useAppStore((state) => state.tagsChecked);
  const setTagsChecked = useAppStore((state) => state.setTagsChecked);
  const setAllTagsChecked = useAppStore((state) => state.setAllTagsChecked);
  const allTagsChecked = useAppStore((state) => state.allTagsChecked);


  const navigate = useNavigate();
  const routeApi = getRouteApi("/tags");
  const { query: urlQuery, pagination: urlPagination } = decodeState(routeApi.useSearch({ select: (search) => search.p, })) as unknown as IReadRequest;
  const opts = {
    pagination: { ...urlPagination },
    query: { ...urlQuery, userId: user?.id ?? "", },
  };

  const { data, isPending, isError, error, }: UseQueryResult<ITagReadResponse> = useViewTagsQuery(opts);
  const servertags = data?.tags ?? []
  const tags = servertags.map(
    (v: ITag) => ({
      ...v, rawUpdatedAt: v.updatedAt, tempUpdatedAt: new Date(v.updatedAt)
    })
  ).map(
    (v: ITag) => ({
      ...v,
      // @ts-ignore
      updatedAt: `${v.tempUpdatedAt?.getFullYear()}-${String(1 + v.tempUpdatedAt?.getMonth()).padStart(2, '0')}-${String(v.tempUpdatedAt?.getDate()).padStart(2, '0')}`
    })
  );
  const paginationObj = data?.pagination ? data.pagination : urlPagination ? urlPagination : DefaultPagination;
  const pagination = new Pagination(paginationObj);


  const pageChange = useCallback((event: MouseEvent<HTMLButtonElement> | null, value: number) => {
    if (event) { event.stopPropagation() };
    pagination.changePage(value);
    setAllTagsChecked(false);
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        const dPrev = decodeState(prev.p) as unknown as IReadRequest;
        return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
      }
    });
  }, [opts]);

  const pageSizeChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    pagination.changeSize(e.target.value);
    setAllTagsChecked(false);
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        const dPrev = decodeState(prev.p) as unknown as IReadRequest;
        return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
      }
    });
  }, [opts]);

  const pageSortChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    pagination.changeSort(e.target.value);
    setAllTagsChecked(false);
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        const dPrev = decodeState(prev.p) as unknown as IReadRequest;
        return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
      }
    });
  }, [opts]);

  const viewItemsClick = useCallback((idx: number) => {
    const it = tags[idx];
    storeSetTagScroll(idx);
    storeSetItemScroll(0);
    const c = encodeState({
      query: { ...DefaultReadQuery, userId: opts.query.userId, tags: [it.id] },
      pagination: { ...DefaultPagination, size: pagination.paging.size },
      name: it.name, parent: "/tags", flag: true,
    });
    navigate({
      // @ts-ignore
      to: "/items", search: (prev: IUrlSearch) => { return { ...prev, c } }
    });
  }, [opts]);

  const editTagClick = useCallback((idx: number) => {
    const it = tags[idx];
    storeSetTagScroll(idx);
    storeSetItemScroll(0);
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        return {
          ...prev, e: encodeState({ obj: it, flag: true, modal: "tag" })
        }
      }
    });
  }, [opts]);

  const check = useCallback((checkedId: string) => {
    // If id is already checked, uncheck it. Otherwise, check it.
    const newChecked = tagsChecked.has(checkedId) ?
      tagsChecked.difference(new Set([checkedId])) :
      tagsChecked.union(new Set([checkedId]))
    setTagsChecked(newChecked);
  }, [opts]);

  const toggleSelectAll = useCallback(() => {
    setAllTagsChecked(!allTagsChecked);
  }, [opts]);

  const contextValue = useMemo(() => ({
    tags,
    pagination,
    isPending,
    isError,
    error,
    pageChange,
    pageSizeChange,
    pageSortChange,
    viewItemsClick,
    editTagClick,
    check,
    toggleSelectAll,
  } as unknown as IViewTagsContext), [opts]);

  return <ViewTagsContext.Provider value={contextValue}> {children} </ViewTagsContext.Provider>
}

export function ViewTagsSummaryProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const routeApi = getRouteApi("/tags");
  const { query: urlQuery, pagination: urlPagination } = decodeState(routeApi.useSearch({ select: (search) => search.p, })) as unknown as IReadRequest;
  const opts = {
    pagination: { ...urlPagination },
    query: { ...urlQuery, userId: user?.id ?? "", },
  };

  const { data, isPending, isError, error, }: UseQueryResult<ITagReadResponse> = useViewTagsSummaryQuery(opts);
  const servertags = data?.tags ?? []
  const summary = servertags.map(i => i);
  const paginationObj = data?.pagination ? data.pagination : urlPagination ? urlPagination : DefaultPagination;
  const pagination = new Pagination(paginationObj);




  const contextValue = useMemo(() => ({
    summary,
    pagination,
    isPending,
    isError,
    error,
  } as unknown as IViewTagsSummaryContext), [opts]);

  return <ViewTagsSummaryContext.Provider value={contextValue}> {children} </ViewTagsSummaryContext.Provider>
}
