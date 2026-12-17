import React, { useState, useMemo, Suspense } from 'react';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box } from "@mui/material";
import { alpha, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ApiIcon from '@mui/icons-material/Api';
import MenuIcon from '@mui/icons-material/Menu';
import { useMeta } from '../hooks/useMeta';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import Profile from './Profile';
import AccountSecurity from './AccountSecurity';
import { sdkDashboardItems } from '../generated/sdk-dashboard';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import SdkContributions from '../components/SdkContributions';

const drawerWidth = 240;

interface MenuItem {
  id: string;
  label: string;
  content: string;
  jsxContent?: React.ReactNode;
  icon?: React.ReactNode;
}

export default function PermanentDrawerLeft() {
  useMeta('dash');
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPath = searchParams.get('tab');
  const requestedTab = sdkDashboardItems.find((item) => item.path === requestedPath);
  const [activeItem, setActiveItem] = useState('Profile');
  const selectedItem = requestedTab?.key ?? activeItem;
  const theme = useTheme();
  // >=900px keeps the permanent rail; below that the nav collapses into a temporary drawer.
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  function selectItem(id: string) {
    setActiveItem(id);
    if (searchParams.has('tab')) {
      setSearchParams((params) => {
        const next = new URLSearchParams(params);
        next.delete('tab');
        return next;
      }, { replace: true });
    }
  }

  const baseItems: MenuItem[] = useMemo(() => [
    { id: 'Profile', label: t('dashboard.sidebar.profile'), content: '', jsxContent: <Profile />, icon: <PersonIcon /> },
    { id: 'Security', label: t('dashboard.sidebar.security'), content: '', jsxContent: <AccountSecurity />, icon: <SecurityIcon /> },
  ], [t]);

  // 构建期注入的 SDK Dashboard 项：追加为左侧菜单项，内容区直接渲染其 element。
  const serviceItems: MenuItem[] = useMemo(
    () =>
      sdkDashboardItems.map((item) => ({
        id: item.key,
        label: item.label,
        content: '',
        jsxContent: item.element,
        icon: <ApiIcon />,
      })),
    []
  );

  const allItems: MenuItem[] = useMemo(() => [...baseItems, ...serviceItems], [baseItems, serviceItems]);
  const selected = allItems.find((item) => item.id === selectedItem) ?? null;

  const drawerContent = (
    <>
      <Toolbar sx={{ minHeight: 20 }} />
      <List sx={{ py: 1, pr: 1.5 }}>
        {allItems.map((item, index) => (
          <React.Fragment key={item.id}>
            {serviceItems.length > 0 && index === baseItems.length && (
              <Divider
                sx={(theme) => ({
                  my: 1.25,
                  mr: 1.5,
                  borderColor: alpha(theme.palette.text.primary, 0.08),
                })}
              />
            )}
            <ListItem disablePadding sx={{ my: 0.25, borderRadius: '999px' }}>
              <ListItemButton
                selected={selectedItem === item.id}
                onClick={() => {
                  selectItem(item.id);
                  if (!isDesktop) setMobileOpen(false);
                }}
                sx={(theme) => ({
                  minHeight: 48,
                  px: 1.75,
                  borderRadius: '999px',
                  '&.Mui-selected': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    color: 'primary.main',
                    '& .MuiListItemText-primary': {
                      fontWeight: 600,
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                    },
                  },
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                })}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      variant: 'body2',
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          </React.Fragment>
        ))}
      </List>
      <Box sx={{ pr: 1.5 }}>
        <SdkContributions surface="dashboard.navigation" />
      </Box>
    </>
  );

  return (
    <Box sx={{ display: 'flex', gap: { xs: 0, md: 2 }, minHeight: 'calc(100vh - 64px)' }}>
      <Drawer
        variant={isDesktop ? 'permanent' : 'temporary'}
        open={isDesktop || mobileOpen}
        onClose={() => setMobileOpen(false)}
        anchor="left"
        sx={
          isDesktop
            ? {
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                  width: drawerWidth,
                  boxSizing: 'border-box',
                  position: 'relative',
                  height: '100%',
                  border: 'none',
                  borderRadius: 0,
                  backgroundColor: 'transparent',
                  boxShadow: 'none',
                  overflow: 'visible',
                },
              }
            : {
                '& .MuiDrawer-paper': {
                  width: drawerWidth,
                  boxSizing: 'border-box',
                  borderRadius: 0,
                  backgroundColor: 'background.paper',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
                  pl: 1.5,
                  py: 1,
                },
              }
        }
      >
        {drawerContent}
      </Drawer>
      <Box
        component="section"
        sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 3 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
          {!isDesktop && (
            <IconButton
              aria-label={t('dashboard.menu')}
              onClick={() => setMobileOpen(true)}
              sx={{ width: 44, height: 44, borderRadius: '999px', color: 'text.secondary' }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography component="h1" variant="h5">{selected?.label}</Typography>
        </Box>

        <Suspense fallback={null}>
          {selected && (
            <Box key={selected.id}>
              {selected.jsxContent ?? (
                <Typography sx={{ whiteSpace: 'pre-line' }}>{selected.content}</Typography>
              )}
            </Box>
          )}
        </Suspense>
      </Box>
    </Box>
  );
}
