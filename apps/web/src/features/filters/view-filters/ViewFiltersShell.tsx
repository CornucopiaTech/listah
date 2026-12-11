

import type {
  ReactNode,
} from 'react';
import { useTheme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import TagIcon from '@mui/icons-material/Tag';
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
import type {
} from '@/system/theme';
import {
  PagingContext,
} from "@/hooks/context";
// import {
//   type IViewTagsContext,
//   useViewTags,
// } from "./useViewTags";
import {
  type IViewFiltersContext,
  useViewFilters,
} from "./useViewFilters";
import {
  AppSectionPaper,
  ListBox,
  OuterBox,
} from "@/components";
import {
  type ICreateNewContext,
  useCreateNew,
} from "@/features/create-new";

export function ViewFiltersShell({ children }: { children: ReactNode }) {
  const {
    filters,
    pagination,
    pageChange,
    pageSizeChange,
    pageSortChange,
    bulkDelete,
  } = useViewFilters() as unknown as IViewFiltersContext;
  const {
    addNewItemClick,
    addNewFilterClick,
  } = useCreateNew() as unknown as ICreateNewContext;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const filtersChecked = useAppStore((state) => state.filtersChecked);
  const allFiltersChecked = useAppStore((state) => state.allFiltersChecked);

  const canBulkDelete = allFiltersChecked || filtersChecked.size > 0;
  const deleteButtonAction = canBulkDelete ? bulkDelete : () => undefined;
  const deleteButtonColor = canBulkDelete ? "primary.dark" : "text.disabled";
  const speedIconSx = {
    // backgroundColor: 'inherit',
    // // color: 'primary.main',
    // color: 'secondary.main',
    // '&:hover': {
    //   backgroundColor: 'inherit',
    // },
  };
  const speedDialActions = [
    {
      name: "add new tag",
      icon: <TagIcon sx={speedIconSx} />,
      onClick: addNewFilterClick
    },
    {
      name: "add new item",
      icon: <PostAddIcon sx={speedIconSx} />,
      onClick: addNewItemClick,
    },
  ]
  const buttonFontSize = isMobile ? "3rem" : "1.5rem";

  const pagingContextValue = {
    pagination: pagination.paging,
    pageChange: filters.length > 0 ? pageChange : undefined,
    pageSizeChange: filters.length > 0 ? pageSizeChange : undefined,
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
                // fab: {
                //   sx: {
                //     bgcolor: 'secondary.main',
                //     '&:hover': {
                //       bgcolor: 'secondary.dark',
                //     },
                //   },
                // },
                staticTooltipLabel: {
                  sx: {
                    maxWidth: 'none',
                    whiteSpace: 'nowrap',
                    backgroundColor: "primary.main",
                    color: "primary.contrastText",
                    // '&:hover': {
                    //   bgcolor: 'secondary.dark',
                    // },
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
