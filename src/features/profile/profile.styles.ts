import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const floatIn = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
`

const shimmer = keyframes`
  0% { transform: translateX(-110%); }
  100% { transform: translateX(110%); }
`

export const profileStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    p: { xs: 2.25, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #4F8EF7 0%, #7C3AED 52%, #10B981 100%)',
    boxShadow: (theme) => `0 22px 60px ${alpha(theme.palette.primary.main, 0.22)}`,
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 58%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: '44%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)',
      animation: `${shimmer} 4.8s ease-in-out infinite`,
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: { xs: 'flex-start', md: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 2.5,
  } satisfies SxProps<Theme>,

  avatarWrap: {
    width: { xs: 76, md: 92 },
    height: { xs: 76, md: 92 },
    borderRadius: 3,
    display: 'grid',
    placeItems: 'center',
    bgcolor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.34)',
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
    animation: `${floatIn} 5s ease-in-out infinite`,
    flex: '0 0 auto',
  } satisfies SxProps<Theme>,

  avatar: {
    width: { xs: 58, md: 70 },
    height: { xs: 58, md: 70 },
    fontSize: { xs: 24, md: 28 },
    fontWeight: 950,
    bgcolor: 'rgba(255,255,255,0.25)',
    color: 'common.white',
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 0.5,
    fontWeight: 950,
    lineHeight: 1.12,
    fontSize: { xs: '1.65rem', md: '2.25rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 0.75,
    color: 'rgba(255,255,255,0.86)',
    lineHeight: 1.6,
    maxWidth: 760,
  } satisfies SxProps<Theme>,

  heroChip: {
    height: 34,
    borderRadius: 2,
    bgcolor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.34)',
    color: 'common.white',
    fontWeight: 900,
    '& .MuiChip-icon': { color: 'common.white' },
  } satisfies SxProps<Theme>,

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.45fr) minmax(320px, 0.55fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  panel: {
    p: { xs: 2, md: 2.5 },
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
  } satisfies SxProps<Theme>,

  panelTitle: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 1.5,
    mb: 2,
  } satisfies SxProps<Theme>,

  titleWithIcon: (color = '#4F8EF7') =>
    ({
      display: 'flex',
      alignItems: 'center',
      gap: 1.2,
      minWidth: 0,
      '& .MuiSvgIcon-root': {
        color,
      },
    }) satisfies SxProps<Theme>,

  iconBox: (color: string) =>
    ({
      width: 42,
      height: 42,
      borderRadius: 2,
      display: 'grid',
      placeItems: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flex: '0 0 auto',
      '& .MuiSvgIcon-root': { fontSize: 22 },
    }) satisfies SxProps<Theme>,

  formGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  fullRow: {
    gridColumn: { xs: 'auto', md: '1 / -1' },
  } satisfies SxProps<Theme>,

  infoList: {
    display: 'grid',
    gap: 1.25,
  } satisfies SxProps<Theme>,

  infoItem: (color: string) =>
    ({
      p: 1.5,
      borderRadius: 2,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: alpha(color, 0.055),
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      minWidth: 0,
    }) satisfies SxProps<Theme>,

  saveBar: {
    mt: 2,
    p: 1.5,
    borderRadius: 2,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme) => alpha(theme.palette.background.default, 0.72),
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: { xs: 'stretch', sm: 'center' },
    flexDirection: { xs: 'column', sm: 'row' },
    gap: 1.25,
  } satisfies SxProps<Theme>,
} as const
