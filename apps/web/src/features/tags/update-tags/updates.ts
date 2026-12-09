
import {
  v4 as uuidv4,
} from 'uuid';




import type {
  ITag,
} from '../tag';


function validateName(fname: string) {
  if (fname.length < 1) {
    return "name is required";
  }
}


export function tagFormValidator({ value }: { value: ITag }) {
  const invalidName = validateName(value.name as string);
  if (invalidName) {
    return invalidName;
  }

  const invalidProps = validateTagProps(value.props);
  if (invalidProps) {
    return invalidProps
  }
  return undefined;
}


export function prepTagUpdate({ value, userId }: { value: ITag, userId: string }): ITag {
  const itemId = value.id && value.id != "" ? value.id : uuidv4();
  const submitValue = {
    userId,
    id: itemId,
    name: value.name,
    props: value.props?.filter((t) => t != ""),
    softDelete: value?.softDelete,
    count: undefined,
    updatedAt: (new Date(Date.now())).toJSON(),
  }
  return submitValue;
}

export function validateFieldPresence(fname: string) {
  if (fname.length < 1) {
    return "required";
  }
}

export function validateTagProp(value: string) {
  return validateFieldPresence(value);
}

export function validateTagProps(value: Array<string>) {
  if (value.filter(i => i !== "").length < 1) {
    return "tag must have properties";
  }
}
