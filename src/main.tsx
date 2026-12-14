import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, ThemeProvider } from '@mui/material';
import './index.css';
import './i18n';
import App from './App.tsx';
import { initializeAccount } from './utils/cookie';
import { appTheme } from './theme.ts';
import { initBackendUrl, hasInitialBackendConfig, BackendUrl, SkinlibUrl } from './utils/config.ts';

declare global {
  interface Window {
    __BACKEND_URL__?: string;
  }
}

const root = createRoot(document.getElementById('root')!);

function render() {
  // 暴露后端地址供页面内嵌逻辑读取。
  window.__BACKEND_URL__ = BackendUrl;

  root.render(
    <StrictMode>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <App key={JSON.stringify([BackendUrl, SkinlibUrl])} />
      </ThemeProvider>
    </StrictMode>,
  );
}

async function bootstrap() {
  initializeAccount();
  if (hasInitialBackendConfig) render();
  const previousBackend = BackendUrl;
  const previousSkinlib = SkinlibUrl;
  await initBackendUrl();
  if (!hasInitialBackendConfig || previousBackend !== BackendUrl || previousSkinlib !== SkinlibUrl) render();
}

void bootstrap();
