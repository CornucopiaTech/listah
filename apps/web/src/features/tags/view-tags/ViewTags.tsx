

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
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Alert from '@mui/material/Alert';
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
} from '@/app-types';
import type {
} from '@/system/theme';
import {
  useViewTags,
  useViewTagsSummary,
  type IViewTagsContext,
  type IViewTagsSummaryContext,
} from "./useViewTags";
import {
  type ITag,
} from "../tag";



const maxPropsDisplay = 3;

const VirtuosoTableComponents: TableComponents<ITag> = {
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

const RowContentDesktop = memo(function RowContentDesktop(
  {
    item, index, checked, allChecked,
    handleCheck, handleEdit, handleViewUsage
  }: {
    item: ITag, index: number, checked: boolean, allChecked: boolean,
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
            item.props.slice(0, maxPropsDisplay).map(
              (pr) =>
                <Chip key={pr} size="small" variant="filled"
                  label={
                    <Typography variant="caption" color="primary.contrastText">
                      {pr}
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
            item.props.length > maxPropsDisplay &&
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
    item: ITag, index: number, checked: boolean, allChecked: boolean,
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
            item.props.slice(0, maxPropsDisplay).map(
              (pr) =>
                <Chip key={pr} size="small" variant="filled"
                  label={
                    <Typography variant="caption" color="primary.contrastText">
                      {pr}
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
            item.props.length > maxPropsDisplay &&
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
            <Typography component="span" variant="body2" color="textPrimary">Last updated: &nbsp; </Typography>
            <Typography component="span" variant="body2" color="primary.dark" fontWeight={"bold"}> {item.updatedAt} </Typography>
          </Button>
          <Button key="count" variant="text" color="inherit" >
            <Typography component="span" variant="body2" color="textPrimary">Items: &nbsp; </Typography>
            <Typography component="span" variant="body2" color="primary.dark" fontWeight={"bold"}> {itemcount} </Typography>
          </Button>
          <Button key="edit"
            variant="text" color="inherit"
            onClick={() => handleEdit(index)}
            sx={actionButtonSx}
            startIcon={<EditIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography component="span" variant="body2" color="textPrimary">Edit</Typography>
          </Button>
          <Button key="view"
            variant="text" color="inherit"
            onClick={() => handleViewUsage(index)}
            sx={actionButtonSx}
            startIcon={<VisibilityIcon sx={{ fontSize: iconFontSize }} />}>
            <Typography component="span" variant="body2" color="textPrimary">View items</Typography>
          </Button>
        </Grid>
      </CardContent>
    </Card>
  );
});

function HeaderContent() {
  const {
    toggleSelectAll,
  } = useViewTags() as unknown as IViewTagsContext;
  const allTagsChecked = useAppStore((state) => state.allTagsChecked);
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
          checked={allTagsChecked}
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

export function ViewTags(): ReactNode {
  const {
    tags,
    isPending,
    error,
    viewItemsClick,
    editTagClick,
    check,
  } = useViewTags() as unknown as IViewTagsContext;
  const {
    summary,
  } = useViewTagsSummary() as unknown as IViewTagsSummaryContext;
  const data = tags.map((t: ITag) => {
    const s = summary.filter((s: ITag) => s.id == t.id);
    const count = s.length > 0 ? s[0].count : 0;
    return { ...t, count }
  });

  console.info({ data: data.slice(0, 2), summary: summary.slice(0, 2) });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const tagsChecked = useAppStore((state) => state.tagsChecked);
  const allTagsChecked = useAppStore((state) => state.allTagsChecked);

  const context = useMemo(
    () => ({
      selected: tagsChecked,
      allSelected: allTagsChecked,
      handleSelected: check,
      handleViewUsage: viewItemsClick,
      handleEdit: editTagClick
    }),
    [tagsChecked, check, editTagClick, viewItemsClick]
  );

  if (isPending) {
    return <LinearProgress />
  }
  if (!isPending && error) {
    return <Alert severity="error">{error.message || "An error occurred. Please try again"}</Alert>
  }
  if (tags.length == 0) {
    return (
      <Typography variant="h6"> No items found </Typography>
    )
  }
  if (tags.length > 0) {
    if (isMobile) {
      return (
        <Virtuoso
          // data={tags}
          data={data}
          context={context}
          computeItemKey={(_, row) => row.id}
          // @ts-ignore
          itemContent={
            (i: number, row: ITag, ctx: IVirtuosoTableContext) => <RowContentMobile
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
      <TableVirtuoso
        // data={tags}
        data={data}
        context={context}
        computeItemKey={(_, row) => row.id}
        // @ts-ignore
        components={VirtuosoTableComponents}
        fixedHeaderContent={() => <HeaderContent />}
        itemContent={
          (i: number, row: ITag, ctx: IVirtuosoTableContext) => <RowContentDesktop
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
