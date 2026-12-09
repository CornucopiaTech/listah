import * as z from "zod";


import {
  ZFilter,
} from "@/features/filters/filter";
import {
  ZTag,
} from "@/features/tags/tag";
import {
  ZItem,
} from "@/features/items/item";





export const ZEditor = z.object({
  obj: z.union([ZTag, ZFilter, ZItem]),
  flag: z.boolean(),
  modal: z.string(),
});
export type IEditor = z.infer<typeof ZEditor>;
export const DefaultEditor = {
  obj: undefined,
  flag: false,
  modal: ""
}


export const ZUrlSearch = z.object({
  p: z.string(),
  c: z.string(),
  e: z.string(),
  s: z.string(),
});
export type IUrlSearch = z.infer<typeof ZUrlSearch>;
