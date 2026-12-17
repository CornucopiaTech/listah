import * as z from "zod";

import {
} from "@/app-types/pagination";
import {
  ZSlimTag,
} from "@/features/tags/tag";
import {
  ZReadQuery,
  ZPagination,
  DefaultReadQuery,
  DefaultPagination,
} from "@/app-types";



export const ZItemProps = z.object({
  key: z.string().catch(''),
  value: z.string().catch(''),
})
export type IItemProps = z.infer<typeof ZItemProps>;

// Item Definitions
export const ZItemForm = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
  note: z.string().catch(""),
  props: z.array(ZItemProps).catch([]),
  tags: z.array(ZSlimTag).catch([]),
  softDelete: z.nullish(z.boolean().catch(false)),
  suspension: z.nullish(z.int()),
});
export type IItemForm = z.infer<typeof ZItemForm>;



// Item Definitions
export const ZItem = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
  note: z.string().catch(""),
  props: z.array(ZItemProps).catch([]),
  tags: z.array(ZSlimTag).catch([]),
  softDelete: z.nullish(z.boolean()).catch(false),
  suspension: z.nullish(z.int()),
  tempUpdatedAt: z.nullish(z.date()).catch(new Date()),
  updatedAt: z.string().catch(""),
});
export type IItem = z.infer<typeof ZItem>;

export const ZItems = z.array(ZItem);
export type IItems = z.infer<typeof ZItems>;



export const DefaultItem = {
  id: "",
  userId: "",
  name: "",
  note: "",
  tags: [],
  props: [],
  softDelete: false,
  suspension: null,
  updatedAt: "",
}



export const ZItemReadResponse = z.object({
  items: z.array(ZItem).catch([]),
  query: ZReadQuery.catch(DefaultReadQuery),
  pagination: ZPagination.catch(DefaultPagination),
});
export type IItemReadResponse = z.infer<typeof ZItemReadResponse>;
export const DefaultItemReadResponse: IItemReadResponse = {
  items: [],
  query: DefaultReadQuery,
  pagination: DefaultPagination,
}
