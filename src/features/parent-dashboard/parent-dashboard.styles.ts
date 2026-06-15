import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const float = keyframes`
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-9px) rotate(-2deg); }
`

const glowSweep = keyframes`
  0% { transform: translateX(-110%); }
  100% { transform: translateX(110%); }
`

const softPulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
`

export const parentDashboardStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
    gap: 3,
    overflow: 'hidden',
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background:
      'linear-gradient(135deg, #F97316 0%, #F59E0B 28%, #10B981 58%, #2563EB 100%)',
    boxShadow: '0 24px 64px rgba(249, 115, 22, 0.22)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(circle at 18% 18%, rgba(255,255,255,0.28), transparent 28%), radial-gradient(circle at 88% 10%, rgba(255,255,255,0.18), transparent 24%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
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
    maxWidth: 700,
    color: alpha('#FFFFFF', 0.9),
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
    '& .MuiChip-icon': {
      color: 'common.white',
    },
  } satisfies SxProps<Theme>,

  heroPanel: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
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
    animation: `${float} 6s ease-in-out infinite`,
    '& .MuiSvgIcon-root': {
      fontSize: 40,
    },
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
      '&:hover::after': {
        animation: `${glowSweep} 900ms ease`,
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
      flexShrink: 0,
      color,
      bgcolor: alpha(color, 0.12),
      '& .MuiSvgIcon-root': {
        fontSize: 23,
      },
    }) satisfies SxProps<Theme>,

  metricLabel: {
    color: 'text.secondary',
    fontWeight: 850,
  } satisfies SxProps<Theme>,

  metricValue: {
    mt: 1.25,
    lineHeight: 1.1,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  mainGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.35fr) minmax(340px, 0.85fr)' },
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

  childGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  childCard: (color: string, selected: boolean) =>
    ({
      minWidth: 0,
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: selected ? alpha(color, 0.48) : alpha(color, 0.18),
      bgcolor: selected ? alpha(color, 0.12) : alpha(color, 0.06),
      cursor: 'pointer',
      transition: 'transform 160ms ease, border-color 160ms ease, background 160ms ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        borderColor: alpha(color, 0.42),
      },
    }) satisfies SxProps<Theme>,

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
      borderColor: alpha(color, 0.2),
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
      fontWeight: 850,
      justifySelf: { xs: 'start', sm: 'end' },
    }) satisfies SxProps<Theme>,

  assignmentItem: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: alpha(color, 0.07),
      minWidth: 0,
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 16,
        right: 16,
        width: 9,
        height: 9,
        borderRadius: 999,
        bgcolor: color,
        animation: `${softPulse} 2.5s ease-in-out infinite`,
      },
    }) satisfies SxProps<Theme>,

  actionItem: (color: string) =>
    ({
      p: 1.75,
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

  miniGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 1.5,
  } satisfies SxProps<Theme>,

  scoreBadge: (color: string) =>
    ({
      width: 54,
      height: 54,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      flexShrink: 0,
    }) satisfies SxProps<Theme>,

  emptyState: {
    minHeight: 150,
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
