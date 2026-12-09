
import {
  useMemo,
} from 'react';

import type {
  ReactNode,
} from 'react';
import {
  useNavigate,
} from '@tanstack/react-router';



// Internal imports
import type {
  IUrlSearch,
} from "@/app-types";
import {
  CreateContext
} from './useCreate';
import {
  encodeState,
} from '@/helpers/encoders';
import {

} from '@/app-types';

import {
  DefaultItem,
  DefaultTag,
  DefaultFilter,
} from '@/features';
import {
  type ICreateNewContext,
  useCreateNew,
} from "@/features/create-new";


export function CreateProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();


  const addNewItemClick = () => {
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        return {
          ...prev, e: encodeState({ obj: DefaultItem, flag: true, modal: "item" })
        }
      }
    });
  }

  const addNewFilterClick = () => {
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        return {
          ...prev, e: encodeState({ obj: DefaultFilter, flag: true, modal: "filter" })
        }
      }
    });
  }

  const addNewTagClick = () => {
    navigate({
      to: ".",
      // @ts-ignore
      search: (prev: IUrlSearch) => {
        return {
          ...prev, e: encodeState({ obj: DefaultTag, flag: true, modal: "tag" })
        }
      }
    });
  }

  const contextValue = useMemo(() => ({
    addNewItemClick,
    addNewFilterClick,
    addNewTagClick,
  } as unknown as ICreateNewContext), []);


  return <CreateContext.Provider value={contextValue}> {children} </CreateContext.Provider>
}
