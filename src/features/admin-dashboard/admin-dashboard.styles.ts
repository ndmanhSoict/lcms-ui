import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const adminDashboardStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    p: { xs: 2.25, md: 3 },
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background:
        'linear-gradient(120deg, rgba(79,142,247,0.10), rgba(16,185,129,0.08), rgba(245,158,11,0.08))',
      opacity: 0.9,
    },
  } satisfies SxProps<Theme>,

  heroCopy: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: `${layout.radiusButton}px`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: 'primary.main',
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: 2,
    animation: 'adminHeroFloat 3.2s ease-in-out infinite',
    '& .MuiSvgIcon-root': {
      fontSize: 30,
    },
    '@keyframes adminHeroFloat': {
      '0%, 100%': { transform: 'translateY(0)' },
      '50%': { transform: 'translateY(-3px)' },
    },
  } satisfies SxProps<Theme>,

  subtitle: {
    mt: 0.75,
    maxWidth: 720,
    color: 'text.secondary',
    lineHeight: 1.6,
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

  metricCard: (color: string) =>
    ({
      p: 2.25,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.22),
      bgcolor: 'background.paper',
      minWidth: 0,
      overflow: 'hidden',
      position: 'relative',
      transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
      '&::after': {
        content: '""',
        position: 'absolute',
        right: -22,
        top: -22,
        width: 86,
        height: 86,
        borderRadius: '50%',
        bgcolor: alpha(color, 0.08),
      },
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: 3,
        borderColor: alpha(color, 0.36),
      },
    }) satisfies SxProps<Theme>,

  metricIcon: (color: string) =>
    ({
      width: 42,
      height: 42,
      borderRadius: `${layout.radiusButton}px`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flexShrink: 0,
      position: 'relative',
      zIndex: 1,
      '& .MuiSvgIcon-root': {
        fontSize: 22,
      },
    }) satisfies SxProps<Theme>,

  metricLabel: {
    color: 'text.secondary',
    fontWeight: 700,
  } satisfies SxProps<Theme>,

  metricValue: {
    mt: 2,
    mb: 0.25,
    lineHeight: 1.1,
    overflowWrap: 'anywhere',
    position: 'relative',
    zIndex: 1,
  } satisfies SxProps<Theme>,

  directoryPanel: {
    display: 'grid',
    gap: 2,
  } satisfies SxProps<Theme>,

  directoryHeader: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    alignItems: { xs: 'stretch', md: 'center' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  loadingBox: {
    display: 'grid',
    gap: 1.5,
    py: 5,
  } satisfies SxProps<Theme>,

  branchGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      lg: 'repeat(2, minmax(0, 1fr))',
      xxl: 'repeat(3, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  branchCard: (active: boolean) =>
    ({
      p: 2.25,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: active ? (theme) => alpha(theme.palette.success.main, 0.24) : 'divider',
      bgcolor: 'background.paper',
      minWidth: 0,
      transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: 3,
        borderColor: active ? 'success.light' : 'text.disabled',
      },
    }) satisfies SxProps<Theme>,

  branchAvatar: (active: boolean) =>
    ({
      width: 46,
      height: 46,
      borderRadius: `${layout.radiusButton}px`,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      fontSize: '1rem',
      fontWeight: 900,
      color: active ? 'success.main' : 'text.secondary',
      bgcolor: active
        ? (theme) => alpha(theme.palette.success.main, 0.1)
        : (theme) => alpha(theme.palette.text.primary, 0.06),
      border: '1px solid',
      borderColor: active ? 'success.light' : 'divider',
    }) satisfies SxProps<Theme>,

  branchName: {
    lineHeight: 1.25,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  } satisfies SxProps<Theme>,

  emailLine: {
    mt: 0.75,
    display: 'flex',
    alignItems: 'center',
    gap: 0.75,
    minWidth: 0,
    color: 'text.secondary',
    '& .MuiSvgIcon-root': {
      fontSize: 17,
      flexShrink: 0,
    },
    '& .MuiTypography-root': {
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  } satisfies SxProps<Theme>,

  statusChip: (active: boolean) =>
    ({
      flexShrink: 0,
      fontWeight: 800,
      '& .MuiChip-icon': {
        animation: active ? 'adminStatusPulse 1.8s ease-in-out infinite' : 'none',
      },
      '@keyframes adminStatusPulse': {
        '0%, 100%': { opacity: 1, transform: 'scale(1)' },
        '50%': { opacity: 0.72, transform: 'scale(0.92)' },
      },
    }) satisfies SxProps<Theme>,

  userCountGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 1,
  } satisfies SxProps<Theme>,

  userCountItem: (color: string) =>
    ({
      minHeight: 92,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: alpha(color, 0.06),
      p: 1.25,
      display: 'grid',
      alignContent: 'center',
      justifyItems: 'center',
      textAlign: 'center',
      color: 'text.primary',
      '& .MuiSvgIcon-root': {
        mb: 0.5,
        fontSize: 22,
        color,
      },
      '& .MuiTypography-caption': {
        color: 'text.secondary',
        fontWeight: 700,
      },
    }) satisfies SxProps<Theme>,

  emptyState: {
    py: 8,
    px: 2,
    textAlign: 'center',
    borderRadius: `${layout.radiusCard}px`,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,
} as const
