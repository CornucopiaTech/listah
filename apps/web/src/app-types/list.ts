import type {
  ChangeEvent,
  MouseEvent,
  ReactNode,
} from 'react';




import {
  type IPagination,
} from "./pagination";



export type IVirtuosoTableContext = {
  selected: Set<string>,
  allSelected: boolean,
  handleSelected: (i: string) => void,
  handleEdit: (i: number) => void,
  handleViewUsage: (i: number) => void
}


export type IListContext = {
  data: [],
  pagination: IPagination,
  isPending: boolean,
  isError: boolean,
  isFetching: boolean,
  error: Error | null,
  scrollIndex: number,
  pageChange: (event: MouseEvent<HTMLButtonElement> | null, value: number) => void,
  pageSizeChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  pageSortChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  renderRow: (idx: number) => ReactNode,
  clickRow: (idx: number) => void,
}
