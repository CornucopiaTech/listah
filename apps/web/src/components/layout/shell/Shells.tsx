


import {
  Fragment,
} from 'react';
import {
  Link as RouterLink
} from '@tanstack/react-router';
import type {
  ReactNode,
} from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import List from '@mui/material/List';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import MuiLink from '@mui/material/Link';

// Internal
import {
  useNav
} from "./useNav";
import type {
  INavContext,
} from "./nav-types";
import type {
  IRouteStrings,
} from '@/app-types';
import {
  BreadcrumbProvider,
} from "./useBreadcrumb";
import {
  NavBreadcrumb,
} from "./NavBreadcrumb";

export function GlobalPageShell({ children }: { children: ReactNode }) {
  return (
    <Fragment>
      <CssBaseline />
      {children}
    </Fragment>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  const {
    routeName,
    navItems,
    desktopDrawerWidth,
    tabletRailWidth,
  } = useNav() as unknown as INavContext;

  const breadCrumb = <BreadcrumbProvider route={routeName as IRouteStrings}>
    <NavBreadcrumb />
  </BreadcrumbProvider>

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* Top App Bar (Constant)  */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { xs: 'flex', lg: 'block' },
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
          pl: {
            xs: 0,
            md: `${tabletRailWidth}px`,
            lg: `${desktopDrawerWidth}px`
          },
        }} >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          {breadCrumb}
        </Toolbar>
      </AppBar>



      {/* Tablet Mini-Rail (md) & Desktop Persistent Sidebar (lg+) */}
      <Drawer
        variant="permanent"
        // @ts-ignore
        sx={{
          display: { xs: 'none', md: 'block' },
          width: { md: tabletRailWidth, lg: desktopDrawerWidth },
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: { md: tabletRailWidth, lg: desktopDrawerWidth },
            boxSizing: 'border-box',
            borderRight: 1,
            borderColor: 'divider',
            overflowX: 'hidden',
          },
        }} >
        <Toolbar sx={{ px: { md: 2, lg: 3 } }}>
          <Typography
            variant="h6"
            fontWeight={700}
            color="primary"
            sx={{ display: { md: 'none', lg: 'block' } }} >
            Listah
          </Typography>
          <Typography
            variant="h6"
            fontWeight={700}
            color="primary"
            sx={{ display: { md: 'block', lg: 'none' }, mx: 'auto' }} >
            L
          </Typography>
        </Toolbar>

        <List sx={{ px: 1.5, pt: 1 }}>
          {navItems.map((item) => (
            <MuiLink component={RouterLink} key={item.name} href={item.url}>
              <ListItemButton
                key={item.name}
                selected={item.isActive}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  justifyContent: { md: 'center', lg: 'flex-start' },
                  px: { md: 1.5, lg: 2 },
                }} >
                <ListItemIcon sx={{ minWidth: { md: 0, lg: 36 }, }} >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="body1" sx={{ fontWeight: item.isActive ? "600" : undefined }}> {item.name} </Typography>
                  }
                  sx={{ display: { md: 'none', lg: 'block' } }}
                />
              </ListItemButton>
            </MuiLink>
          ))}
        </List>
      </Drawer>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3, lg: 4 },
          pt: { xs: 9, sm: 10, lg: 4 },
          pb: { xs: 11, md: 4 },
          maxWidth: '100%',
        }} >
        {children}
      </Box>

      {/* Mobile Bottom Navigation (xs - sm) */}
      <Paper
        elevation={3}
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          borderTop: 1,
          borderColor: 'divider',
          // marginTop: "3rem",
        }} >
        <BottomNavigation value={routeName} showLabels >
          {navItems.map((item) => (
            // <MuiLink component={RouterLink} key={item.name} href={item.url}>
            //   <Typography variant="body1" sx={{ fontWeight: item.isActive ? "600" : undefined }}> {item.name} </Typography>
            // </MuiLink>
            <BottomNavigationAction
              key={item.name}
              label={
                // <Typography variant="body1" sx={{ fontWeight: item.isActive ? "600" : undefined }}> {item.name} </Typography>
                <MuiLink component={RouterLink} key={item.name} href={item.url}>
                  <Typography variant="body1" sx={{ fontWeight: item.isActive ? "600" : undefined }}> {item.name} </Typography>
                </MuiLink>
              }
              value={item.name}
              icon={item.icon}
            />

          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
