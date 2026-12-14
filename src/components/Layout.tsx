import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Navbar from "./Navbar";
import { Suspense, useEffect, useSyncExternalStore } from 'react';
import { ACCOUNT_CACHE_KEY, ACCOUNT_SESSION_EVENT } from '../utils/accountCache';
import { getAccountSession } from '../utils/cookie';
import { dataCache } from '../utils/dataCache';
import { Outlet } from "react-router-dom";

function subscribeToAccount(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === ACCOUNT_CACHE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(ACCOUNT_SESSION_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(ACCOUNT_SESSION_EVENT, callback);
  };
}

export default function Layout() {
  const session = useSyncExternalStore(subscribeToAccount, getAccountSession);
  useEffect(() => {
    if (session) void dataCache.refreshUser();
  }, [session]);

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative' }}>
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          background: `linear-gradient(180deg, ${alpha('#6750a4', 0.05)} 0px, transparent 240px)`,
        }}
      />
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Navbar />
        <Box
          component="main"
          sx={{
            width: 'min(1280px, calc(100% - 24px))',
            mx: 'auto',
            px: { xs: 1, md: 2 },
            pb: { xs: 5, md: 8 },
          }}
        >
          <Suspense fallback={null}>
            <Outlet key={session} />
          </Suspense>
        </Box>
      </Box>
    </Box>
  );
}
