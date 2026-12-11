

import * as z from "zod";

import {
  ZReadQuery,
  ZPagination,
  DefaultReadQuery,
  DefaultPagination,
} from "@/app-types";
import {
  ZTag,
} from "@/features/tags/tag";



export const ZFilter = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
  tags: z.array(z.string()).catch([]),
  tagObjs: z.nullish(z.array(ZTag)).catch([]),
  count: z.nullish(z.number()).catch(0),
  softDelete: z.nullish(z.boolean().catch(false)),
  tempUpdatedAt: z.nullish(z.date()).catch(new Date()),
  updatedAt: z.string().catch(""),
});
export type IFilter = z.infer<typeof ZFilter>;

export const ZFilters = z.array(ZFilter);
export type IFilters = z.infer<typeof ZFilters>;

export const DefaultFilter: IFilter = {
  id: '',
  userId: '',
  name: '',
  tags: [],
  count: 0,
  softDelete: false,
  updatedAt: "",
}



export const ZFilterReadResponse = z.object({
  filters: z.array(ZFilter).catch([]),
  query: ZReadQuery.catch(DefaultReadQuery),
  pagination: ZPagination.catch(DefaultPagination),
});
export type IFilterReadResponse = z.infer<typeof ZFilterReadResponse>;
export const DefaultFilterReadResponse: IFilterReadResponse = {
  filters: [],
  query: DefaultReadQuery,
  pagination: DefaultPagination,
}

export type IFilterFormCheckedTag = {
  name: string,
  id: string,
  checked: boolean,
};


export type IFilterForm = {
  name: string,
  id: string,
  tags: Array<IFilterFormCheckedTag>,
  softDelete: boolean,
};
