import {
  queryOptions,
  useQuery,
  keepPreviousData,
} from '@tanstack/react-query';
import type {
  UseQueryResult,
} from '@tanstack/react-query';


// Internal
import type {
  IReadRequest,
  ITagReadResponse,
  ITagPropertyReadResponse,
} from '@/app-types';
import {
  getTag,
  getTagProperty,
} from '@/api';
import {
  QueryStaleTime,
} from '@/helpers/defaults';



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
