import * as z from "zod";

import {
} from "@/app-types/pagination";
import {
  ZTag,
} from "@/features/tags/tag";
import {
  ZReadQuery,
  ZPagination,
  DefaultReadQuery,
  DefaultPagination,
} from "@/app-types";



export const ZItemFormProps = z.object({
  key: z.string().catch(''),
  value: z.string().catch(''),
})
export type IItemFormProps = z.infer<typeof ZItemFormProps>;

// Item Definitions
export const ZItemForm = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
  note: z.string().catch(""),
  props: z.array(ZItemFormProps).catch([]),
  tags: z.array(ZTag).catch([]),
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
  tags: z.array(z.string()).catch([]),
  props: z.any(),
  tagObjs: z.nullish(z.array(ZTag)).catch([]),
  propObjs: z.nullish(z.array(ZItemFormProps)).catch([]),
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
  props: {},
  tagObjs: [],
  propObjs: [],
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
