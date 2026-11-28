import { Component, Suspense, type ReactNode } from 'react';
import { Alert, Box, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { sdkContributionsForSurface } from '../generated/sdk-contributions';

interface ContributionErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

class ContributionErrorBoundary extends Component<
  ContributionErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface SdkContributionsProps {
  surface: string;
  dividerLabel?: string;
}

export default function SdkContributions({ surface, dividerLabel }: SdkContributionsProps) {
  const { t } = useTranslation();
  const contributions = sdkContributionsForSurface(surface);

  if (contributions.length === 0) {
    return null;
  }

  return (
    <Box>
      <Stack spacing={1.5}>
        {contributions.map((contribution) => (
          <ContributionErrorBoundary
            key={contribution.key}
            fallback={<Alert severity="warning">{t('common.unavailable')}</Alert>}
          >
            <Suspense
              fallback={
                <Box sx={{ display: 'grid', placeItems: 'center', py: 1 }}>
                  <CircularProgress color="secondary" size={22} />
                </Box>
              }
            >
              {contribution.element}
            </Suspense>
          </ContributionErrorBoundary>
        ))}
      </Stack>
      {dividerLabel && (
        <Divider sx={{ my: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {dividerLabel}
          </Typography>
        </Divider>
      )}
    </Box>
  );
}
