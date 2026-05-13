import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { gradients } from '@/theme/palette'
import { layout } from '@/theme/spacing'

export const welcomeBannerStyles = {
  root: {
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
    borderRadius: `${layout.radiusCard}px`,
    background: gradients.primary,
    color: 'common.white',
    boxShadow: '0 16px 40px rgba(79, 142, 247, 0.22)',
    px: { xs: 2.5, md: 3.5 },
    py: { xs: 2.5, md: 3 },
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 58%), linear-gradient(135deg, rgba(255,255,255,0) 58%, rgba(255,255,255,0.14) 58%, rgba(255,255,255,0.05) 100%)',
      pointerEvents: 'none',
    },
  } satisfies SxProps<Theme>,

  content: {
    position: 'relative',
    zIndex: 1,
  } satisfies SxProps<Theme>,

  textGroup: {
    minWidth: 0,
  } satisfies SxProps<Theme>,

  date: {
    display: 'block',
    mb: 0.75,
    color: alpha('#FFFFFF', 0.78),
    fontWeight: 700,
    textTransform: 'capitalize',
  } satisfies SxProps<Theme>,

  title: {
    maxWidth: 720,
    lineHeight: 1.22,
    overflowWrap: 'anywhere',
    fontSize: { xs: '1.375rem', md: '1.625rem' },
  } satisfies SxProps<Theme>,

  description: {
    mt: 1,
    maxWidth: 620,
    color: alpha('#FFFFFF', 0.82),
    lineHeight: 1.6,
  } satisfies SxProps<Theme>,

  roleChip: (roleColor: string) =>
    ({
      height: 34,
      flexShrink: 0,
      borderRadius: `${layout.radiusChip}px`,
      border: '1px solid rgba(255,255,255,0.36)',
      bgcolor: alpha(roleColor, 0.22),
      color: 'common.white',
      fontWeight: 700,
      '& .MuiChip-label': {
        px: 1.75,
      },
    }) satisfies SxProps<Theme>,
} as const
