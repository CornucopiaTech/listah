
import {
  v4 as uuidv4,
} from 'uuid';




import type {
  IItem,
  IItemForm,
} from '../item';

import type {
  ITag,
} from '@/features/tags';



export function prepItemUpdate({ value, userId }: { value: IItemForm, userId: string }): IItem {
  const itemId = value.id && value.id != "" ? value.id : uuidv4();
  const submitValue = {
    id: itemId,
    userId,
    name: value.name,
    note: value.note,
    tags: value.tags.filter(i => i.id != ""),
    props: value.props,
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

  return undefined;
}
