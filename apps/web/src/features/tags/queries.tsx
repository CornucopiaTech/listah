import {
  queryOptions,
  useQueryClient,
  useMutation,
  useQuery,
  keepPreviousData,
} from '@tanstack/react-query';
import type {
  UseQueryResult,
} from '@tanstack/react-query';


// Internal
import {

} from "@/app-types";
import type {
  IReadRequest,
} from '@/app-types';
import {
  getTag,
  getTagSummary,
  getTagProperty,
  postTag,
  QueryStaleTime,
} from '@/api';
import {
  ZTags,
  type ITags,
  type ITagReadResponse,
  type ITagPropertyReadResponse,
} from "./tag";


export function tagGroupOptions(opts: IReadRequest) {
  return queryOptions({
    queryKey: ["tag", opts],
    queryFn: () => getTag(opts),
    staleTime: QueryStaleTime,
    enabled: !!opts?.query?.userId,
    placeholderData: keepPreviousData,
  })
}

export function useViewTagsQuery(opts: IReadRequest): UseQueryResult<ITagReadResponse> {
  return useQuery(tagGroupOptions(opts))
}


export function tagSummaryGroupOptions(opts: IReadRequest) {
  return queryOptions({
    queryKey: ["tag-summary", opts],
    queryFn: () => getTagSummary(opts),
    staleTime: QueryStaleTime,
    enabled: !!opts?.query?.userId,
    placeholderData: keepPreviousData,
  })
}

export function useViewTagsSummaryQuery(opts: IReadRequest): UseQueryResult<ITagReadResponse> {
  return useQuery(tagSummaryGroupOptions(opts))
}



export function tagPropertyGroupOptions(opts: IReadRequest) {
  return queryOptions({
    queryKey: ["tagProperty", opts],
    queryFn: () => getTagProperty(opts),
    staleTime: QueryStaleTime,
    enabled: !!opts?.query?.userId,
    placeholderData: keepPreviousData,
  })
}

export function useViewTagsPropertyQuery(opts: IReadRequest): UseQueryResult<ITagPropertyReadResponse> {
  return useQuery(tagPropertyGroupOptions(opts))
}

export function useUpdateTagsQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mutateTag: ITags) => {
      const mi = ZTags.parse(mutateTag);
      return postTag(mi);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tag"], refetchType: 'all', }),
        queryClient.invalidateQueries({ queryKey: ["item"], refetchType: 'all', }),
      ])
    },
    onError: (error) => {
      if (window.runtimeConfig && window.runtimeConfig.debug && window.runtimeConfig.debug == "true") {
        console.log(error);
      }
    },
  });
}
