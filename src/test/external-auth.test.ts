import { afterEach, describe, expect, it } from 'vitest';
import { externalReturnPath, readExternalReturn, saveExternalFlow } from '../utils/externalAuth';

const flow = {
  id: 'a'.repeat(22), proof: 'p'.repeat(43), providerLabel: 'Fixture',
  entrypoint: 'login' as const, remember: false, returnHash: '', expiresAt: Date.now() + 60_000,
};
const receipt = 'r'.repeat(43);

describe('external authentication browser return', () => {
  afterEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('removes the receipt and restores the original tab state on reload', () => {
    saveExternalFlow(flow);
    window.history.replaceState(null, '', '/external-auth/return#flow_id=' + flow.id + '&receipt=' + receipt);
    expect(readExternalReturn().flow).toEqual({ ...flow, receipt });
    expect(location.pathname + location.search).toBe(externalReturnPath(flow.id));
    expect(location.hash).toBe('');
    expect(readExternalReturn().flow).toEqual({ ...flow, receipt });
  });

  it('does not accept a receipt without a proof from the initiating tab', () => {
    window.history.replaceState(null, '', '/external-auth/return#flow_id=' + flow.id + '&receipt=' + receipt);
    expect(readExternalReturn().flow).toBeUndefined();
    expect(location.hash).toBe('');
  });
});
