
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
import {
  type ITag,
  type ITagReadResponse,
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

function prepFormData({ item, data, }: { item: IItem, data: ITagReadResponse }) {
  const serverTags: ITag[] = data?.tags ?? [];
  const serverTagPropMap = new Map<string, { value: string[] }>(Object.entries(data?.tagidPropMap ?? {}));
  // Use the list of all possible tags for the display object using the tags in the item iteself and the tags from the passed tag or passed filter.
  let allItemTags = item && item.tags ? [...item.tags] : [];
  let tgs = item && item.tags ? [...item.tags] : [];
  allItemTags = [...new Set(allItemTags)]
  tgs = [...new Set(tgs)]

  // Use this comprehensive list of tags to get all possible properties for the display item using serverTags.
  let displayItemProps: string[] = []
  allItemTags.forEach(
    (it) => {
      const iVal = serverTagPropMap.get(it);
      if (iVal) {
        displayItemProps = [...displayItemProps, ...iVal.value]
      }
    }
  );
  displayItemProps = [...new Set(displayItemProps)]


  // Get the key-values object for the identified properties.
  const displayItemPropsObj = displayItemProps.map((tg) => {
    const ap = item?.propObjs?.filter(ip => ip.key == tg) ?? []
    if (ap.length == 0) {
      return { key: tg, value: "" }
    }
    return ap[0]
  })

  let tagObj: ITag[] = []
  allItemTags.forEach((tg: string) => {
    const ap = serverTags?.filter(ip => ip.id == tg) ?? [];
    if (ap.length > 0) {
      tagObj = [...tagObj, ap[0]]
    }
  });

  const formData = {
    data: {
      id: item.id, userId: item.userId, name: item.name,
      note: item.note, props: displayItemPropsObj, tags: tagObj,
      softDelete: item.softDelete, suspension: 0,
    },
    tagsSet: new Set(serverTags.map(p => p.name)),
  };
  return formData;
}

export function UpdateItemsProvider({ children, route }: { children: ReactNode, route?: IRouteStrings }) {
  const { user } = useUser();
  const navigate = useNavigate();
  const proute = route ?? "/items";
  // @ts-ignore
  const routeApi = getRouteApi(proute);
  // @ts-ignore
  const { obj, flag, modal } = decodeState(routeApi.useSearch({ select: (search) => search.e, })) as unknown as IEditor;
  const tagQuery = {
    ...DefaultReadRequest,
    query: { ...DefaultReadQuery, userId: user?.id || "" },
    pagination: { ...DefaultPagination, size: -1, }
  }
  const {
    isPending, data: queryData, error
  }: UseQueryResult<ITagReadResponse> = useViewTagsQuery(tagQuery);
  const data = queryData as unknown as ITagReadResponse;
  const tags = data?.tags ?? [];

  const item = (obj ?? DefaultItem) as unknown as IItem;
  const title = item.id == "" ? "Add new item" : "Update item";
  const formData = prepFormData({ item, data, });

  const mutation = useUpdateItemsQuery();
  const formSubmission = ({ value }: { value: IItemForm }) => {
    const submitValue = prepItemUpdate({ value, userId: user?.id || "" });
    mutation.mutate([submitValue]);
  };

  function formValidator({ value }: { value: IItemForm }) {
    const invalidName = validateName(value.name as string);
    if (invalidName) {
      return invalidName;
    }

    // const invalidTag = validateItemTags(value.tags, formData.tagsSet);
    // if (invalidTag) {
    //   return invalidTag
    // }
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
