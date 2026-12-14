import { readCache, writeCache } from './localCache';

export interface BackendConfig {
  baseUrl: string;
  skinlibUrl: string;
}

export interface MetadataResponse {
  status: string;
  backend: {
    name: string;
    url: string;
    version: string;
    php_version: string;
    server_time: string;
  };
  message: string;
}

const DEFAULT_CONFIG: BackendConfig = { baseUrl: '', skinlibUrl: '' };

const CONFIG_KEY = 'armorial-backend-config-v1';

function normalizeConfig(value: Partial<BackendConfig> | null): BackendConfig | null {
  if (typeof value?.baseUrl !== 'string' || typeof value.skinlibUrl !== 'string') return null;
  const baseUrl = value.baseUrl.replace(/[`'"]/g, '').trim().replace(/\/$/, '');
  const skinlibUrl = value.skinlibUrl.replace(/[`'"]/g, '').trim().replace(/\/$/, '');
  return baseUrl && skinlibUrl ? { baseUrl, skinlibUrl } : null;
}

const cachedConfig = normalizeConfig(readCache(CONFIG_KEY));
let runtimeConfig = import.meta.env.DEV ? { baseUrl: '', skinlibUrl: '/skinlib-api' } : cachedConfig ?? DEFAULT_CONFIG;

export const hasInitialBackendConfig = import.meta.env.DEV || cachedConfig !== null;

/**
 * 全局后端地址。
 * 应用启动时（main.tsx）通过 initBackendUrl() 一次性确定：
 * - 开发环境：空串（同源），由 Vite dev server 反向代理到 config/backend-dev.json 配置的后端
 * - 生产环境：/config.json 中的 baseUrl
 * 业务代码一律直接引用本变量，禁止自行判断环境。
 */
export let BackendUrl = runtimeConfig.baseUrl;
export let SkinlibUrl = runtimeConfig.skinlibUrl;

export function setSkinlibUrl(url: string): void {
  SkinlibUrl = url.replace(/[`'"]/g, '').replace(/\/$/, '');
}

export async function initBackendUrl(): Promise<void> {
  if (import.meta.env.DEV) return;
  const previous = runtimeConfig;
  const next = await loadConfig();
  BackendUrl = next.baseUrl;
  if (SkinlibUrl === previous.skinlibUrl) SkinlibUrl = next.skinlibUrl;
}

export async function loadConfig(): Promise<BackendConfig> {
  try {
    const configUrl = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/config.json`.replace(/^\/\//, '/');
    const response = await fetch(configUrl, { cache: 'no-cache' });
    if (response.ok) {
      const next = normalizeConfig(await response.json());
      if (next) {
        runtimeConfig = next;
        writeCache(CONFIG_KEY, next);
      }
    }
  } catch {
    // Keep the last working configuration when revalidation fails.
  }
  return runtimeConfig;
}

export function getRelayUrl(): string {
  return runtimeConfig.baseUrl;
}

const BACKEND_ADDRESS_KEY = 'armorial-backend-address-v1';

export function getCachedRealBackendUrl(): string {
  const relayUrl = getRelayUrl();
  const cached = readCache<{ relayUrl: string; url: string }>(BACKEND_ADDRESS_KEY);
  return cached?.relayUrl === relayUrl ? cached.url : relayUrl;
}

export async function getRealBackendUrl(): Promise<string> {
  const relayUrl = getRelayUrl();
  try {
    const response = await fetch(`${relayUrl}/status`, { cache: 'no-store' });
    if (response.ok) {
      const data: MetadataResponse = await response.json();
      if (typeof data.backend?.url === 'string' && data.backend.url) {
        const url = data.backend.url.replace(/\/$/, '');
        if (relayUrl === getRelayUrl()) writeCache(BACKEND_ADDRESS_KEY, { relayUrl, url });
        return url;
      }
    }
  } catch {
    // Keep the last working address while the service is unavailable.
  }
  return getCachedRealBackendUrl();
}

export function getApiUrl(endpoint: string): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return BackendUrl + cleanEndpoint;
}
