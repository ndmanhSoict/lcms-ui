import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const floatBadge = keyframes`
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-8px) rotate(1.5deg); }
`

const shine = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
`

export const parentFinanceStyles = {
  page: { gap: 3 } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
    gap: 3,
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 48%, #4F8EF7 100%)',
    boxShadow: '0 24px 64px rgba(245, 158, 11, 0.22)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(circle at 18% 16%, rgba(255,255,255,0.26), transparent 26%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
      pointerEvents: 'none',
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  updatedBox: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    width: 'fit-content',
    px: 1.25,
    py: 0.75,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: alpha('#FFFFFF', 0.16),
    border: '1px solid rgba(255,255,255,0.28)',
    color: alpha('#FFFFFF', 0.9),
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 1,
    maxWidth: 760,
    lineHeight: 1.12,
    fontSize: { xs: '1.75rem', md: '2.35rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 1.25,
    maxWidth: 720,
    color: alpha('#FFFFFF', 0.88),
    lineHeight: 1.72,
  } satisfies SxProps<Theme>,

  heroPills: {
    mt: 2.25,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
  } satisfies SxProps<Theme>,

  heroPill: {
    height: 34,
    maxWidth: '100%',
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: alpha('#FFFFFF', 0.16),
    border: '1px solid rgba(255,255,255,0.3)',
    color: 'common.white',
    fontWeight: 850,
    '& .MuiChip-icon': { color: 'common.white' },
  } satisfies SxProps<Theme>,

  heroPanel: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
    p: 2.25,
    borderRadius: `${layout.radiusButton}px`,
    bgcolor: alpha('#FFFFFF', 0.17),
    border: '1px solid rgba(255,255,255,0.32)',
    backdropFilter: 'blur(16px)',
  } satisfies SxProps<Theme>,

  heroBadge: {
    width: 76,
    height: 76,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: alpha('#FFFFFF', 0.2),
    border: '1px solid rgba(255,255,255,0.34)',
    animation: `${floatBadge} 6s ease-in-out infinite`,
    '& .MuiSvgIcon-root': { fontSize: 40 },
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  metricCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      minWidth: 0,
      p: 2.5,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      bgcolor: 'background.paper',
      transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 'auto -35% 0 -35%',
        height: 3,
        background: `linear-gradient(90deg, transparent, ${alpha(color, 0.58)}, transparent)`,
        transform: 'translateX(-110%)',
      },
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 18px 42px ${alpha(color, 0.15)}`,
        borderColor: alpha(color, 0.34),
      },
      '&:hover::after': { animation: `${shine} 900ms ease` },
    }) satisfies SxProps<Theme>,

  metricIcon: (color: string) =>
    ({
      width: 44,
      height: 44,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      color,
      bgcolor: alpha(color, 0.12),
      '& .MuiSvgIcon-root': { fontSize: 23 },
    }) satisfies SxProps<Theme>,

  toolbar: {
    p: 2,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.38fr) minmax(330px, 0.62fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  panel: {
    minWidth: 0,
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  panelTitle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
    mb: 2,
  } satisfies SxProps<Theme>,

  titleWithIcon: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  invoiceList: {
    gap: 1.5,
  } satisfies SxProps<Theme>,

  invoiceCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) auto' },
      gap: 2,
      p: 2,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      bgcolor: alpha(color, 0.07),
      minWidth: 0,
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 18,
        right: 18,
        width: 9,
        height: 9,
        borderRadius: 999,
        bgcolor: color,
        animation: `${pulse} 2.6s ease-in-out infinite`,
      },
    }) satisfies SxProps<Theme>,

  invoiceMetaGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
    gap: 1,
    mt: 1.5,
  } satisfies SxProps<Theme>,

  metaItem: {
    minWidth: 0,
    p: 1.25,
    borderRadius: `${layout.radiusButton}px`,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,

  statusChip: (color: string) =>
    ({
      height: 28,
      borderRadius: `${layout.radiusChip}px`,
      bgcolor: alpha(color, 0.12),
      color,
      fontWeight: 850,
      width: 'fit-content',
    }) satisfies SxProps<Theme>,

  sideCard: (color: string) =>
    ({
      p: 2,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: alpha(color, 0.07),
      minWidth: 0,
    }) satisfies SxProps<Theme>,

  progressTrack: {
    height: 10,
    borderRadius: 999,
    bgcolor: 'background.default',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  progressFill: (width: number, color: string) =>
    ({
      width: width > 0 ? `${Math.min(100, Math.max(4, width))}%` : 0,
      height: '100%',
      borderRadius: 999,
      bgcolor: color,
      transition: 'width 280ms ease',
    }) satisfies SxProps<Theme>,

  qrBox: {
    p: 2,
    borderRadius: `${layout.radiusButton}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.default',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } satisfies SxProps<Theme>,

  emptyState: {
    minHeight: 240,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    px: 2,
    borderRadius: `${layout.radiusButton}px`,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.default',
  } satisfies SxProps<Theme>,
} as const

