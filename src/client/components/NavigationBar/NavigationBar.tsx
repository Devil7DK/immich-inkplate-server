import './NavigationBar.scss';

import { Home as HomeIcon, Menu as MenuIcon } from '@mui/icons-material';
import {
  AppBar,
  Avatar,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { DevicesDropdown } from '../Devices';
import { ProfileDropdown } from './ProfileDropdown/ProfileDropdown';

const menuItems = [{ text: 'Home', icon: <HomeIcon />, path: '/' }];

const appIcon = <Avatar src='/icon.png' sx={{ mr: 1 }} />;

const appTitle = (
  <Typography variant='h6' noWrap component='div'>
    Immich Inkplate Server
  </Typography>
);

export const NavigationBar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuItemClick = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const drawer = (
    <>
      {isMobile && (
        <Toolbar>
          {appIcon}
          {appTitle}
        </Toolbar>
      )}
      {isMobile && (
        <Toolbar>
          <DevicesDropdown />
        </Toolbar>
      )}
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleMenuItemClick(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </>
  );

  return (
    <div className='navigation-main-container'>
      <AppBar position='relative' className='app-bar'>
        <Toolbar>
          <div className='title-container'>
            {isMobile ? (
              <IconButton
                color='inherit'
                aria-label='open drawer'
                edge='start'
                onClick={handleDrawerToggle}
              >
                <MenuIcon />
              </IconButton>
            ) : (
              appIcon
            )}

            {appTitle}
          </div>

          <div className='flex-fill'></div>

          {!isMobile && <DevicesDropdown />}

          <ProfileDropdown />
        </Toolbar>
      </AppBar>

      <div className='navigation-drawer-container'>
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={!isMobile || mobileOpen}
          onClose={isMobile ? handleDrawerToggle : undefined}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            '& .MuiDrawer-paper': {
              position: isMobile ? 'fixed' : 'relative',
              minWidth: '10em',
            },
          }}
        >
          {drawer}
        </Drawer>

        <div className='navigation-content-container'>
          <Outlet />
        </div>
      </div>
    </div>
  );
};
