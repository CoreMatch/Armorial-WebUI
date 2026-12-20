import { useState } from 'react';
import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getAccountSession, getAuthToken, getUserEmail } from '../utils/cookie';
import { BackendUrl } from '../utils/config';
import { request } from '../utils/api';

interface Approval {
  code: string;
  state: string;
  redirect_uri: string;
}

export default function DesktopAuthorization() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [session] = useState(getAccountSession);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [externalUnsupported, setExternalUnsupported] = useState(false);
  const match = /^#samuel\.([1-9]\d{0,4})\.([\w-]{43})\.([\w-]{43})$/.exec(hash);
  if (!match || Number(match[1]) > 65535) {
    return <Alert severity="error">{t('desktop.invalid')}</Alert>;
  }
  if (!getAuthToken()) return <Navigate replace to={'/login' + hash} />;

  const [, port, state, challenge] = match;
  const callback = 'http://127.0.0.1:' + port + '/oauth/callback';
  const finish = (params: Record<string, string>) => {
    window.location.replace(callback + '?' + new URLSearchParams({ state, ...params }));
  };

  const approve = async () => {
    if (pending || session !== getAccountSession()) {
      setFailed(true);
      return;
    }
    setPending(true);
    const response = await request<Approval>(BackendUrl + '/oauth/authorize/decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: 'samuel-desktop',
        scope: 'desktop.exchange',
        redirect_uri: callback,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state,
      }),
    });
    setExternalUnsupported(response.code === 'external_reauthentication_required');
    const data = response.data;
    if (response.success && data?.code && data.state === state &&
        data.redirect_uri === callback && session === getAccountSession()) {
      finish({ code: data.code });
      return;
    }
    setPending(false);
    setFailed(true);
  };

  return (
    <Paper sx={{ maxWidth: 480, mx: 'auto', my: 6, p: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h5" component="h1">{t('desktop.title')}</Typography>
        <Typography>{t('desktop.scope', { email: getUserEmail() })}</Typography>
        <Typography color="text.secondary">{t('desktop.notice')}</Typography>
        {failed && <Alert severity="error">{t(externalUnsupported ? 'desktop.externalUnsupported' : 'desktop.invalid')}</Alert>}
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          {externalUnsupported && <Button onClick={() => navigate('/login' + hash)}>{t('desktop.signInAgain')}</Button>}
          <Button disabled={pending} onClick={() => finish({ error: 'access_denied' })}>{t('desktop.cancel')}</Button>
          <Button variant="contained" disabled={pending || externalUnsupported} onClick={approve}>{t('desktop.allow')}</Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
