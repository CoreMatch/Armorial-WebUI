import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getAuthToken } from '../utils/cookie';
import { request } from '../utils/api';

const errors: Record<string, string> = {
  botbridge_binding_expired: 'expiredBinding',
  botbridge_whisper_expired: 'expiredWhisper',
  botbridge_player_offline: 'playerOffline',
  insufficient_auth_level: 'wrongAccount',
  botbridge_capacity_reached: 'busy',
};

export default function BotBridge() {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const binding = /^#([A-Za-z0-9_-]{32})$/.exec(hash);
  const whisper = /^#whisper\.([A-Za-z0-9_-]{32})$/.exec(hash);
  const ticket = binding?.[1] ?? whisper?.[1];
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState('');
  const [confirmation, setConfirmation] = useState<{ username: string; confirmation: string }>();
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket || busy) return;
    setBusy(true);
    setErrorKey('');
    try {
      if (binding) {
        const result = await request<{ username: string; confirmation: string }>('/botbridge/v1/bindings/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'error',
          body: JSON.stringify({ ticket }),
        });
        if (result.success && result.data) setConfirmation(result.data);
        else setErrorKey(errors[result.code ?? ''] ?? 'unavailable');
      } else {
        const result = await request<{ status: 'queued' }>('/botbridge/v1/chat/whispers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'error',
          body: JSON.stringify({ ticket, text }),
        });
        if (result.success) {
          setText('');
          setSent(true);
        } else setErrorKey(errors[result.code ?? ''] ?? 'unavailable');
      }
    } finally {
      setBusy(false);
    }
  }

  const instructions = [
    ['/bb 帮助', 'help'],
    ['/bb 绑定', 'bind'],
    ['/bb 解绑', 'unbind'],
    ['/bb 皮肤', 'skin'],
    ['/bb 喊话 <内容>', 'shout'],
    ['/bb 私聊 <玩家名>', 'whisper'],
    ['/bb qq <内容>', 'toGroup'],
  ];

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 680, mx: 'auto' }}>
      <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>{t('botBridge.title')}</Typography>
      {ticket && (
        <Paper component="section" variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack component="form" spacing={2} onSubmit={submit}>
            <Typography component="h2" variant="h6">{t(binding ? 'botBridge.bindingTitle' : 'botBridge.whisperTitle')}</Typography>
            {errorKey && <Alert severity="error">{t(`botBridge.${errorKey}`)}</Alert>}
            {confirmation ? (
              <>
                <Alert severity="info">{t('botBridge.confirmInGroup', { username: confirmation.username })}</Alert>
                <Typography component="code" sx={{ overflowWrap: 'anywhere' }}>/bb 确认 {confirmation.confirmation}</Typography>
              </>
            ) : sent ? (
              <Alert severity="success">{t('botBridge.queued')}</Alert>
            ) : !getAuthToken() ? (
              <Button component={Link} to={{ pathname: '/login', hash }} variant="contained" sx={{ alignSelf: 'start' }}>
                {t('botBridge.signIn')}
              </Button>
            ) : (
              <>
                {binding ? <Typography color="text.secondary">{t('botBridge.bindDescription')}</Typography> : (
                  <TextField value={text} onChange={event => setText(event.target.value)} required autoFocus fullWidth
                    label={t('botBridge.whisperInput')} helperText={t('botBridge.whisperPrivacy')} />
                )}
                <Button type="submit" variant="contained" disabled={busy || Boolean(whisper && (!text.trim() || [...text].length > 200))}
                  sx={{ alignSelf: 'start' }}>{t(binding ? 'botBridge.getCode' : 'botBridge.send')}</Button>
              </>
            )}
          </Stack>
        </Paper>
      )}
      <Paper component="section" variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="body2" color="text.secondary">{t('botBridge.relayAvailability')}</Typography>
        <Box component="dl" sx={{ m: 0, mt: 2 }}>
          {instructions.map(([command, key]) => (
            <Box key={key} sx={{ py: 1.25, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
              <Typography component="dt" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{command}</Typography>
              <Typography component="dd" variant="body2" color="text.secondary" sx={{ m: 0, mt: 0.25 }}>
                {t(`botBridge.${key}`)}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Stack>
  );
}
