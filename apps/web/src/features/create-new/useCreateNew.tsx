
import {
  createContext,
  useContext,
  useMemo,
} from "react";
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
  encodeState,
} from '@/helpers/encoders';


import {
  DefaultItem,
  DefaultTag,
  DefaultFilter,
} from '@/features';



export type ICreateNewContext = {
  addNewItemClick: () => void,
  addNewFilterClick: () => void,
  addNewTagClick: () => void,
}


const CreateNewContext = createContext<ICreateNewContext | undefined>(undefined);

export function useCreateNew() {
  const context = useContext(CreateNewContext);
  if (!context) {
    throw new Error('useCreateNew must be used within a CreateNewProvider');
  }
  return context;
}

export function CreateNewProvider({ children }: { children: ReactNode }) {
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

  return <CreateNewContext.Provider value={contextValue}> {children} </CreateNewContext.Provider>
}
