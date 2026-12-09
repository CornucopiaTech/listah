// import type {
//   ReactNode
// } from 'react';
// import {
//   Fragment,
// } from 'react';
// import {
//   Link as RouterLink
// } from '@tanstack/react-router';
// import { useTheme, useMediaQuery } from '@mui/material';
// import Toolbar from '@mui/material/Toolbar';
// import List from '@mui/material/List';
// import Divider from '@mui/material/Divider';
// import IconButton from '@mui/material/IconButton';
// import MenuIcon from '@mui/icons-material/Menu';
// import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
// import ListItem from '@mui/material/ListItem';
// import ListItemButton from '@mui/material/ListItemButton';
// import ListItemIcon from '@mui/material/ListItemIcon';
// import ListItemText from '@mui/material/ListItemText';
// import MuiLink from '@mui/material/Link';
// import Box from '@mui/material/Box';
// import Stack from '@mui/material/Stack';
// import LoginIcon from '@mui/icons-material/Login';
// import CategoryIcon from '@mui/icons-material/Category';
// import TagIcon from '@mui/icons-material/Tag';
// import { useLocation } from '@tanstack/react-router';
// import {
//   Show, SignInButton, UserButton,
// } from '@clerk/react';



// import type { AppTheme } from '@/system/theme';
// import {
//   useAppStore,
// } from '@/hooks/store/boundStore';
// import {
//   AppDrawerWidth,
// } from '@/components/layout';
// import {
//   AppTooltip,
//   AppItemSearchBar,
//   AppBar,
//   Drawer,
//   DrawerHeader,
//   AppBreadcrumb,
// } from "@/components";
// import {
//   BreadcrumbProvider,
// } from "@/hooks/context";
// import type {
//   IRouteStrings,
// } from '@/app-types';
// import {
//   DefaultUrlSearch,
// } from '@/helpers/encoders';


// export function AppNavDrawer(): ReactNode {
//   const theme: AppTheme = useTheme();
//   const storeDrawerOpen = useAppStore((state) => state.drawerOpen);
//   const storeSetDrawerOpen = useAppStore((state) => state.setDrawer);
//   const handleDrawerOpen = () => storeSetDrawerOpen(true);
//   const handleDrawerClose = () => storeSetDrawerOpen(false);
//   const altIconStyle = { color: theme.palette.primary.contrastText }
//   const appbarWidth = storeDrawerOpen ? `calc(100% - ${AppDrawerWidth}px)` : `calc(100% - calc(${theme.spacing(7)} + 1px))`;
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));
//   const queryParams = new URLSearchParams(DefaultUrlSearch).toString();

//   const iconList = [
//     {
//       icon: <TagIcon sx={altIconStyle} />,
//       name: "Tags",
//       url: `/tags?${queryParams}`,
//     },
//     {
//       icon: <CategoryIcon sx={altIconStyle} />,
//       name: "Filters",
//       url: `/filters?${queryParams}`,
//     },
//   ];

//   const pathname = useLocation({
//     select: (location) => location.pathname,
//   });
//   function checkActive(val: string) {
//     return pathname.includes(val)
//   }

//   function iconStyling(url: string) {
//     const isActive = checkActive(url);
//     return {
//       display: 'block',
//       backgroundColor: isActive ? theme.palette.primary.light : theme.palette.primary.main,
//       color: theme.palette.primary.contrastText,
//     }
//   }

//   const route = (
//     pathname.includes("/tags") ? "/tags" :
//       pathname.includes("/items") ? "/items" :
//         pathname.includes("/filters") ? "/filters" :
//           ""
//   )


//   const drawerIconStyling = [
//     { minWidth: 0, justifyContent: 'center', },
//     storeDrawerOpen ? { mr: 3, } : { mr: 'auto', },
//   ];
//   const drawerTextStyling = [storeDrawerOpen ? { display: 1, } : { opacity: 0, },];
//   const drawerButtonStyling = [
//     { minHeight: 48, px: 2.5, },
//     storeDrawerOpen ? { justifyContent: 'initial', }
//       : { justifyContent: 'center', },
//   ];

