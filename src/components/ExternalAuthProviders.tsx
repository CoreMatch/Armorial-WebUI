import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Divider, Stack } from '@mui/material';
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import { useTranslation } from 'react-i18next';
import { externalAuth, type ExternalEntrypoint, type ExternalProvider } from '../api/externalAuth';
import { externalErrorKey, saveExternalFlow } from '../utils/externalAuth';

interface Props {
  entrypoint: ExternalEntrypoint;
  remember?: boolean;
  returnHash?: string;
}

export default function ExternalAuthProviders({ entrypoint, remember = true, returnHash = '' }: Props) {
  const { t, i18n } = useTranslation();
  const [providers, setProviders] = useState<ExternalProvider[]>([]);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    externalAuth.providers(controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setProviders((res.data?.providers ?? []).filter((provider) => provider.actions.includes(entrypoint)));
      }
    }).catch(() => {
      if (!controller.signal.aborted) setProviders([]);
    });
    return () => controller.abort();
  }, [entrypoint, revision]);

  const label = (provider: ExternalProvider) => provider.labels[i18n.resolvedLanguage ?? '']
    ?? provider.labels.en ?? Object.values(provider.labels)[0] ?? provider.id;

  async function start(provider: ExternalProvider) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const res = await externalAuth.start(provider.id, entrypoint);
      if (!res.success || !res.data) {
        setError(externalErrorKey(res.code));
        if (res.code === 'external_provider_unavailable') setRevision((value) => value + 1);
        return;
      }
      const data = res.data;
      const target = new URL(data.authorization_url);
      if (target.protocol !== 'https:' || target.username || target.password) throw new Error('invalid_provider_url');
      saveExternalFlow({
        id: data.flow_id, proof: data.browser_proof, providerLabel: label(provider),
        entrypoint, remember, expiresAt: Date.now() + data.expires_in * 1000, returnHash,
      });
      window.location.assign(target.href);
    } catch {
      setError(externalErrorKey());
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (!providers.length && !error) return null;
  return (
    <Stack spacing={1.5} sx={{ mb: 2 }}>
      {error && <Alert severity="error">{t(error)}</Alert>}
      {providers.map((provider) => (
        <Button key={provider.id} type="button" variant="outlined" startIcon={<AccountCircleOutlined />}
          disabled={busy} onClick={() => void start(provider)}>
          {t('externalAuth.continueWith', { provider: label(provider) })}
        </Button>
      ))}
      {providers.length > 0 && <Divider>{t('externalAuth.orUsePassword')}</Divider>}
    </Stack>
  );
}
