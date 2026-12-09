import type {
  ReactNode,
} from 'react';



export type IFormDataContext = {
  isPending: boolean,
  isError: boolean,
  data: any,
  formData: any,
  error: Error | null,
}

export type IFormBuilder = {
  name: string,
  mode: string,
  kind: string,
  componentPropGen: () => any,
  legend: string,
  newValueHint: string,
  newValue: any,

}

export type IFormContextWithBuilder = {
  formBuilder: IFormBuilder[],
  defaultValue: any,
  formValidators: ({ value }: { value: any }) => string | undefined,
  prepSubmission: ({ value, userId }: { value: any, userId?: string }) => void,
  mutator: () => any,
  title: string,
  actions: ReactNode,
  openDialog: boolean,
  closeDialog: () => void,
}


export type IFormContext = {
  title: string,
  actions: ReactNode,
  content: ReactNode,
  openDialog: boolean,
  closeDialog: () => void,
  form: any,
  mutation: any,
}