//   return (
//     <Fragment>
//       <AppBar
//         position="fixed" open={storeDrawerOpen} elevation={1}
//         sx={{
//           backgroundColor: theme.palette.background.default, width: appbarWidth,
//           // height: AppBarHeight,
//         }}>
//         <Toolbar variant="dense" sx={{ minWidth: "100%", justifyContent: 'space-between' }}>
//           <Box>
//             <BreadcrumbProvider route={route as IRouteStrings}>
//               <AppBreadcrumb sx={{ display: isMobile ? "none" : "block" }} />
//             </BreadcrumbProvider>
//           </Box>
//           <Box sx={{ flexGrow: 1 }}></Box>
//           <Stack direction="row" spacing={2}>
//             <AppItemSearchBar />
//             <Show when="signed-out" key="signout">
//               {/* @ts-expect-error valid style prop is not recognised */}
//               <SignInButton style={{ border: 'none' }}>
//                 <LoginIcon sx={altIconStyle} />
//               </SignInButton>
//             </Show>
//             <Show when="signed-in" key="signin">
//               <UserButton />
//             </Show>
//           </Stack>
//         </Toolbar>
//       </AppBar>
//       <Drawer variant="permanent" open={storeDrawerOpen} >
//         <DrawerHeader>
//           <IconButton >
//             {
//               storeDrawerOpen ?
//                 <ChevronLeftIcon style={altIconStyle} onClick={handleDrawerClose} /> :
//                 <MenuIcon style={altIconStyle} onClick={handleDrawerOpen} />
//             }
//           </IconButton>
//         </DrawerHeader>
//         <List key="nav">
//           {iconList.map((t) => (
//             <AppTooltip key={t.name + t.url} title={t.name} placement="right-start" arrow>
//               <MuiLink component={RouterLink} key={t.name + t.url} href={t.url} onClick={() => storeSetDrawerOpen(false)}>
//                 <ListItem key={t.name} disablePadding sx={iconStyling(t.url)}>
//                   <ListItemButton sx={drawerButtonStyling}>
//                     <ListItemIcon sx={drawerIconStyling}> {t.icon} </ListItemIcon>
//                     {/* @ts-ignore */}
//                     <ListItemText primary={t.name} sx={drawerTextStyling} />
//                   </ListItemButton>
//                 </ListItem>
//               </MuiLink>
//             </AppTooltip>

//           ))}
//         </List>

//         <Divider key="divider" sx={{ borderColor: theme.palette.primary.contrastText }} />
//         <List key="account">
//           <Show when="signed-out" key="signout">
//             <ListItem key="signin" disablePadding>
//               <ListItemButton sx={drawerButtonStyling}>
//                 <ListItemIcon sx={drawerIconStyling} >
//                   {/* @ts-expect-error valid style prop is not recognised */}
//                   <SignInButton style={{ border: 'none' }}>
//                     <LoginIcon sx={altIconStyle} />
//                   </SignInButton>
//                 </ListItemIcon>
//                 {/* @ts-ignore */}
//                 <ListItemText primary="Login" sx={drawerTextStyling} />
//               </ListItemButton>
//             </ListItem>
//           </Show>
//           <Show when="signed-in" key="signin">
//             <ListItem key="signed-in" disablePadding>
//               <ListItemButton sx={drawerButtonStyling}>
//                 <ListItemIcon sx={drawerIconStyling} > <UserButton /> </ListItemIcon>
//                 {/* @ts-ignore */}
//                 <ListItemText primary="Profile" sx={drawerTextStyling} />
//               </ListItemButton>
//             </ListItem>
//           </Show>
//         </List>
//       </Drawer>
//     </Fragment >
//   );
// }
