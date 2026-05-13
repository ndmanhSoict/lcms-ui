import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const floatBadge = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
`

const shimmer = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`

const breathe = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.05); opacity: 1; }
`

export const teacherDashboardStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
    gap: 3,
    overflow: 'hidden',
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background:
      'linear-gradient(135deg, #0EA5E9 0%, #10B981 45%, #F59E0B 100%)',
    boxShadow: '0 22px 58px rgba(16, 185, 129, 0.22)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 52%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
      pointerEvents: 'none',
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 1,
    maxWidth: 720,
    lineHeight: 1.14,
    fontSize: { xs: '1.75rem', md: '2.25rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 1.25,
    maxWidth: 680,
    color: alpha('#FFFFFF', 0.86),
    lineHeight: 1.7,
  } satisfies SxProps<Theme>,

  heroPills: {
    mt: 2.25,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
  } satisfies SxProps<Theme>,

  heroPill: {
    height: 34,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: alpha('#FFFFFF', 0.16),
    border: '1px solid rgba(255,255,255,0.28)',
    color: 'common.white',
    fontWeight: 800,
    '& .MuiChip-icon': {
      color: 'common.white',
    },
  } satisfies SxProps<Theme>,

  heroPanel: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
    p: 2,
    borderRadius: `${layout.radiusButton}px`,
    bgcolor: alpha('#FFFFFF', 0.16),
    border: '1px solid rgba(255,255,255,0.3)',
    backdropFilter: 'blur(14px)',
    alignSelf: 'stretch',
  } satisfies SxProps<Theme>,

  heroBadge: {
    width: 72,
    height: 72,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: alpha('#FFFFFF', 0.2),
    border: '1px solid rgba(255,255,255,0.34)',
    animation: `${floatBadge} 6s ease-in-out infinite`,
    '& .MuiSvgIcon-root': {
      fontSize: 38,
    },
  } satisfies SxProps<Theme>,

  updatedBox: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    px: 1.25,
    py: 0.75,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: alpha('#FFFFFF', 0.14),
    border: '1px solid rgba(255,255,255,0.24)',
    color: alpha('#FFFFFF', 0.86),
    width: 'fit-content',
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      xl: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  metricCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2.5,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      bgcolor: 'background.paper',
      minWidth: 0,
      transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 'auto -35% 0 -35%',
        height: 3,
        background: `linear-gradient(90deg, transparent, ${alpha(color, 0.58)}, transparent)`,
        transform: 'translateX(-100%)',
      },
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 18px 42px ${alpha(color, 0.16)}`,
        borderColor: alpha(color, 0.32),
      },
      '&:hover::after': {
        animation: `${shimmer} 900ms ease`,
      },
    }) satisfies SxProps<Theme>,

  metricIcon: (color: string) =>
    ({
      width: 44,
      height: 44,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flexShrink: 0,
      '& .MuiSvgIcon-root': {
        fontSize: 23,
      },
    }) satisfies SxProps<Theme>,

  metricLabel: {
    color: 'text.secondary',
    fontWeight: 800,
  } satisfies SxProps<Theme>,

  metricValue: {
    mt: 1.25,
    lineHeight: 1.1,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  mainGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.4fr) minmax(340px, 0.8fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  panel: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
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

  sessionList: {
    gap: 1.5,
  } satisfies SxProps<Theme>,

  sessionItem: (color: string) =>
    ({
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: '92px minmax(0, 1fr) auto' },
      alignItems: 'center',
      gap: 1.5,
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: alpha(color, 0.07),
    }) satisfies SxProps<Theme>,

  timeBox: (color: string) =>
    ({
      minHeight: 54,
      borderRadius: `${layout.radiusButton}px`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.13),
      fontWeight: 900,
    }) satisfies SxProps<Theme>,

  statusChip: (color: string) =>
    ({
      height: 28,
      borderRadius: `${layout.radiusChip}px`,
      bgcolor: alpha(color, 0.12),
      color,
      fontWeight: 800,
      justifySelf: { xs: 'start', sm: 'end' },
    }) satisfies SxProps<Theme>,

  activityGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  actionItem: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      bgcolor: alpha(color, 0.08),
      minWidth: 0,
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 18,
        right: 18,
        width: 10,
        height: 10,
        borderRadius: 999,
        bgcolor: color,
        animation: `${breathe} 2.4s ease-in-out infinite`,
      },
    }) satisfies SxProps<Theme>,

  progressTrack: {
    height: 10,
    borderRadius: 999,
    bgcolor: 'background.default',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  progressFill: (width: number, color: string) =>
    ({
      width: `${Math.min(100, Math.max(5, width))}%`,
      height: '100%',
      borderRadius: 999,
      bgcolor: color,
      transition: 'width 280ms ease',
    }) satisfies SxProps<Theme>,

  emptyState: {
    minHeight: 180,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    borderRadius: `${layout.radiusButton}px`,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.default',
    px: 2,
  } satisfies SxProps<Theme>,
} as const
