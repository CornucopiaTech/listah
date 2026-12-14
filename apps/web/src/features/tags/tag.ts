import * as z from "zod";
import {
  ZReadQuery,
  ZPagination,
  DefaultReadQuery,
  DefaultPagination,
} from "@/app-types";


export const ZTag = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
  props: z.array(z.string()).catch([]),
  count: z.nullish(z.number()).catch(0),
  softDelete: z.nullish(z.boolean().catch(false)),
  tempUpdatedAt: z.nullish(z.date()).catch(new Date()),
  updatedAt: z.string().catch(""),
});
export type ITag = z.infer<typeof ZTag>;


export const ZSlimTag = z.object({
  id: z.string().catch(''),
  userId: z.string().catch(''),
  name: z.string().catch(''),
});
export type ISlimTag = z.infer<typeof ZSlimTag>;


export const ZTags = z.array(ZTag);
export type ITags = z.infer<typeof ZTags>;

export const DefaultTag: ITag = {
  id: "",
  userId: "",
  name: "",
  props: [],
  count: 0,
  softDelete: false,
  updatedAt: "",
}



export const ZTagProperty = z.record(
  z.string(), z.object({
    value: z.array(z.string())
  })
);
export type ITagProperty = z.infer<typeof ZTagProperty>;




export const ZTagReadResponse = z.object({
  tags: z.array(ZTag).catch([]),
  tagidPropMap: ZTagProperty.catch({}),
  query: ZReadQuery.catch(DefaultReadQuery),
  pagination: ZPagination.catch(DefaultPagination),
});
export type ITagReadResponse = z.infer<typeof ZTagReadResponse>;
export const DefaultReadRequestResponse: ITagReadResponse = {
  tags: [],
  tagidPropMap: {},
  query: DefaultReadQuery,
  pagination: DefaultPagination,
}


export const ZTagPropertyReadResponse = z.object({
  props: z.array(ZTagProperty).catch([]),
  query: ZReadQuery.catch(DefaultReadQuery),
  pagination: ZPagination.catch(DefaultPagination),
});
export type ITagPropertyReadResponse = z.infer<typeof ZTagPropertyReadResponse>;
export const DefaultTagPropertyReadResponse: ITagPropertyReadResponse = {
  props: [],
  query: DefaultReadQuery,
  pagination: DefaultPagination,
}
