
import type {
  ReactNode,
} from 'react';
import {
  forwardRef,
  Fragment,
  memo,
  useMemo,
} from 'react';
import { useTheme, useMediaQuery } from '@mui/material';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import EditIcon from '@mui/icons-material/Edit';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import type { TableComponents } from 'react-virtuoso';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import {
  TableVirtuoso,
  Virtuoso,
} from 'react-virtuoso';
import VisibilityIcon from '@mui/icons-material/Visibility';



// Internal
import {
  useAppStore,
} from '@/hooks/store/boundStore';
import type {
  IVirtuosoTableContext,
} from "@/app-types";
import {
  useViewFilters,
  type IViewFiltersContext,
} from "./useViewFilters";
import {
  useViewFiltersSummary,
  type IViewFiltersSummaryContext,
} from "./useViewFiltersSummary";
import {
  type IFilter,
} from "../filter";

const maxTagDisplay = 3;


// ToDo: Add id and name to tags for items and filters.
// ToDo: Add tag name to the list of filters so it can be displayed here.
const VirtuosoTableComponents: TableComponents<IFilter> = {
  Scroller: forwardRef<HTMLDivElement>((props, ref) => (
    <TableContainer component={Paper} {...props} ref={ref} />
  )),
  Table: (props) => (
    <Table {...props} size="small"
      sx={{
        borderCollapse: 'separate', tableLayout: 'fixed'
      }} />
  ),
  TableHead: forwardRef<HTMLTableSectionElement>((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),
  TableRow,
  TableBody: forwardRef<HTMLTableSectionElement>((props, ref) => (
    <TableBody {...props} ref={ref} />
  )),
};

export function ViewFilters(): ReactNode {
  const {
    filters,
    isPending,
    error,
    viewItemsClick,
    editFilterClick,
    check,
  } = useViewFilters() as unknown as IViewFiltersContext;
  const {
    summary,
  } = useViewFiltersSummary() as unknown as IViewFiltersSummaryContext;

  const data = filters.map(i => {
    const cntList = summary.filter(j => j.id == i.id);
    const count = cntList.length > 0 ? cntList[0].count : 0
    return { ...i, count }
  })

  const filtersChecked = useAppStore((state) => state.filtersChecked);
  const allFiltersChecked = useAppStore((state) => state.allFiltersChecked);

  const context = useMemo(
    () => ({
      selected: filtersChecked,
      allSelected: allFiltersChecked,
      handleSelected: check,
      handleViewUsage: viewItemsClick,
      handleEdit: editFilterClick
    }),
    [filtersChecked, check, editFilterClick, viewItemsClick]
  );

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (isPending) {
    return <LinearProgress />
  }
  if (error) {
    return <Alert severity="error">{error.message || "An error occurred. Please try again"}</Alert>
  }
  if (filters.length == 0) {
    return (
      <Typography variant="h6"> No items found </Typography>
    )
  }
  if (filters.length > 0) {
    if (isMobile) {
      return (
        <Virtuoso
          data={data}
          context={context}
          computeItemKey={(_, row) => row.id}
          // @ts-ignore
          itemContent={
            (i: number, row: IFilter, ctx: IVirtuosoTableContext) => <RowContentMobile
              item={row} index={i}
              checked={ctx.selected.has(row.id)}
              allChecked={ctx.allSelected}
              handleCheck={ctx.handleSelected}
              handleEdit={ctx.handleEdit}
              handleViewUsage={ctx.handleViewUsage}
            />
          }
        />
      )
    }
    return (
      <TableVirtuoso
        data={data}
        context={context}
        computeItemKey={(_, row) => row.id}
        // @ts-ignore
        components={VirtuosoTableComponents}
        fixedHeaderContent={() => <HeaderContent />}
        itemContent={
          (i: number, row: IFilter, ctx: IVirtuosoTableContext) => <RowContentDesktop
            item={row} index={i}
            checked={ctx.selected.has(row.id)}
            allChecked={ctx.allSelected}
            handleCheck={ctx.handleSelected}
            handleEdit={ctx.handleEdit}
            handleViewUsage={ctx.handleViewUsage}
          />
        }
      />
    );
  }
  return (
    <Alert severity="error">"An error occurred. Please try again"</Alert>
  )
}

const RowContentDesktop = memo(function RowContentDesktop(
  {
    item, index, checked, allChecked,
    handleCheck, handleEdit, handleViewUsage
  }: {
    item: IFilter, index: number, checked: boolean, allChecked: boolean,
    handleCheck: (i: string) => void,
    handleEdit: (i: number) => void,
    handleViewUsage: (i: number) => void
  }) {
  const tc = item?.name ?? "";
  const itemcount = item?.count?.toString() ?? "0";
  const fontSize = '1rem';
  const buttonFontSize = '1.1rem';
  const iconFontSize = "1.5rem";
  const actionButtonSx = {
    '&:hover': {
      boxShadow: 2,
    },
    fontSize: buttonFontSize,
    fontWeight: "500",
    display: "flex"
  }

  return (
    <Fragment>
      <TableCell
        key="select"
        component='td'
        scope={undefined}
        align='left'
        sx={{ fontSize }}>
        <Checkbox disableRipple
          checked={checked || allChecked}
          onChange={() => handleCheck(item.id)}
          slotProps={{ input: { 'aria-label': 'controlled' } }}
        />
      </TableCell>
      <TableCell
        key="name"
        component='th'
        scope='row'
        align='left'
        onClick={() => handleViewUsage(index)}
        sx={{ fontSize, }}>
        <Typography variant="body1">{tc}</Typography>
        <Grid container spacing={1}>
          {
            item.tags.slice(0, maxTagDisplay).map(
              (pr) =>
                <Chip key={pr.id} size="small" variant="filled"
                  label={
                    <Typography variant="caption" color="primary.contrastText">
                      {pr.name}
                    </Typography>
                  }
                  sx={{
                    backgroundColor: "primary.main",
                    color: "primary.contrastText"
                  }}
                />
            )
          }
          {
            item.tags.length > maxTagDisplay &&
            <Chip size="small" variant="filled"
              label={
                <Typography variant="caption" color="primary.contrastText">
                  ...
                </Typography>
              }
              sx={{
                backgroundColor: "primary.main",
                color: "primary.contrastText"
              }}
            />
          }
        </Grid>
      </TableCell>
      <TableCell
        key="count"
        component='td'
        scope={undefined}
        align='left'
        sx={{ fontSize }}>
        <Typography variant="body1">{itemcount}</Typography>
      </TableCell>
      <TableCell
        key="updatedAt"
        component='td'
        scope={undefined}
        align='left'
        sx={{ fontSize, }}>
        <Typography variant="body1">{item.updatedAt}</Typography>
      </TableCell>
      <TableCell
        key="actions"
        component='td'
        scope={undefined}
        align='left'
        sx={{ fontSize, }}>
        <Stack direction={"row"}>
          <Button key="edit"
            variant="text" color="inherit"
            onClick={() => handleEdit(index)}
            sx={actionButtonSx}
            startIcon={<EditIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography variant="body1">Edit</Typography>
          </Button>

          <Button key="view"
            variant="text" color="inherit"
            onClick={() => handleViewUsage(index)}
            sx={actionButtonSx}
            startIcon={<VisibilityIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography variant="body1">View</Typography>
          </Button>
        </Stack>
      </TableCell>
    </Fragment>
  );
});

const RowContentMobile = memo(function RowContentMobile(
  {
    item, index, checked, allChecked,
    handleCheck, handleEdit, handleViewUsage
  }: {
    item: IFilter, index: number, checked: boolean, allChecked: boolean,
    handleCheck: (i: string) => void,
    handleEdit: (i: number) => void,
    handleViewUsage: (i: number) => void
  }) {
  const itemcount = item?.count?.toString() ?? "0";
  const buttonFontSize = '0.8rem';
  const iconFontSize = "1.5rem";
  const actionButtonSx = {
    '&:hover': {
      boxShadow: 2,
    },
    fontSize: buttonFontSize,
    fontWeight: "500",
    display: "flex"
  }

  if (index == 0) {
    console.info({ filter: item })
  }

  return (
    <Card key={item.id} sx={{ borderColor: 'divider', margin: "1rem" }}>
      <CardContent sx={{ p: 2 }}>
        <Stack key="name" direction="row" spacing={1} >
          <Typography variant="subtitle1" fontWeight={600}>
            <Checkbox disableRipple
              checked={checked || allChecked}
              onChange={() => handleCheck(item.id)}
              slotProps={{ input: { 'aria-label': 'controlled' } }}
            />
            {item.name}
          </Typography>
        </Stack>
        <Grid key="others" container spacing={1}>
          {
            item.tags.slice(0, maxTagDisplay).map(
              (pr) =>
                <Chip key={pr.id} size="small" variant="filled"
                  label={
                    <Typography variant="caption" color="primary.contrastText">
                      {pr.name}
                    </Typography>
                  }
                  sx={{
                    backgroundColor: "primary.main",
                    color: "primary.contrastText"
                  }}
                />
            )
          }
          {
            item.tags.length > maxTagDisplay &&
            <Chip key={"elipses"} size="small" variant="filled"
              label={
                <Typography variant="caption" color="primary.contrastText">
                  ...
                </Typography>
              }
              sx={{
                backgroundColor: "primary.main",
                color: "primary.contrastText"
              }}
            />
          }
          <Button key="updated" variant="text" color="inherit" >
            <Typography variant="body2" color="textPrimary">Last updated: &nbsp; </Typography>
            <Typography variant="body2" color="primary.dark" fontWeight={"bold"}> {item.updatedAt} </Typography>
          </Button>
          <Button key="count" variant="text" color="inherit" >
            <Typography variant="body2" color="textPrimary">Items: &nbsp; </Typography>
            <Typography variant="body2" color="primary.dark" fontWeight={"bold"}> {itemcount} </Typography>
          </Button>
          <Button key="edit"
            variant="text" color="inherit"
            onClick={() => handleEdit(index)}
            sx={actionButtonSx}
            startIcon={<EditIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography variant="body2" color="textPrimary">Edit</Typography>
          </Button>
          <Button key="view"
            variant="text" color="inherit"
            onClick={() => handleViewUsage(index)}
            sx={actionButtonSx}
            startIcon={<VisibilityIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography variant="body2" color="textPrimary">View items</Typography>
          </Button>
        </Grid>
      </CardContent>
    </Card>
  );
});

function HeaderContent() {
  const {
    toggleSelectAll,
  } = useViewFilters() as unknown as IViewFiltersContext;
  const allFiltersChecked = useAppStore((state) => state.allFiltersChecked);
  const fontSize = "1.1rem";
  const fontWeight = "bold";
  const backgroundColor = "background.default";
  const color = "primary.main";


  return (
    <TableRow sx={{}}>
      <TableCell
        key="select"
        variant="head"
        align='left'
        style={{ width: 20 }}
        sx={{
          fontSize, fontWeight, backgroundColor, color,
          '& .MuiTableCell-root': { color },
        }} >
        <Checkbox disableRipple
          checked={allFiltersChecked}
          onChange={toggleSelectAll}
          slotProps={{ input: { 'aria-label': 'controlled' } }}
          sx={{ color, '&.Mui-checked': { color } }}
        />
      </TableCell>
      <TableCell
        key="name"
        variant="head"
        align='left'
        style={{ width: 120 }}
        sx={{
          fontSize, fontWeight, backgroundColor, color,
          '& .MuiTableCell-root': { color },
        }} >
        Name
      </TableCell>
      <TableCell
        key="count"
        variant="head"
        align='left'
        style={{ width: 50 }}
        sx={{
          fontSize, fontWeight, backgroundColor, color,
          '& .MuiTableCell-root': { color },
        }} >
        Items
      </TableCell>
      <TableCell
        key="updatedAt"
        variant="head"
        align='left'
        style={{ width: 80 }}
        sx={{
          fontSize, fontWeight, backgroundColor, color,
          '& .MuiTableCell-root': { color },
        }} >
        Last Update
      </TableCell>
      <TableCell
        key="actions"
        variant="head"
        align='left'
        style={{ width: 100 }}
        sx={{
          fontSize, fontWeight, backgroundColor, color,
          '& .MuiTableCell-root': { color },
        }} >
        Actions
      </TableCell>
    </TableRow >
  );
}
