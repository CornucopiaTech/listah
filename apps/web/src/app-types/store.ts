
import type {
  IItem,
} from "@/features/items/item";
import type {
  ITag,
} from "@/features/tags/tag";
import type {
  IFilter,
} from "@/features/filters/filter";



// Common Layout Store
export type ILayoutState = {
  drawerOpen: boolean
  searchQuery: undefined | string
  successMsg: string | null | undefined
  warnMsg: string | null | undefined
  errorMsg: string | null | undefined
}
export type ILayoutActions = {
  setDrawer: (drawerOpen: boolean) => void
  setSearchQuery: (searchQuery: undefined | string) => void
  setErrorMsg: (errorMsg: null | undefined | string) => void
  setWarnMsg: (warnMsg: null | undefined | string) => void
  setSuccessMsg: (successMsg: null | undefined | string) => void
  reset: () => void
}
export type ILayoutSlice = ILayoutState & ILayoutActions;


// Tag Page Store
export type ITagState = {
  tagModal: boolean
  displayTag: undefined | ITag
  tagScroll: number
  tagAlertMsg: string | null | undefined
  alertMsg: string | null | undefined
  tagsChecked: Set<string>
  allTagsChecked: boolean
}
export type ITagActions = {
  setTagModal: (tagModal: boolean) => void
  setDisplayTag: (displayTag: undefined | ITag) => void
  setTagScroll: (tagScroll: number) => void
  setTagsChecked: (tagsChecked: Set<string>) => void
  setAllTagsChecked: (allTagsChecked: boolean) => void
  setTagAlertMsg: (tagAlertMsg: undefined | string) => void
  setAlertMsg: (tagAlertMsg: undefined | string) => void
  reset: () => void
}
export type ITagSlice = ITagState & ITagActions;


// Filter Page Store
export type IFilterState = {
  filterModal: boolean
  displayFilter: undefined | IFilter
  filterScroll: number
  filtersChecked: Set<string>
  allFiltersChecked: boolean
}
export type IFilterActions = {
  setFilterModal: (filterModal: boolean) => void
  setDisplayFilter: (displayFilter: undefined | IFilter) => void
  setFilterScroll: (filterScroll: number) => void
  setFiltersChecked: (filtersChecked: Set<string>) => void
  setAllFiltersChecked: (allFiltersChecked: boolean) => void
  reset: () => void
}
export type IFilterSlice = IFilterState & IFilterActions;



// Item Store
export type IItemState = {
  message: string
  itemModal: boolean
  displayItem: IItem
  itemSearchQuery: string
  itemTitle: undefined | string
  itemReference: undefined | ITag | IFilter
  itemScroll: number
  itemsChecked: Set<string>
  allItemsChecked: boolean
}
export type IItemActions = {
  setMessage: (message: string) => void
  setItemModal: (itemModal: boolean) => void
  setDisplayItem: (displayItem: IItem) => void
  setItemSearchQuery: (itemSearchQuery: string) => void
  setItemTitle: (itemTitle: string) => void
  setItemReference: (itemReference: undefined | ITag | IFilter) => void
  setItemScroll: (itemScroll: number) => void
  setItemsChecked: (itemsChecked: Set<string>) => void
  setAllItemsChecked: (allItemsChecked: boolean) => void
  reset: () => void
}
export type IItemSlice = IItemState & IItemActions;



export type IStore = ILayoutSlice & ITagSlice & IFilterSlice & IItemSlice;
