import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.76; }
  50% { transform: scale(1.1); opacity: 1; }
`

const sweep = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`

export const notificationStyles = {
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
    background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 46%, #F59E0B 100%)',
    boxShadow: '0 24px 64px rgba(37, 99, 235, 0.2)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(circle at 16% 18%, rgba(255,255,255,0.27), transparent 26%), radial-gradient(circle at 90% 12%, rgba(255,255,255,0.18), transparent 28%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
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
    color: alpha('#FFFFFF', 0.92),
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

  heroIcon: {
    width: 78,
    height: 78,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: alpha('#FFFFFF', 0.2),
    border: '1px solid rgba(255,255,255,0.34)',
    animation: `${float} 6s ease-in-out infinite`,
    '& .MuiSvgIcon-root': {
      fontSize: 42,
    },
  } satisfies SxProps<Theme>,

  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      xl: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  summaryCard: (color: string) =>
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
        transform: 'translateX(-120%)',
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

  summaryIcon: (color: string) =>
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
    alignItems: { xs: 'flex-start', md: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 1.5,
    mb: 2,
  } satisfies SxProps<Theme>,

  titleWithIcon: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  tabs: {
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

  notificationList: {
    gap: 1.35,
  } satisfies SxProps<Theme>,

  notificationCard: (isRead: boolean, color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      display: 'grid',
      gridTemplateColumns: { xs: '44px minmax(0, 1fr)', sm: '48px minmax(0, 1fr) auto' },
      gap: 1.5,
      alignItems: 'center',
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: isRead ? 'divider' : alpha(color, 0.28),
      bgcolor: isRead ? 'background.default' : alpha(color, 0.08),
      minWidth: 0,
      transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: `0 14px 34px ${alpha(color, 0.12)}`,
        borderColor: alpha(color, 0.38),
      },
    }) satisfies SxProps<Theme>,

  notificationIcon: (color: string) =>
    ({
      width: 44,
      height: 44,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.13),
      '& .MuiSvgIcon-root': {
        fontSize: 23,
      },
    }) satisfies SxProps<Theme>,

  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    bgcolor: '#2563EB',
    boxShadow: `0 0 0 5px ${alpha('#2563EB', 0.13)}`,
    animation: `${pulse} 2.8s ease-in-out infinite`,
    justifySelf: { xs: 'end', sm: 'center' },
  } satisfies SxProps<Theme>,

  emptyState: {
    minHeight: 260,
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
