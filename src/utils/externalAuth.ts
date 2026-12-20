import type { ExternalEntrypoint } from '../api/externalAuth';

const prefix = 'armorial.external-auth.';
const flowIdPattern = /^[\w-]{22}$/;
const proofPattern = /^[\w-]{43}$/;

export interface PendingExternalAuth {
  id: string;
  proof: string;
  receipt?: string;
  providerLabel: string;
  entrypoint: ExternalEntrypoint;
  remember: boolean;
  expiresAt: number;
  returnHash: string;
}

export function saveExternalFlow(flow: PendingExternalAuth) {
  sessionStorage.setItem(prefix + flow.id, JSON.stringify(flow));
}

export function loadExternalFlow(id: string): PendingExternalAuth | undefined {
  if (!flowIdPattern.test(id)) return;
  try {
    const raw = sessionStorage.getItem(prefix + id);
    if (!raw) return;
    const flow = JSON.parse(raw) as PendingExternalAuth;
    if (flow.id === id && proofPattern.test(flow.proof) && flow.expiresAt > Date.now()) return flow;
    deleteExternalFlow(id);
  } catch {
    return;
  }
}

export function deleteExternalFlow(id: string) {
  sessionStorage.removeItem(prefix + id);
}

export function externalReturnPath(id: string, link = false) {
  return '/external-auth/return?' + new URLSearchParams({ flow: id, ...(link && { mode: 'link' }) });
}

// The provider sends its receipt in the fragment. Remove it before any
// request is issued, preserving a non-secret flow reference for reloads.
export function readExternalReturn() {
  const query = new URLSearchParams(window.location.search);
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const id = fragment.get('flow_id') ?? query.get('flow') ?? '';
  const link = query.get('mode') === 'link';
  const flow = loadExternalFlow(id);
  const receipt = fragment.get('receipt');
  if (window.location.hash) history.replaceState(history.state, '', externalReturnPath(id, link));
  if (!flow) return { link };
  if (receipt && proofPattern.test(receipt) && !flow.receipt) {
    flow.receipt = receipt;
    saveExternalFlow(flow);
  }
  return { flow, link };
}

const localizedErrors: Record<string, string> = {
  external_provider_unavailable: 'unavailable',
  external_flow_invalid: 'invalid',
  external_flow_expired: 'expired',
  external_assertion_conflict: 'retry',
  external_identity_conflict: 'conflict',
  external_reauthentication_required: 'reauthenticate',
  external_provider_forbidden: 'unavailable',
  email_already_registered: 'emailTaken',
  username_already_taken: 'usernameTaken',
  captcha_invalid: 'captcha',
  oauth_rate_limited: 'rateLimited',
};

export function externalErrorKey(code?: string) {
  return 'externalAuth.errors.' + (localizedErrors[code ?? ''] ?? 'network');
}
