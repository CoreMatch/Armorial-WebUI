import { useState, useEffect } from 'react';
import { Avatar, Box, Button, IconButton, Menu, MenuItem, Stack, Typography } from "@mui/material";
import { alpha } from '@mui/material/styles';
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import LanguageSwitcher from './LanguageSwitcher';
import { request } from '../utils/api';
import { getAccountSession, getAuthToken, getUid, getUserEmail, clearAuthCookies } from '../utils/cookie';
import { BackendUrl } from '../utils/config';
import { sdkNavbarItems } from '../generated/sdk-navbar';

export default function Navbar() {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [account, setAccount] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      setAccount(getAuthToken() ? getUid() ?? getUserEmail() ?? 'signed-in' : null);
    };

    checkAuth();
    const interval = setInterval(checkAuth, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    const session = getAccountSession();
    try {
      await request(`${BackendUrl}/logout`, { method: 'GET' });
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      if (session === getAccountSession()) clearAuthCookies();
      setAccount(null);
      handleMenuClose();
      navigate('/');
    }
  };

  const userEmail = getUserEmail();
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        px: { xs: 1.5, sm: 2.5 },
        pt: { xs: 1.5, sm: 2 },
        pb: 1.5,
      }}
    >
      <Box
        sx={(theme) => ({
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 2, md: 2.5 },
          py: 1.25,
          minHeight: { xs: 56, sm: 64 },
          borderRadius: '999px',
          border: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
          backgroundColor: theme.palette.background.paper,
          boxShadow: `0 1px 3px ${alpha('#000000', 0.12)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          rowGap: { xs: '8px', sm: 0 },
        })}
      >
        <Box
          component={Link}
          to="/"
          aria-label="Armorial"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            color: 'inherit',
            minWidth: 0,
            minHeight: 44,
          }}
        >
          <Box
            component="img"
            src="/brand/armorial-symbol-primary-color.svg"
            alt=""
            sx={{ width: 40, height: 40, flexShrink: 0 }}
          />
          <Typography
            variant="h6"
            sx={{ lineHeight: 1.05, fontWeight: 800, display: { xs: 'none', sm: 'block' } }}
          >
            Armorial
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          <LanguageSwitcher account={account} />

          {account ? (
            <>
              <Button
                variant="text"
                color="primary"
                component={Link}
                to="/dash"
                startIcon={<DashboardOutlinedIcon />}
                sx={{ display: { xs: 'none', md: 'inline-flex' } }}
              >
                {t('navbar.dashboard')}
              </Button>
              <Button
                variant="text"
                color="primary"
                component={Link}
                to="/skinlib"
                startIcon={<CheckroomOutlinedIcon />}
                sx={{ display: { xs: 'none', md: 'inline-flex' } }}
              >
                {t('navbar.skinlib')}
              </Button>
              <IconButton onClick={handleMenuOpen} sx={{ ml: 0.5 }}>
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontWeight: 800,
                  }}
                >
                  {userInitial}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
              >
                <MenuItem component={Link} to="/dash" onClick={handleMenuClose}>
                  {t('navbar.dashboard')}
                </MenuItem>
                <MenuItem component={Link} to="/skinlib" onClick={handleMenuClose}>
                  {t('navbar.skinlib')}
                </MenuItem>
                <MenuItem component={Link} to="/dashdebug" onClick={handleMenuClose}>
                  {t('navbar.debug')}
                </MenuItem>
                {/* 构建期注入的 SDK 菜单项（占位为空）。 */}
                {sdkNavbarItems.map((item) => (
                  <MenuItem key={item.key} component={Link} to={item.path} onClick={handleMenuClose}>
                    {item.label}
                  </MenuItem>
                ))}
                <MenuItem onClick={handleLogout}>
                  {t('navbar.logout')}
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button
                variant="text"
                color="inherit"
                component={Link}
                to="/login"
                sx={{ minHeight: { xs: 36, sm: 44 }, paddingInline: { xs: '12px', sm: '20px' }, fontSize: { xs: 14, sm: 16 } }}
              >
                {t('navbar.login')}
              </Button>
              <Button
                variant="contained"
                color="primary"
                component={Link}
                to="/register"
                sx={{ minHeight: { xs: 36, sm: 44 }, paddingInline: { xs: '12px', sm: '20px' }, fontSize: { xs: 14, sm: 16 } }}
              >
                {t('navbar.register')}
              </Button>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
