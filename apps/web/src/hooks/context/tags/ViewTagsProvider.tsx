
// import {
//   useCallback,
//   useMemo,
// } from 'react';
// import type {
//   ReactNode,
//   ChangeEvent,
//   MouseEvent,
// } from 'react';
// import {
//   type UseQueryResult,
// } from '@tanstack/react-query';
// import { useUser } from '@clerk/react';
// import {
//   useNavigate,
//   getRouteApi,
// } from '@tanstack/react-router';



// // Internal imports
// import {
//   useAppStore,
// } from '@/hooks/store/boundStore';
// import type {
//   IViewTagsContext,
//   ITagReadResponse,
//   IReadRequest,
//   IUrlSearch,
//   ITag,
// } from "@/app-types";
// import {
//   DefaultReadQuery,
//   DefaultPagination,
//   Pagination,
// } from '@/app-types';
// import {
//   useViewTagsQuery
// } from './queries';
// import {
//   ViewTagsContext
// } from './useTag';
// import {
//   encodeState,
//   decodeState
// } from '@/helpers/encoders';
// import {
//   useUpdateTagsQuery,
// } from './queries';



// export function ViewTagsProvider({ children }: { children: ReactNode }) {
//   const { user } = useUser();
//   const storeSetTagScroll = useAppStore((state) => state.setTagScroll);
//   const storeSetItemScroll = useAppStore((state) => state.setItemScroll);
//   const tagsChecked = useAppStore((state) => state.tagsChecked);
//   const setTagsChecked = useAppStore((state) => state.setTagsChecked);
//   const setAllTagsChecked = useAppStore((state) => state.setAllTagsChecked);
//   const allTagsChecked = useAppStore((state) => state.allTagsChecked);
//   const mutation = useUpdateTagsQuery();


//   const navigate = useNavigate();
//   const routeApi = getRouteApi("/tags");
//   const { query: urlQuery, pagination: urlPagination } = decodeState(routeApi.useSearch({ select: (search) => search.p, })) as unknown as IReadRequest;
//   const opts = {
//     pagination: { ...urlPagination },
//     query: { ...urlQuery, userId: user?.id ?? "", },
//   };

//   const { data, isPending, isError, error, }: UseQueryResult<ITagReadResponse> = useViewTagsQuery(opts);
//   const servertags = data?.tags ?? []
//   const tags = servertags.map(
//     (v: ITag) => ({ ...v, tempUpdatedAt: new Date(v.updatedAt) })
//   ).map(
//     (v: ITag) => ({
//       ...v,
//       updatedAt: `${v.tempUpdatedAt?.getFullYear()}-${String(v.tempUpdatedAt?.getMonth()).padStart(2, '0')}-${String(v.tempUpdatedAt?.getDay()).padStart(2, '0')}`
//     })
//   );
//   const paginationObj = data?.pagination ? data.pagination : urlPagination ? urlPagination : DefaultPagination;
//   const pagination = new Pagination(paginationObj);


//   const pageChange = useCallback((event: MouseEvent<HTMLButtonElement> | null, value: number) => {
//     if (event) { event.stopPropagation() };
//     pagination.changePage(value);
//     setAllTagsChecked(false);
//     navigate({
//       to: ".",
//       // @ts-ignore
//       search: (prev: IUrlSearch) => {
//         const dPrev = decodeState(prev.p) as unknown as IReadRequest;
//         return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
//       }
//     });
//   }, [opts]);

//   const pageSizeChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     pagination.changeSize(e.target.value);
//     setAllTagsChecked(false);
//     navigate({
//       to: ".",
//       // @ts-ignore
//       search: (prev: IUrlSearch) => {
//         const dPrev = decodeState(prev.p) as unknown as IReadRequest;
//         return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
//       }
//     });
//   }, [opts]);

//   const pageSortChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     pagination.changeSort(e.target.value);
//     setAllTagsChecked(false);
//     navigate({
//       to: ".",
//       // @ts-ignore
//       search: (prev: IUrlSearch) => {
//         const dPrev = decodeState(prev.p) as unknown as IReadRequest;
//         return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
//       }
//     });
//   }, [opts]);

//   const viewItemsClick = useCallback((idx: number) => {
//     const it = tags[idx];
//     storeSetTagScroll(idx);
//     storeSetItemScroll(0);
//     const c = encodeState({
//       query: { ...DefaultReadQuery, userId: opts.query.userId, tags: [it.id] },
//       pagination: { ...DefaultPagination, size: pagination.paging.size },
//       name: it.name, parent: "/tags", flag: true,
//     });
//     navigate({
//       // @ts-ignore
//       to: "/items", search: (prev: IUrlSearch) => { return { ...prev, c } }
//     });
//   }, [opts]);

//   const editTagClick = useCallback((idx: number) => {
//     const it = tags[idx];
//     storeSetTagScroll(idx);
//     storeSetItemScroll(0);
//     navigate({
//       to: ".",
//       // @ts-ignore
//       search: (prev: IUrlSearch) => {
//         return {
//           ...prev, e: encodeState({ obj: it, flag: true, modal: "tag" })
//         }
//       }
//     });
//   }, [opts]);

//   const check = useCallback((checkedId: string) => {
//     // If id is already checked, uncheck it. Otherwise, check it.
//     const newChecked = tagsChecked.has(checkedId) ?
//       tagsChecked.difference(new Set([checkedId])) :
//       tagsChecked.union(new Set([checkedId]))
//     setTagsChecked(newChecked);
//   }, [opts]);

//   const toggleSelectAll = useCallback(() => {
//     setAllTagsChecked(!allTagsChecked);
//   }, [opts]);

//   const bulkDelete = useCallback(() => {
//     let deleted = tags.filter(
//       (val: ITag) => allTagsChecked ? true : tagsChecked.has(val.id)
//     ).map(
//       (val: ITag) => ({ ...val, softDelete: true, updatedAt: val.tempUpdatedAt?.toJSON() || "" })
//     );

//     mutation.mutate(deleted, {
//       onSuccess: () => {
//         pagination.resetPaging();
//         console.info({ pagination: pagination.paging });
//         setTagsChecked(new Set());
//         setAllTagsChecked(false);
//         navigate({
//           to: ".",
//           // @ts-ignore
//           search: (prev: IUrlSearch) => {
//             const dPrev = decodeState(prev.p) as unknown as IReadRequest;
//             return { ...prev, p: encodeState({ ...dPrev, pagination: pagination.paging }) }
//           }
//         });
//       }
//     });
//   }, [opts]);


//   const contextValue = useMemo(() => ({
//     tags,
//     pagination,
//     isPending,
//     isError,
//     error,
//     pageChange,
//     pageSizeChange,
//     pageSortChange,
//     viewItemsClick,
//     editTagClick,
//     bulkDelete,
//     check,
//     toggleSelectAll,
//   } as unknown as IViewTagsContext), [opts]);

//   return <ViewTagsContext.Provider value={contextValue}> {children} </ViewTagsContext.Provider>
// }
