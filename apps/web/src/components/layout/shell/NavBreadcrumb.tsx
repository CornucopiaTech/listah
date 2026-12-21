import {
  Fragment,
} from "react";
import type {
  ReactNode,
} from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';




// Internal
import {
  useBreadcrumb,
  type IBreadcrumbContext,
} from "./useBreadcrumb";



export function NavBreadcrumb({ sx }: { sx?: any }): ReactNode {
  const {
    title,
    tail,
    homeNav,
    titleNav,
  } = useBreadcrumb() as unknown as IBreadcrumbContext;

  return (<Fragment>
    <Breadcrumbs aria-label="breadcrumb" sx={sx}>
      <Link underline="hover" color="inherit" onClick={homeNav}>
        <Typography variant="h6" component="div" textAlign={"left"} sx={{}}> Home </Typography>
      </Link>
      <Link underline="hover" color="inherit" onClick={titleNav}>
        <Typography variant="h6" component="div" textAlign={"left"} sx={{}}> {title} </Typography>
      </Link>
      <Typography variant="h6" component="div" textAlign={"left"}> {tail} </Typography>
    </Breadcrumbs>
  </Fragment>)
}
