import type {
  ReactNode
} from 'react';
import {
  Fragment,
} from 'react';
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




import {
  useNavToolbar
} from "../shell/NavProvider";
import type {
  INavContext,
} from "../shell/nav-types";

export function MobileMinusNavToolbar(): ReactNode {
  const {
    routeName,
    bottomNavItems,
    desktopDrawerWidth,
    tabletRailWidth,
  } = useNavToolbar() as unknown as INavContext;

  return (
    <Fragment>
      {/* Top App Bar (Mobile & Tablet) */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { xs: 'flex', lg: 'none' },
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
          pl: { md: `${tabletRailWidth}px` },
        }} >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight={700}>
            Listah
          </Typography>
        </Toolbar>
      </AppBar>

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
        }} >
        <BottomNavigation
          value={routeName}
          // onChange={(_, newValue: NavRoute) => onRouteChange(newValue)}
          showLabels >
          {bottomNavItems.map((item) => (
            <BottomNavigationAction
              key={item.name}
              label={item.name}
              value={item.name}
              icon={item.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Fragment>
  );
}

export function TabletPlusNavToolbar(): ReactNode {
  const {
    routeName,
    bottomNavItems,
    desktopDrawerWidth,
    tabletRailWidth,
  } = useNavToolbar() as unknown as INavContext;

  return (
    <Fragment>
      {/* Tablet Mini-Rail (md) & Desktop Persistent Sidebar (lg+) */}
      <Drawer
        variant="permanent"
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
          {bottomNavItems.map((item) => (
            <ListItemButton
              key={item.name}
              selected={item.isActive}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                justifyContent: { md: 'center', lg: 'flex-start' },
                px: { md: 1.5, lg: 2 },
              }} >
              <ListItemIcon
                sx={{
                  minWidth: { md: 0, lg: 36 },
                  color: item.isActive ? 'primary.main' : 'text.secondary',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.name}
                sx={{ display: { md: 'none', lg: 'block' } }}
                primaryTypographyProps={{ fontWeight: item.isActive ? 600 : 400 }}
              />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </Fragment>
  );
}
