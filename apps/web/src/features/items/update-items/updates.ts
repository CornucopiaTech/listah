
import {
  v4 as uuidv4,
} from 'uuid';




import type {
  IItem,
  IItemForm,
  IItemFormProps,
} from '../item';

import type {
  ITag,
} from '@/features/tags';



export function prepItemUpdate({ value, userId }: { value: IItemForm, userId: string }): IItem {
  const itemId = value.id && value.id != "" ? value.id : uuidv4();
  const subProps: Record<string, string> = {};
  value.props.forEach((i: IItemFormProps) => {
    subProps[i.key] = i.value;
  })
  const tgs = value.tags?.filter(t => t.name != "").map(t => t.id);

  const submitValue = {
    id: itemId,
    userId,
    name: value.name,
    note: value.note,
    tags: tgs,
    props: subProps,
    tagObjs: undefined,
    propObjList: undefined,
    softDelete: value.softDelete,
    suspension: value.suspension,
    updatedAt: (new Date(Date.now())).toJSON(),
  }

  return submitValue;
}


export function validateName(fname: string) {
  if (fname.length < 1) {
    return "name is required";
  }
}
export function validateItemTag(fTag: ITag, knownTags: Set<string>) {
  if (fTag.name === "") {
    return "name is required";
  }
  if (!knownTags.has(fTag.name) && fTag.name != "") {
    return `Unrecognised tag (${fTag.name}) will not be saved. Please add new tag to app.`
  }
}

export function itemFormValidator({ value }: { value: IItemForm }) {
  const invalidName = validateName(value.name as string);
  if (invalidName) {
    return invalidName;
  }

  // const invalidTag = validateFilterFormTag(value.tags);
  // if (invalidTag) {
  //   return invalidTag
  // }
  return undefined;
}
