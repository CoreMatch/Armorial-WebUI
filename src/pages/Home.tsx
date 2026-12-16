import { Box, Button, Stack, Typography } from "@mui/material";
import { Trans } from 'react-i18next';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { useMeta } from '../hooks/useMeta';

export default function Home() {
  useMeta('home');
  const { t } = useTranslation();

  return (
    <Box sx={{ px: { xs: 1, md: 2 }, pt: { xs: 4, md: 8 } }}>
      <Box
        sx={{
          maxWidth: 920,
          mx: 'auto',
          minHeight: { xs: 'auto', md: 'calc(100vh - 220px)' },
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            py: { xs: 4, md: 6 },
          }}
        >
          <Typography
            variant="overline"
            color="secondary.main"
            sx={{ letterSpacing: '0.12em', display: 'block', mb: 2 }}
          >
            {t('home.badge')}
          </Typography>

          <Typography id="home-header" variant="h1" sx={{ maxWidth: 680, mb: 2.5 }}>
            <Trans
              i18nKey="home.title"
              components={{
                1: <Box component="span" sx={{ color: 'primary.main' }} />,
              }}
            />
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 700, fontSize: 20, fontWeight: 400, lineHeight: '32px', mb: 3.5 }}
          >
            <Trans
              i18nKey="home.description"
              components={{
                2: (
                  <Box
                    component="a"
                    href="//mc.samuelchest.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      color: 'secondary.main',
                      textDecoration: 'none',
                    }}
                  />
                ),
              }}
            />
          </Typography>

          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="contained" color="primary" component={RouterLink} to="/register" size="large">
              {t('navbar.register')}
            </Button>
            <Button variant="text" color="primary" component={RouterLink} to="/login" size="large">
              {t('navbar.login')}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
