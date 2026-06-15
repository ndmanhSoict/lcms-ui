import type { SxProps, Theme } from '@mui/material'
import { gradients } from '@/theme/palette'
import { layout } from '@/theme/spacing'

export const loginStyles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 0.95fr) minmax(420px, 0.75fr)' },
    bgcolor: 'background.default',
  } satisfies SxProps<Theme>,

  brandPanel: {
    display: { xs: 'none', lg: 'flex' },
    position: 'relative',
    overflow: 'hidden',
    color: 'common.white',
    background: gradients.primary,
    px: 8,
    py: 7,
    alignItems: 'flex-end',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(120deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 42%), linear-gradient(155deg, rgba(255,255,255,0) 56%, rgba(255,255,255,0.12) 56%, rgba(255,255,255,0.03) 100%)',
    },
  } satisfies SxProps<Theme>,

  brandContent: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 620,
  } satisfies SxProps<Theme>,

  desktopLogo: {
    display: 'flex',
    alignItems: 'center',
    mb: 3,
  } satisfies SxProps<Theme>,

  formPanel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    p: { xs: 2, sm: 4 },
  } satisfies SxProps<Theme>,

  formCard: {
    width: '100%',
    maxWidth: 440,
    p: { xs: 3, sm: 4 },
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,

  mobileLogo: {
    display: { xs: 'flex', lg: 'none' },
    alignItems: 'center',
    mb: 2,
  } satisfies SxProps<Theme>,

  form: {
    mt: 3,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  } satisfies SxProps<Theme>,

  submitButton: {
    mt: 0.5,
    height: 44,
    borderRadius: `${layout.radiusButton}px`,
    fontWeight: 700,
    textTransform: 'none',
  } satisfies SxProps<Theme>,
} as const
