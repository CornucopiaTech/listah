import * as z from "zod";


import {
  ZPagination,
  DefaultPagination,
} from "@/app-types/pagination";
import {
  ZReadQuery,
  DefaultReadQuery
} from "./query";




export const ZSearchReadRequest = z.object({
  pagination: ZPagination,
  query: ZReadQuery,
  flag: z.boolean(),
});
export type ISearchReadRequest = z.infer<typeof ZSearchReadRequest>;
export const DefaultSearchReadRequest = {
  query: DefaultReadQuery,
  pagination: DefaultPagination,
  flag: false,
}


export const ZChildReadRequest = z.object({
  pagination: ZPagination,
  query: ZReadQuery,
  name: z.string(),
  parent: z.string(),
  flag: z.boolean(),
});
export type IChildReadRequest = z.infer<typeof ZChildReadRequest>;
export const DefaultChildReadRequest: IChildReadRequest = {
  query: DefaultReadQuery,
  pagination: DefaultPagination,
  name: "",
  parent: "",
  flag: false,
}


export const ZReadRequest = z.object({
  query: ZReadQuery.catch(DefaultReadQuery),
  pagination: ZPagination.catch(DefaultPagination),
});
export type IReadRequest = z.infer<typeof ZReadRequest>;
export const DefaultReadRequest: IReadRequest = {
  query: DefaultReadQuery,
  pagination: DefaultPagination,
}
