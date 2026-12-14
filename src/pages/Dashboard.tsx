import React, { useState, useMemo, Suspense } from 'react';
import Drawer from '@mui/material/Drawer';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box } from "@mui/material";
import { alpha } from '@mui/material/styles';
import ApiIcon from '@mui/icons-material/Api';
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

  return (
    <Box sx={{ display: 'flex', gap: 2, minHeight: 'calc(100vh - 64px)' }}>
      <Drawer
        sx={{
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
        }}
        variant="permanent"
        anchor="left"
      >
        <Toolbar sx={{ minHeight: 20 }} />
        <List sx={{ py: 1, pr: 1.5 }}>
          {allItems.map((item, index) => (
            <React.Fragment key={item.id}>
              {serviceItems.length > 0 && index === baseItems.length && (
                <Divider sx={{ my: 1.25, mr: 1.5, borderColor: alpha('#1d1b20', 0.08) }} />
              )}
              <ListItem disablePadding sx={{ my: 0.25, borderRadius: 999 }}>
                <ListItemButton
                  selected={selectedItem === item.id}
                  onClick={() => selectItem(item.id)}
                  sx={{
                    minHeight: 48,
                    px: 1.75,
                    borderRadius: 999,
                    '&.Mui-selected': {
                      bgcolor: alpha('#6750a4', 0.08),
                      color: 'primary.main',
                      '& .MuiListItemText-primary': {
                        fontWeight: 600,
                      },
                      '& .MuiListItemIcon-root': {
                        color: 'primary.main',
                      },
                      '&:hover': {
                        bgcolor: alpha('#6750a4', 0.12),
                      },
                    },
                    '&:hover': {
                      bgcolor: alpha('#6750a4', 0.05),
                    },
                  }}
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
      </Drawer>
      <Box
        component="main"
        sx={{ flexGrow: 1, minWidth: 0, p: 3 }}
      >
        <Typography variant="h5" sx={{ marginBottom: 2 }}>
          {selected?.label}
        </Typography>
        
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
