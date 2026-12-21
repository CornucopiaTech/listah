
import {
  v4 as uuidv4,
} from 'uuid';




import type {
  IFilter,
  IFilterFormCheckedTag,
  IFilterForm,
} from '../filter';
;
import {
  type ISlimTag
} from "@/features/tags/tag";



export function validateName(fname: string) {
  if (fname.length < 1) {
    return "name is required";
  }
}

export function prepFilterUpdate({ value, userId }: { value: IFilterForm, userId: string }): IFilter {
  let checkedCategories: ISlimTag[] = value.tags.filter(
    (i: IFilterFormCheckedTag) => i.checked
  ).map(
    (i: IFilterFormCheckedTag) => ({ id: i.id, userId: i.userId, name: i.name })
  );

  const prevId = value["id"] as string;
  const submitValue = {
    id: prevId !== "" ? prevId : uuidv4(),
    userId,
    name: value.name as string,
    tags: checkedCategories,
    filters: [],
    count: 0,
    softDelete: value?.softDelete,
    updatedAt: (new Date(Date.now())).toJSON(),
  };
  return submitValue;
}


export function validateFilterFormTag(value: Array<IFilterFormCheckedTag>) {
  let checked: Array<IFilterFormCheckedTag> = value.filter((i) => i.checked);
  if (checked.length < 1) {
    return "At least one tag is required";
  }
}


export function filterFormValidator({ value }: { value: IFilterForm }) {
  const invalidName = validateName(value.name as string);
  if (invalidName) {
    return invalidName;
  }

  const invalidTag = validateFilterFormTag(value.tags);
  if (invalidTag) {
    return invalidTag
  }
  return undefined;
}
