
import {
  useMemo,
  createContext,
  useContext,
} from 'react';
import type {
  ReactNode,
} from 'react';
import { useUser } from '@clerk/react';
import {
  useForm,
} from "@tanstack/react-form";
import {
  useNavigate,
  getRouteApi,
} from '@tanstack/react-router';
import {
  type UseQueryResult,
} from '@tanstack/react-query';




// Internal imports
import type {
  IUrlSearch,
  IEditor,
  IRouteStrings,
  AppError,
} from "@/app-types";
import {
  DefaultEditor,
  DefaultReadRequest,
  DefaultReadQuery,
  DefaultPagination,
} from '@/app-types';
import {
  encodeState,
  decodeState
} from '@/helpers/encoders';
import {
  useUpdateItemsQuery,
} from "../queries";
import {
  useViewTagsQuery,
  useViewTagsPropertyQuery,
} from "@/features/tags";
import {
  DefaultItem,
  type IItemForm,
  type IItem,
} from "../item";
import {
  // validateItemTag,
  validateName,
  prepItemUpdate,
} from "./updates";
import type {
  ITag,
  ITagProperty,
  ITagReadResponse,
  ITagPropertyReadResponse,
} from "@/features/tags";


export type IUpdateItemsContext = {
  openDialog: boolean,
  closeDialog: () => void,
  mutation: any,
  form: any,
  title: string,
  formData: any,
  isPending: boolean,
  error: Error | null | AppError,
  tags: ITag[],
  data: any,
}


export const UpdateItemsContext = createContext<IUpdateItemsContext | undefined>(undefined);


export function useUpdateItems() {
  const context = useContext(UpdateItemsContext);
  if (!context) {
    throw new Error('useUpdateItems must be used within a UpdateItemsProvider');
  }
  return context;
}

function prepFormData(
  {
    item, tags, tagProps
  }: {
    item: IItem, tags: ITag[], tagProps: ITagProperty[],
  }) {

  const serverTagPropMap = new Map<string, string[]>(
    tagProps.map(o => [o.key, o.value])
  );

  // Use the list of all possible tags for the display object using the tags in the item iteself and the tags from the passed tag or passed filter.
  let allItemTags = item && item.tags ? item.tags.map(i => i.id) : [];
  allItemTags = [...new Set(allItemTags)];

  // Use this comprehensive list of tags to get all possible properties for the display item using serverTags.
  let displayItemProps: string[] = []
  allItemTags.forEach(
    (it) => {
      const iVal = serverTagPropMap.get(it);
      if (iVal) {
        displayItemProps = [...displayItemProps, ...iVal]
      }
    }
  );
  displayItemProps = [...new Set(displayItemProps)]


  // Get the key-values object for the identified properties.
  const displayItemPropsObj = displayItemProps.map((tg) => {
    const ap = item?.props?.filter(ip => ip.key == tg) ?? []
    if (ap.length == 0) {
      return { key: tg, value: "" }
    }
    return ap[0]
  })

  let tagObj: ITag[] = [];
  allItemTags.forEach((tg: string) => {
    const ap = tags?.filter(ip => ip.id == tg) ?? [];
    const ip = item.tags?.filter(ip => ip.id == tg) ?? [];
    if (ap.length > 0) {
      tagObj = [...tagObj, ap[0]]
    } else if (ip.length > 0) {
      tagObj = [...tagObj, ip[0] as unknown as ITag]
    }
  });

  const formData = {
    data: {
      id: item.id, userId: item.userId, name: item.name,
      note: item.note, props: displayItemPropsObj, tags: tagObj,
      softDelete: item.softDelete, suspension: 0,
    },
    tagsSet: new Set(tags.map(p => p.name)),
  };
  return formData;
}

export function UpdateItemsProvider({
  children, route }: {
    children: ReactNode, route?: IRouteStrings
  }) {
  const { user } = useUser();
  const navigate = useNavigate();
  const proute = route ?? "/items";
  // @ts-ignore
  const routeApi = getRouteApi(proute);

  const { obj, flag, modal } = decodeState(routeApi.useSearch({
    // @ts-ignore
    select: (search) => search.e,
  })) as unknown as IEditor;
  const tagQuery = {
    ...DefaultReadRequest,
    query: { ...DefaultReadQuery, userId: user?.id || "" },
    pagination: { ...DefaultPagination, size: -1, }
  }

  const {
    isPending: tagIsPending, data: serverTagData, error: tagIsError
  }: UseQueryResult<ITagReadResponse> = useViewTagsQuery(tagQuery);
  const tags = (serverTagData as unknown as ITagReadResponse)?.tags ?? [];


  const {
    isPending: tagPropsIsPending, data: serverTagProps, error: tagPropsIsError
  }: UseQueryResult<ITagPropertyReadResponse> = useViewTagsPropertyQuery(tagQuery);
  const tagProps = (serverTagProps as unknown as ITagPropertyReadResponse)?.props ?? [];
  const isPending = tagIsPending ?? tagPropsIsPending;
  const error = tagIsError ?? tagPropsIsError;


  const item = (obj ?? DefaultItem) as unknown as IItem;
  const title = item.id == "" ? "Add new item" : "Update item";
  const formData = prepFormData({ item, tags, tagProps });

  const mutation = useUpdateItemsQuery();
  const formSubmission = ({ value }: { value: IItem }) => {
    const submitValue = prepItemUpdate({ value, userId: user?.id || "" });
    mutation.mutate([submitValue]);
  };

  function formValidator({ value }: { value: IItem }) {
    const invalidName = validateName(value.name as string);
    if (invalidName) {
      return invalidName;
    }
    return undefined;
  }

  const form = useForm({
    defaultValues: { ...formData.data },
    onSubmit: formSubmission,
    validators: {
      // @ts-ignore
      onChange({ value }: { value: IItemForm }) {
        return formValidator({ value });
      },
      // @ts-ignore
      onBlur({ value }: { value: IItemForm }) {
        return formValidator({ value });
      },
    },
  });

  const openDialog = flag && modal && modal == "item" ? flag : false;
  const closeDialog = () => {
    form.reset();
    mutation.reset();
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => { return { ...prev, e: encodeState(DefaultEditor) } }
    });
  };


  const contextValue = useMemo(() => ({
    openDialog,
    closeDialog,
    mutation,
    form,
    title,
    tags,
    formData,
    isPending,
    error
  } as unknown as IUpdateItemsContext), [obj, flag, modal, proute]);

  return <UpdateItemsContext.Provider value={contextValue}>
    {children}
  </UpdateItemsContext.Provider>
}
