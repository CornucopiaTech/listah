
import {
} from "react";
import type {
  ReactNode,
} from 'react';
import { useTheme, useMediaQuery } from '@mui/material';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import DeleteIcon from '@mui/icons-material/Delete';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import PostAddIcon from '@mui/icons-material/PostAdd';




// Internal

import {
  useAppStore,
} from '@/hooks/store/boundStore';
import type {
  IPagingContext,
} from '@/app-types';
import {
  AppSectionPaper,
  ListBox,
  OuterBox,
} from "@/components";
import {
  PagingContext,
} from "@/hooks/context";
import {
  type ICreateNewContext,
  useCreateNew,
} from "@/features/create-new";
import {
  type IViewItemsContext,
  useViewItems,
} from "./useViewItems";


// ToDo. Read the url and find out if a filter or tag is being looked at and then add the tags associated with the tag or filter to the create new item form
// ToDo: Add the functionality for inheriting properties from an existing filter.

export function ViewItemsShell({ children }: { children: ReactNode }) {
  const {
    items,
    pagination,
    pageChange,
    pageSizeChange,
    pageSortChange,
    bulkDelete,
  } = useViewItems() as unknown as IViewItemsContext;
  const {
    addNewItemClick,
  } = useCreateNew() as unknown as ICreateNewContext;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const itemsChecked = useAppStore((state) => state.itemsChecked);
  const allItemsChecked = useAppStore((state) => state.allItemsChecked);

  const canBulkDelete = allItemsChecked || itemsChecked.size > 0;
  const deleteButtonAction = canBulkDelete ? bulkDelete : () => undefined;
  const deleteButtonColor = canBulkDelete ? "primary.dark" : "text.disabled";
  const buttonFontSize = isMobile ? "3rem" : "1.5rem";
  const speedDialActions = [
    {
      name: "add new item",
      icon: <PostAddIcon />,
      onClick: addNewItemClick,
    },
  ];

  const pagingContextValue = {
    pagination: pagination.paging,
    pageChange: items.length > 0 ? pageChange : undefined,
    pageSizeChange: items.length > 0 ? pageSizeChange : undefined,
  } as unknown as IPagingContext;


  return (
    <Stack
      sx={{
        marginTop: { xs: "0.5rem", sm: "0.5rem", md: "0.5rem", lg: "3rem", xl: "4rem" },
      }}>
      {/* Header Content */}
      <Box sx={{ flexGrow: 1 }}>
        {/* List sorting*/}
        <Stack
          spacing={{ xs: 2, md: 1 }}
          direction={{ xs: "column", sm: "row" }}
          // direction={{ xs: "column", md: "row" }}
          justifyContent={{ xs: undefined, sm: "space-between" }}>
          <Button variant="contained" onClick={deleteButtonAction}
            sx={{
              minWidth: 200, width: "fit-content",
              backgroundColor: deleteButtonColor,
            }}

            startIcon={<DeleteIcon sx={{ fontSize: buttonFontSize, }} />}>
            <Typography variant="body1" textAlign={"left"}> delete selected </Typography>
          </Button>
          <FormControl
            sx={{
              minWidth: 200, height: "fit-content",
              width: "fit-content"
            }}>
            <InputLabel id="sortinput">Sort</InputLabel>
            <Select
              labelId="sortinput"
              id="sortselect"
              value={pagination.paging.sort}
              label="rows-per-page"
              //  @ts-ignore
              onChange={pageSortChange}
              sx={{
                height: "fit-content", // overall component height
                '& .MuiSelect-select': {
                  // paddingY: "1.0rem", // vertical padding
                  // paddingX: "1.0rem", // hort padding
                },
              }} >
              {pagination.sortOptions.map((i, _) =>
                <MenuItem value={i.value}>
                  <Typography variant="body2" component="div" textAlign="center" sx={{}}> {i.label} </Typography>
                </MenuItem>
              )}
            </Select>
          </FormControl>
        </Stack>


        {/* Speed dial for actions */}
        <SpeedDial
          ariaLabel="SpeedDial tooltip example"
          sx={{
            bottom: { xs: 100, sm: 120, md: 60, lg: 60 },
            right: { xs: 30, md: 40 },
            zIndex: (theme) => theme.zIndex.speedDial,
          }}
          icon={<SpeedDialIcon />} >
          {speedDialActions.map((action) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              slotProps={{
                tooltip: {
                  open: true,
                  title: action.name,
                },
                staticTooltipLabel: {
                  sx: {
                    maxWidth: 'none',
                    whiteSpace: 'nowrap',
                    backgroundColor: "primary.dark",
                    color: "primary.contrastText",
                  },
                },
              }}
              onClick={action.onClick}
            />
          ))}
        </SpeedDial>
      </Box>

      {/* Content and Pagination */}
      <AppSectionPaper>
        <PagingContext.Provider value={pagingContextValue}>
          <ListBox>
            <OuterBox>{children} </OuterBox>
          </ListBox>
        </PagingContext.Provider>
      </AppSectionPaper>
    </Stack >
  );
}
