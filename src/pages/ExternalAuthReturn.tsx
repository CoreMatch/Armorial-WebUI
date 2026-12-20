import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { externalAuth, externalSiteIdentity, type ExternalAuthOutcome, type ExternalLoginResult } from '../api/externalAuth';
import { completeLogin } from '../utils/auth';
import { getAccountSession } from '../utils/cookie';
import { deleteExternalFlow, externalErrorKey, readExternalReturn } from '../utils/externalAuth';
import { loginDestination } from '../utils/vicar';
import Login from './Login';
import Register from './Register';

type FactorOutcome = Extract<ExternalLoginResult, { outcome: 'factor_required' }>;
type RegisterOutcome = Extract<ExternalAuthOutcome, { outcome: 'registration_required' }>;

export default function ExternalAuthReturn() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [{ flow, link }] = useState(readExternalReturn);
  const [error, setError] = useState<string>();
  const [factor, setFactor] = useState<FactorOutcome>();
  const [registration, setRegistration] = useState<RegisterOutcome>();
  const [confirmation, setConfirmation] = useState<{ id: string; account: string; session: string | null }>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const started = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (started.current) return;
    async function load() {
      if (!flow?.receipt) {
        setError('externalAuth.errors.invalid');
        return;
      }
      const session = getAccountSession();
      if (link) {
        const result = await externalAuth.prepareLink(flow.id, flow.proof);
        if (result.success && result.data && session === getAccountSession()) {
          setConfirmation({ id: result.data.confirmation_id, account: result.data.account, session });
        } else {
          setError(externalErrorKey(result.code));
        }
        return;
      }
      const result = await externalAuth.resume(flow.id, flow.proof, flow.receipt);
      if (!result.success || !result.data) {
        if (result.code === 'external_assertion_conflict' && getAccountSession() && getAccountSession() !== session) {
          navigate(loginDestination(flow.returnHash), { replace: true });
          return;
        }
        setError(externalErrorKey(result.code));
        return;
      }
      const data = result.data;
      switch (data.outcome) {
        case 'signed_in': {
          const identity = await externalSiteIdentity(data.access_token);
          if (session !== getAccountSession()) throw new Error('session_changed');
          completeLogin(data.access_token, data.refresh_token, identity.uid, identity.email, flow.remember);
          deleteExternalFlow(flow.id);
          navigate(loginDestination(flow.returnHash), { replace: true });
          break;
        }
        case 'factor_required':
          setFactor(data);
          break;
        case 'registration_required':
          setRegistration(data);
          break;
        case 'canceled':
          deleteExternalFlow(flow.id);
          setError('externalAuth.canceled');
      }
    }
    started.current = load().catch(() => setError(externalErrorKey())).finally(() => setLoading(false));
  }, [flow, link, navigate]);

  async function signIn(access: string, refresh: string) {
    if (!flow) return;
    const session = getAccountSession();
    const identity = await externalSiteIdentity(access);
    if (session !== getAccountSession()) throw new Error('session_changed');
    completeLogin(access, refresh, identity.uid, identity.email, flow.remember);
    deleteExternalFlow(flow.id);
    navigate(loginDestination(flow.returnHash), { replace: true });
  }

  function openLocalLogin() {
    if (flow) navigate('/login', { state: { externalLinkFlow: flow.id } });
  }

  async function abandon() {
    if (flow) {
      setBusy(true);
      try {
        await externalAuth.cancel(flow.id, flow.proof);
      } catch {
        // Regardless of service availability, drop the browser's proof.
      }
      deleteExternalFlow(flow.id);
    }
    navigate('/' + (flow?.entrypoint ?? 'login'), { replace: true });
  }

  async function confirm() {
    if (!flow || !confirmation || busy) return;
    if (confirmation.session !== getAccountSession()) {
      setError('externalAuth.errors.reauthenticate');
      return;
    }
    setBusy(true);
    try {
      const result = await externalAuth.link(flow.id, flow.proof, confirmation.id);
      if (!result.success) {
        setError(externalErrorKey(result.code));
        return;
      }
      deleteExternalFlow(flow.id);
      navigate(loginDestination(flow.returnHash), { replace: true });
    } catch {
      setError(externalErrorKey());
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Typography role="status">{t('common.loading')}</Typography>;
  return (
    <Box sx={{ maxWidth: 520 }}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{t(error)}</Alert>}
        {factor && flow && <Login externalFactor={{ data: factor, remember: flow.remember, onSuccess: signIn }} />}
        {registration && flow && !factor && (
          <>
            <Alert severity="info">{t('externalAuth.finishRegistration', { provider: flow.providerLabel })}</Alert>
            <Register externalSubmit={async (fields) => {
              const res = await externalAuth.register(flow.id, flow.proof, fields);
              if (res.success && res.data) {
                if (res.data.outcome === 'factor_required') setFactor(res.data);
                else await signIn(res.data.access_token, res.data.refresh_token);
              }
              return res;
            }} />
            {registration.can_link_existing_account && (
              <Button onClick={openLocalLogin}>{t('externalAuth.linkExisting')}</Button>
            )}
          </>
        )}
        {confirmation && flow && (
          <>
            <Typography variant="h5" component="h1">{t('externalAuth.confirmTitle')}</Typography>
            <Typography>{t('externalAuth.confirmAccount', { provider: flow.providerLabel, account: confirmation.account })}</Typography>
            <Button variant="contained" disabled={busy} onClick={() => void confirm()}>{t('externalAuth.link')}</Button>
          </>
        )}
        {link && error && flow && <Button onClick={openLocalLogin}>{t('externalAuth.linkExisting')}</Button>}
        <Button disabled={busy} onClick={() => void abandon()}>
          {t(flow ? 'externalAuth.cancel' : 'externalAuth.backToLogin')}
        </Button>
      </Stack>
    </Box>
  );
}
