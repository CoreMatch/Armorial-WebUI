import { Alert, IconButton, Menu, MenuItem, Snackbar, Tooltip } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n, { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n';
import { getAccountLocale, saveAccountLocale } from '../api/user';

export default function LanguageSwitcher({ account }: { account: string | null }) {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const selection = useRef(0);

  useEffect(() => {
    if (!account) return;
    const controller = new AbortController();
    const revision = selection.current;
    void getAccountLocale(controller.signal).then(result => {
      const locale = result.data?.locale;
      if (!controller.signal.aborted && revision === selection.current && result.success && locale
        && SUPPORTED_LANGUAGES.includes(locale)) void i18n.changeLanguage(locale);
    });
    return () => controller.abort();
  }, [account]);

  const current = (i18n.resolvedLanguage || i18n.language || 'zh-CN') as SupportedLanguage;

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const handleSelect = async (lng: SupportedLanguage) => {
    selection.current += 1;
    void i18n.changeLanguage(lng);
    handleClose();
    if (!account) return;
    setSaveFailed(false);
    setSaving(true);
    try {
      setSaveFailed(!(await saveAccountLocale(lng)).success);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Tooltip title={t('navbar.language')}>
        <span>
          <IconButton aria-label={t('navbar.language')} color="inherit" onClick={handleOpen} disabled={saving} sx={{ ml: 1 }}>
            <LanguageIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {SUPPORTED_LANGUAGES.map((lng) => (
          <MenuItem
            key={lng}
            selected={lng === current}
            onClick={() => handleSelect(lng)}
          >
            {LANGUAGE_LABELS[lng]}
          </MenuItem>
        ))}
      </Menu>
      <Snackbar open={saveFailed} autoHideDuration={6000} onClose={() => setSaveFailed(false)}>
        <Alert severity="error" onClose={() => setSaveFailed(false)}>{t('navbar.languageSaveFailed')}</Alert>
      </Snackbar>
    </>
  );
}
