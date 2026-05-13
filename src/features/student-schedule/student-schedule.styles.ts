import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
`

const sweep = keyframes`
  0% { transform: translateX(-110%); }
  100% { transform: translateX(110%); }
`

export const studentScheduleStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
    gap: 3,
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #0EA5E9 0%, #10B981 48%, #F59E0B 100%)',
    boxShadow: '0 24px 64px rgba(14, 165, 233, 0.2)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(circle at 18% 16%, rgba(255,255,255,0.28), transparent 26%), radial-gradient(circle at 92% 10%, rgba(255,255,255,0.18), transparent 28%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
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
    '& .MuiChip-icon': {
      color: 'common.white',
    },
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
        animation: `${sweep} 900ms ease`,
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

  detailGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 0.95fr) minmax(380px, 1.05fr)' },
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

  viewTabs: {
    minHeight: 42,
    '& .MuiTabs-indicator': {
      height: 3,
      borderRadius: 999,
    },
    '& .MuiTab-root': {
      minHeight: 42,
      fontWeight: 850,
      textTransform: 'none',
    },
  } satisfies SxProps<Theme>,

  dateStrip: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, minmax(48px, 1fr))',
    gap: 1,
    overflowX: 'auto',
    pb: 0.5,
  } satisfies SxProps<Theme>,

  dateButton: (active: boolean, hasSchedule: boolean) =>
    ({
      position: 'relative',
      minHeight: 72,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: active ? '#4F8EF7' : hasSchedule ? alpha('#10B981', 0.24) : 'divider',
      bgcolor: active ? alpha('#4F8EF7', 0.12) : hasSchedule ? alpha('#10B981', 0.08) : 'background.default',
      color: active ? '#2563EB' : 'text.primary',
      flexDirection: 'column',
      gap: 0.25,
      fontWeight: 900,
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: 8,
        width: 7,
        height: 7,
        borderRadius: 999,
        bgcolor: hasSchedule ? '#10B981' : 'transparent',
        animation: hasSchedule ? `${pulse} 2.6s ease-in-out infinite` : 'none',
      },
    }) satisfies SxProps<Theme>,

  calendarShell: {
    '& .MuiDateCalendar-root': {
      width: '100%',
      maxWidth: 430,
      mx: 'auto',
    },
    '& .MuiDayCalendar-weekContainer': {
      justifyContent: 'space-around',
    },
    '& .MuiDayCalendar-header': {
      justifyContent: 'space-around',
    },
  } satisfies SxProps<Theme>,

  dayCell: (hasSchedule: boolean) =>
    ({
      position: 'relative',
      '&::after': {
        content: '""',
        position: 'absolute',
        left: '50%',
        bottom: 4,
        width: 6,
        height: 6,
        borderRadius: 999,
        bgcolor: hasSchedule ? '#10B981' : 'transparent',
        transform: 'translateX(-50%)',
        boxShadow: hasSchedule ? `0 0 0 3px ${alpha('#10B981', 0.14)}` : 'none',
      },
    }) satisfies SxProps<Theme>,

  sessionList: {
    gap: 1.5,
  } satisfies SxProps<Theme>,

  sessionCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: '92px minmax(0, 1fr)' },
      gap: 1.5,
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.2),
      bgcolor: alpha(color, 0.07),
      minWidth: 0,
    }) satisfies SxProps<Theme>,

  timeBox: (color: string) =>
    ({
      minHeight: 70,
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
    }) satisfies SxProps<Theme>,

  emptyState: {
    minHeight: 220,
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
