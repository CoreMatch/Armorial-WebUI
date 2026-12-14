import { useEffect, useMemo, Suspense, useState } from 'react';
import { Box, Typography, Card, CardContent, Avatar, Skeleton, Alert, Chip, Stack } from '@mui/material';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Warning from '@mui/icons-material/Warning';
import { useTranslation } from 'react-i18next';
import { dataCache } from '../utils/dataCache';
import { getAccountSession, getVerified } from '../utils/cookie';
import { sdkProfileCards } from '../generated/sdk-profile-cards';

export default function Profile() {
  const { t } = useTranslation();
  const [userInfo, setUserInfo] = useState(dataCache.getUser);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!getAccountSession()) return;
    let active = true;
    void dataCache.refreshUser().then((user) => {
      if (!active) return;
      if (user) setUserInfo(user);
      else setError(!dataCache.getUser());
    });
    return () => { active = false; };
  }, []);

  const orderedSdkProfileCards = useMemo(
    () =>
      [...sdkProfileCards].sort((a, b) => {
        const aHasPriority = typeof a.priority === 'number';
        const bHasPriority = typeof b.priority === 'number';
        if (aHasPriority && bHasPriority && a.priority !== b.priority) {
          return (b.priority as number) - (a.priority as number);
        }
        if (aHasPriority !== bHasPriority) {
          return aHasPriority ? -1 : 1;
        }
        return a.loadOrder - b.loadOrder;
      }),
    []
  );

  if (error) return <Alert severity="error">{t('common.serverError')}</Alert>;
  if (!userInfo) {
    return getAccountSession() ? <Skeleton animation={false} variant="rounded" height={120} sx={{ maxWidth: 600 }} /> : null;
  }
  const verified = getVerified() ?? userInfo.verified;

  const userInitial = userInfo.username ? userInfo.username.charAt(0).toUpperCase() : 'U';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {!verified && (
        <Alert severity="warning">
          {t('profile.notVerifiedWarning')}
        </Alert>
      )}

      <Card sx={{ maxWidth: 600 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {userInfo.avatar ? <Avatar src={userInfo.avatar} alt={userInfo.username} sx={{ width: 80, height: 80 }} /> : <Avatar sx={{ width: 80, height: 80, bgcolor: 'secondary.main', fontSize: '2rem' }}>{userInitial}</Avatar>}
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" gutterBottom>{userInfo.username}</Typography>
            <Typography variant="body1" color="text.secondary">{userInfo.email}</Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
              <Chip icon={verified ? <CheckCircle /> : <Warning />} label={verified ? t('profile.emailVerified') : t('profile.emailNotVerified')} color={verified ? 'success' : 'warning'} size="small" variant="outlined" />
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Suspense fallback={null}>
        {orderedSdkProfileCards.map((item) => (
          <Card key={item.key}>
            <CardContent>
              <Typography variant="h6" gutterBottom>{item.title}</Typography>
              {item.element}
            </CardContent>
          </Card>
        ))}
      </Suspense>
    </Box>
  );
}