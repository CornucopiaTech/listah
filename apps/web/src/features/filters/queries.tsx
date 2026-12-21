import {
  queryOptions,
  useQueryClient,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import type {
  UseQueryResult,
} from '@tanstack/react-query';


// Internal
import type {
  IReadRequest,
} from '@/app-types';
import {
  getFilter,
  getFilterSummary,
  postFilter,
  QueryStaleTime,
} from '@/api';
import {
  ZFilters,
  type IFilterReadResponse,
  type IFilter,
} from "./filter";



export function filterGroupOptions(opts: IReadRequest) {
  return queryOptions({
    queryKey: ["filter", opts],
    queryFn: () => getFilter(opts),
    staleTime: QueryStaleTime,
    enabled: !!opts?.query?.userId,
  })
}

export function useViewFilterQuery(opts: IReadRequest): UseQueryResult<IFilterReadResponse> {
  return useQuery(filterGroupOptions(opts))
}


export function filterSummaryGroupOptions(opts: IReadRequest) {
  return queryOptions({
    queryKey: ["filterSummary", opts],
    queryFn: () => getFilterSummary(opts),
    staleTime: QueryStaleTime,
    enabled: !!opts?.query?.userId,
  })
}

export function useViewFilterSummaryQuery(opts: IReadRequest): UseQueryResult<IFilterReadResponse> {
  return useQuery(filterSummaryGroupOptions(opts));
}


export function useUpdateFiltersQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mutateItem: IFilter[]) => {
      const mi = ZFilters.parse(mutateItem);
      return postFilter(mi);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["filter"] }),
      ])
    },
    onError: (error) => {
      if (window.runtimeConfig && window.runtimeConfig.debug && window.runtimeConfig.debug == "true") {
        console.log(error);
      }
    },
  });
}
