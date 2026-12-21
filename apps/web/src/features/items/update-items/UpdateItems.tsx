
import {
  Fragment,
  useState,
} from "react";
import type {
  ReactNode,
  SyntheticEvent,
  ChangeEvent,
} from 'react';
import { useTheme } from '@mui/material';
import ListItem from '@mui/material/ListItem';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import MenuItem from '@mui/material/MenuItem';





// Internal
import type { AppTheme } from '@/system/theme';
import type {
  IFormContext,
} from '@/app-types';
import {
} from '@/app-types';
import {
  FormContext,
} from "@/hooks/context";
import {
  getFormItemPropsArrayTextFieldProps,
  getFormTextFieldProps,
  ItemFormTagBox,
  FormDialog,
  UpdateFormActions,
  AlertDialog,
} from "@/components";
import {
  validateItemTag,
} from "./updates";

import {
  type IUpdateItemsContext,
  useUpdateItems,
} from "./useUpdateItems";
import {
  type IItemProps,
} from "../item";
import {
  DefaultTag,
  type ITag,
} from "@/features/tags";


// ToDo. Read the url and find out if a filter or tag is being looked at and then add the tags associated with the tag or filter to the create new item form
// ToDo: Add the functionality for inheriting properties from an existing filter.

function AppItemFormTagAutocompleteField(): ReactNode {
  const {
    form,
    formData,
    tags,
  } = useUpdateItems() as unknown as IUpdateItemsContext;
  const { tagsSet } = formData;
  const theme: AppTheme = useTheme();

  const defaultTagToDelete = { p: null, c: null }
  const [tagToDelete, setTagToDelete] = useState<{ c: any, p: any }>(defaultTagToDelete);
  const serverTags = tags;

  const yesDeleteTag = () => handleTagDeletePostConfirm({ ...tagToDelete, uInput: true });
  const noKeepTag = () => handleTagDeletePostConfirm({ ...tagToDelete, uInput: false });

  function addNewTagProps({ value }: any) {
    // Update the list of item props when a tag is added or removed.

    // Get the current list of props
    const oldProps = form.getFieldValue('props');

    // Get the props of all the tags that are currently in the item
    let newPropList: string[] = [];
    (value as ITag[]).forEach((iterTag: ITag) => {
      const iterTagProps = iterTag?.props ?? []
      newPropList = [...newPropList, ...iterTagProps]
    }, []);

    // Removed dupes and sort the properties.
    newPropList = [...new Set(newPropList)].sort()

    // Parse the new list of props to get the props that will be attached to the item.
    let newProps: IItemProps[] = [];
    newPropList.filter(i => i !== "").forEach(
      (iterProp: string) => {
        const inOldProp = oldProps.filter((i: IItemProps) => i.key == iterProp)
        if (inOldProp.length == 0) {
          newProps = [...newProps, { key: iterProp, value: "" }]
        } else {
          newProps = [...newProps, { key: iterProp, value: inOldProp[0].value || "" }]
        }
      }
    );

    // Sort the props by key and set the new props object to the form field.
    newProps = newProps.sort((a: IItemProps, b: IItemProps) => b.key.localeCompare(a.key))
    form.setFieldValue('props', newProps)
  }

  function handleTagsChange(parentF: any, childF: any, newValue: string | null) {
    const sval = newValue ? newValue : "";
    if (sval == "" && childF.state.value.id != "") {
      // If the value was deleted, replace the tag object with the default tag object.
      setTagToDelete({ c: childF, p: parentF });
    } else if (sval == "" && childF.state.value.id == "") {
      handleTagDeletePostConfirm({ c: childF, p: parentF, uInput: true })
    } else {
      // If a nonzero value is added, then use the information to update the tag object.
      handleTagAdd(parentF, childF, newValue)
    }
  }

  function handleTagAdd(parentF: any, childF: any, newValue: string | null) {
    const sval = newValue ? newValue : "";

    // Get the list of tags from the parent field.
    const fField = parentF?.state?.value as unknown as ITag[] ?? [];

    // If a nonzero value is added, then use the information to update the tag object.
    // Use the value passed to get the tag object from the full list of tags.
    const it = serverTags.filter((itt: ITag) => itt.name == sval);
    // If the passed value is a known name of a tag, add the tag to the item
    if (it.length > 0) {
      childF.handleChange(it[0]);
      addNewTagProps({ value: [...fField, it[0]] })
    }
    // Else, add the default tag to the item.
    // This will be filtered out before saving if no tag is eventually selected before saving..
    else {
      childF.handleChange({ ...DefaultTag, name: sval });
    }
  }

  function handleTagDeletePostConfirm({ p, c, uInput }: { p: any, c: any, uInput: boolean }) {
    if (!uInput) {
      setTagToDelete(defaultTagToDelete);
      return
    }

    // Get the parent field of the tag to be deleted.
    // @ts-ignore
    const par = p;
    // Get the child field of the tag to be deleted. I.e the specific instance/object in the tag list that would be deleted.
    // @ts-ignore
    const chd = c;
    const fField = par?.state?.value as unknown as ITag[] ?? [];

    // Filter out the tag that should be deleted from the list of tags.
    const newTagList = fField.filter(fsv => fsv.id != chd.state.value.id);

    // Change the tag props based on this new list of tags.
    addNewTagProps({ value: newTagList });

    // If there will be more than 1 tag left after removing the child tag, remove the index of the child tag from the parent tag.
    if (newTagList.filter(itt => itt.name !== "").length >= 1) {
      const removeIdx = par.state.value.map(
        (iF: ITag) => iF.id
      ).indexOf(chd.state.value.id);
      if (removeIdx > -1) {
        par.removeValue(removeIdx);
      }
    }
    // If there will be no tags left after removing the child tag, set the child tag to the default tag so that there would always be a tag object to manipulate.
    else {
      chd.handleChange(DefaultTag);
    }
    setTagToDelete(defaultTagToDelete);
  }

  const dialogTitle = tagToDelete?.c?.state.value.name ?? "";

  const dialogContent = (
    <Fragment>
      <Typography variant="body2">
        Deleting this tag might remove the following item properties:
      </Typography>

      <List>
        {/* @ts-ignore */}
        {tagToDelete?.c?.state.value.props.map((tp) =>
          <ListItem disablePadding>
            <ListItemButton>
              <ListItemText
                primary={
                  <Typography variant="condensedBody2" >{tp}</Typography>
                }
              />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Fragment>
  );


  const dialogActions = (
    <Stack direction="row" spacing={4}>
      <Button variant="contained" onClick={noKeepTag}>Cancel</Button>
      <Button variant="contained" color="error" onClick={yesDeleteTag}> Delete </Button>
    </Stack>
  );

  const validator = {
    onChange: ({ value }: { value: ITag }) => validateItemTag(value as unknown as ITag, tagsSet),
    onBlur: ({ value }: { value: ITag }) => validateItemTag(value as unknown as ITag, tagsSet),
  };

  return (
    <form.Field name="tags" mode="array" key="tag-parent" >
      {
        (field: any) => {
          return <Fragment>
            <AlertDialog
              openDialog={tagToDelete.p !== null}
              title={dialogTitle}
              content={dialogContent}
              actions={dialogActions}
            />
            {/* @ts-ignore */}
            <ItemFormTagBox key="tags" component="fieldset">
              <legend style={{ padding: '0 0.5rem', color: theme.palette.primary.main, fontSize: "12px" }}>tags</legend>
              <Button variant="text" color="inherit" onClick={() => field.pushValue(DefaultTag)} >
                Click here to add a new tag
              </Button>
              {
                field.state.value && field.state.value.length > 0 &&
                <Grid container spacing={3}>{
                  field.state.value && field.state.value.map((_: any, i: number) => {
                    return (
                      <form.Field key={i} name={`tags[${i}]`} validators={validator} >{
                        (subField: any) => {
                          return (<Autocomplete key={i} //Using the tag id as the key causes the form to lose focus when adding new tags to the form, especially when the form length is longer than the maximum allowed length of the dialog.
                            sx={{ width: "300px" }}
                            slotProps={{ listbox: { sx: { fontSize: '14px', } }, }}
                            size="small"
                            id={"item-tag-" + i}
                            autoHighlight
                            options={serverTags.map((opt: ITag) => opt.name)}
                            value={subField.state.value.name}
                            inputValue={subField.state.value.name}
                            onChange={
                              (e: SyntheticEvent<Element, Event>, newValue: string | null) => {
                                // Handles ONLY changes from the provided options.
                                e && e.preventDefault();
                                e && e.stopPropagation();
                                handleTagsChange(field, subField, newValue);
                              }
                            }
                            onInputChange={
                              (e: SyntheticEvent<Element, Event>, newValue: string) => {
                                // Handles both handwritten and provided option value changes.
                                e && e.preventDefault();
                                e && e.stopPropagation();
                                handleTagsChange(field, subField, newValue);
                              }
                            }
                            renderInput={
                              (params) =>
                                <TextField
                                  error={subField.state.meta.errors.length > 0}
                                  helperText={subField.state.meta.errors.join(', ')}
                                  // slotProps causes autocorrect to stop working
                                  margin="dense"
                                  {...params}
                                  label=""
                                  // label={"tag " + (i + 1)}
                                  variant="standard"
                                />
                            }

                          />
                          )
                        }
                      }</form.Field>
                    );
                  })
                }</Grid>
              }
            </ItemFormTagBox>
          </Fragment>
        }
      }
    </form.Field >
  );

}

export function UpdateItems() {
  const {
    openDialog,
    closeDialog,
    mutation,
    form,
    title,
    formData,
    isPending,
    error,
    tags,
  } = useUpdateItems() as unknown as IUpdateItemsContext;
  let content = <LinearProgress />;
  let actions = undefined;
  if (isPending) {
    content = <LinearProgress />;
  }
  if (error) {
    content = (
      <Alert severity="error"> {error?.message || "An error occurred. Please try again"}</Alert>
    );
  }
  if (!isPending && !error && tags.length == 0) {
    content = (
      <Typography variant="h6"> No tags found </Typography>
    );
  }
  if (tags.length > 0 && formData) {
    const suspension = [
      {
        value: 0,
        label: 'None',
      },
      {
        value: 1,
        label: '1 day',
      },
      {
        value: 3,
        label: '3 days',
      },
      {
        value: 7,
        label: '7 days',
      },
      {
        value: 30,
        label: '30 days',
      },
      {
        value: 365,
        label: '365 days',
      },
    ];
    content = (
      <Box component="section" >
        <Stack spacing={0} sx={{ width: '100%' }} >
          <Grid container spacing={3}>
            <form.Field key="name" name="name"
              children={(field: any) => {
                const props = getFormTextFieldProps({ key: "name", field, });
                // @ts-ignore
                return <TextField {...props} />
              }}
            />
            <form.Field key="suspension" name="suspension"
              children={(field: any) => {
                return <TextField
                  id="view suspension"
                  select
                  label="view suspension"
                  value={field.state.value}
                  helperText="suspend item from view for"
                  variant="standard"
                  multiline
                  size="small"
                  margin="dense"
                  fullWidth
                  onChange={(e: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => field.handleChange(e.target.value)}
                  sx={{ minWidth: "100px" }}
                >
                  {suspension.map((option) => (
                    <MenuItem key={option.value} value={option.value ?? ""}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              }}
            />
            <form.Field key="note" name="note"
              children={(field: any) => {
                const props = getFormTextFieldProps({ key: "note", field, });
                // @ts-ignore
                return <TextField key="note" {...props} />
              }}
            />
            <form.Field name="props" mode="array">
              {
                (field: any) => (
                  <Fragment >
                    {
                      field.state.value &&
                      field.state.value.map((_: any, i: number) => {
                        return <form.Field key={"item-prop-key-" + i} name={`props[${i}]`}>{
                          (subField: any) => {
                            const cprops = getFormItemPropsArrayTextFieldProps({ key: "props", field, subField, idx: i });
                            // @ts-ignore
                            return <TextField {...cprops} />
                          }
                        }</form.Field>
                      })
                    }
                  </Fragment>
                )
              }
            </form.Field>
          </Grid>
          <AppItemFormTagAutocompleteField />
        </Stack>
      </Box>
    );
    actions = <UpdateFormActions />
  }

  const contextValue = {
    title,
    content,
    actions,
    openDialog,
    closeDialog,
    form,
    mutation,
  } as unknown as IFormContext;

  return <FormContext.Provider value={contextValue} > <FormDialog /> </FormContext.Provider >
}
