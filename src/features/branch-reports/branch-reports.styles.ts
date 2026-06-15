import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const float = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -8px, 0); }
`

const glow = keyframes`
  0%, 100% { opacity: .45; transform: scale(.95); }
  50% { opacity: .8; transform: scale(1.05); }
`

export const branchReportsStyles = {
  page: {
    gap: 2.5,
    pb: 4,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: `${layout.radiusCard + 6}px`,
    p: { xs: 2.25, md: 3 },
    color: 'common.white',
    background: 'linear-gradient(130deg, #1D4ED8 0%, #4F46E5 46%, #7C3AED 100%)',
    boxShadow: '0 24px 70px rgba(79,70,229,.24)',
    isolation: 'isolate',
  } satisfies SxProps<Theme>,

  heroGlow: {
    position: 'absolute',
    width: 310,
    height: 310,
    borderRadius: '50%',
    right: -100,
    top: -145,
    background: 'radial-gradient(circle, rgba(255,255,255,.34), rgba(255,255,255,0) 68%)',
    animation: `${glow} 5s ease-in-out infinite`,
    zIndex: -1,
  } satisfies SxProps<Theme>,

  heroOrb: {
    position: 'absolute',
    width: 94,
    height: 94,
    borderRadius: 5,
    right: { xs: 18, md: 54 },
    bottom: -34,
    border: '1px solid rgba(255,255,255,.22)',
    bgcolor: 'rgba(255,255,255,.09)',
    transform: 'rotate(18deg)',
    animation: `${float} 4.5s ease-in-out infinite`,
    zIndex: -1,
  } satisfies SxProps<Theme>,

  heroContent: {
    display: 'flex',
    flexDirection: { xs: 'column', lg: 'row' },
    justifyContent: 'space-between',
    alignItems: { xs: 'stretch', lg: 'center' },
    gap: 3,
  } satisfies SxProps<Theme>,

  heroTitleRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 1.5,
  } satisfies SxProps<Theme>,

  heroIcon: {
    width: 48,
    height: 48,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 3,
    bgcolor: 'rgba(255,255,255,.14)',
    border: '1px solid rgba(255,255,255,.22)',
    backdropFilter: 'blur(10px)',
    flexShrink: 0,
    '& svg': { fontSize: 27 },
  } satisfies SxProps<Theme>,

  heroSubtitle: {
    mt: 0.75,
    maxWidth: 740,
    color: 'rgba(255,255,255,.78)',
    lineHeight: 1.65,
  } satisfies SxProps<Theme>,

  healthCard: {
    width: { xs: '100%', lg: 292 },
    flexShrink: 0,
    p: 2,
    borderRadius: 3.5,
    bgcolor: 'rgba(15,23,42,.18)',
    border: '1px solid rgba(255,255,255,.18)',
    backdropFilter: 'blur(18px)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,.08)',
  } satisfies SxProps<Theme>,

  healthEyebrow: {
    color: 'rgba(255,255,255,.68)',
    fontWeight: 900,
    letterSpacing: '.1em',
  } satisfies SxProps<Theme>,

  healthScoreIcon: {
    width: 48,
    height: 48,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 3,
    color: '#C4B5FD',
    bgcolor: 'rgba(255,255,255,.1)',
    '& svg': { fontSize: 27 },
  } satisfies SxProps<Theme>,

  healthProgress: (color: string) =>
    ({
      height: 5,
      borderRadius: 99,
      bgcolor: 'rgba(255,255,255,.13)',
      '& .MuiLinearProgress-bar': {
        borderRadius: 99,
        bgcolor: color,
      },
    }) satisfies SxProps<Theme>,

  filterBar: {
    position: { lg: 'sticky' },
    top: { lg: 76 },
    zIndex: 5,
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    justifyContent: 'space-between',
    alignItems: { xs: 'stretch', md: 'center' },
    gap: 1.5,
    p: 1.5,
    borderRadius: 3.5,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.94),
    boxShadow: '0 12px 30px rgba(15,23,42,.07)',
    backdropFilter: 'blur(16px)',
  } satisfies SxProps<Theme>,

  filterIcon: {
    width: 38,
    height: 38,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 2.25,
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
    flexShrink: 0,
    '& svg': { fontSize: 21 },
  } satisfies SxProps<Theme>,

  filterControls: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 1,
    '& .MuiToggleButton-root': {
      color: 'text.secondary',
      px: 1.5,
      py: 0.8,
      textTransform: 'none',
      fontWeight: 800,
      '&.Mui-selected': {
        color: 'primary.main',
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
      },
    },
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
    },
  } satisfies SxProps<Theme>,

  refreshButton: {
    minHeight: 40,
    px: 1.75,
    borderRadius: 2,
    fontWeight: 900,
    boxShadow: 'none',
  } satisfies SxProps<Theme>,

  primaryMetricGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  primaryMetricCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2.25,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      minWidth: 0,
      minHeight: 174,
      transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
      '&:before': {
        content: '""',
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: '50%',
        right: -54,
        top: -58,
        bgcolor: alpha(color, 0.08),
      },
      '&:hover': {
        transform: 'translateY(-4px)',
        borderColor: alpha(color, 0.28),
        boxShadow: `0 18px 42px ${alpha(color, 0.12)}`,
      },
    }) satisfies SxProps<Theme>,

  metricChip: (color: string) =>
    ({
      height: 25,
      maxWidth: '65%',
      color,
      bgcolor: alpha(color, 0.09),
      fontWeight: 850,
      '& .MuiChip-label': {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
    }) satisfies SxProps<Theme>,

  metricProgress: (color: string) =>
    ({
      height: 6,
      borderRadius: 99,
      bgcolor: alpha(color, 0.1),
      '& .MuiLinearProgress-bar': {
        borderRadius: 99,
        bgcolor: color,
      },
    }) satisfies SxProps<Theme>,

  secondaryMetricGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 1.25,
    mt: 1.25,
  } satisfies SxProps<Theme>,

  secondaryMetricCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    p: 1.5,
    minWidth: 0,
    borderRadius: 3,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  secondaryMetricIcon: (color: string) =>
    ({
      width: 40,
      height: 40,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 2.25,
      color,
      bgcolor: alpha(color, 0.1),
      flexShrink: 0,
      '& svg': { fontSize: 21 },
    }) satisfies SxProps<Theme>,

  metricIcon: (color: string) =>
    ({
      width: 42,
      height: 42,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 2.5,
      color,
      bgcolor: alpha(color, 0.11),
      flexShrink: 0,
      '& svg': { fontSize: 22 },
    }) satisfies SxProps<Theme>,

  metricValue: {
    mt: 1.5,
    fontWeight: 900,
    lineHeight: 1.1,
    letterSpacing: '-.025em',
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  sectionHeader: {
    display: 'flex',
    flexDirection: { xs: 'column', sm: 'row' },
    alignItems: { xs: 'flex-start', sm: 'center' },
    justifyContent: 'space-between',
    gap: 1.5,
  } satisfies SxProps<Theme>,

  sectionEyebrow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    color: 'primary.main',
    fontWeight: 900,
    letterSpacing: '.08em',
    textTransform: 'uppercase',
    fontSize: 11,
  } satisfies SxProps<Theme>,

  panelGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.55fr) minmax(320px, .75fr)' },
    gap: 2,
  } satisfies SxProps<Theme>,

  equalGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  threeGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'repeat(3, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  panel: {
    p: { xs: 2, md: 2.5 },
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
    boxShadow: '0 10px 28px rgba(15,23,42,.035)',
  } satisfies SxProps<Theme>,

  panelTitle: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 1.25,
    mb: 2.5,
  } satisfies SxProps<Theme>,

  panelIcon: (color: string) =>
    ({
      width: 38,
      height: 38,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 2,
      color,
      bgcolor: alpha(color, 0.1),
      flexShrink: 0,
      '& svg': { fontSize: 20 },
    }) satisfies SxProps<Theme>,

  insightStrip: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
    gap: 1.25,
  } satisfies SxProps<Theme>,

  insightPanel: {
    p: { xs: 2, md: 2.5 },
    borderRadius: 4,
    border: '1px solid',
    borderColor: (theme) => alpha(theme.palette.primary.main, 0.13),
    background: (theme) =>
      `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.045)}, ${theme.palette.background.paper} 50%, ${alpha(theme.palette.secondary.main, 0.04)})`,
  } satisfies SxProps<Theme>,

  insightItem: (tone: 'success' | 'warning' | 'error') =>
    ((theme: Theme) => {
      const color = theme.palette[tone].main
      return {
        p: 1.75,
        borderRadius: 3,
        bgcolor: alpha(color, 0.07),
        border: `1px solid ${alpha(color, 0.16)}`,
        minWidth: 0,
        position: 'relative',
      }
    }) satisfies SxProps<Theme>,

  insightNumber: (tone: 'success' | 'warning' | 'error') =>
    ((theme: Theme) => {
      const color = theme.palette[tone].main
      return {
        width: 25,
        height: 25,
        display: 'grid',
        placeItems: 'center',
        mb: 1,
        borderRadius: 1.75,
        bgcolor: alpha(color, 0.13),
        color,
        fontSize: 12,
        fontWeight: 950,
      }
    }) satisfies SxProps<Theme>,

  riskRow: {
    p: 1.5,
    borderRadius: 2.5,
    bgcolor: (theme) => alpha(theme.palette.error.main, 0.045),
    border: '1px solid',
    borderColor: (theme) => alpha(theme.palette.error.main, 0.12),
  } satisfies SxProps<Theme>,

  classRow: {
    p: 1.5,
    borderRadius: 2.5,
    border: '1px solid',
    borderColor: 'divider',
    transition: 'border-color 160ms ease, transform 160ms ease',
    '&:hover': {
      borderColor: 'primary.light',
      transform: 'translateX(3px)',
    },
  } satisfies SxProps<Theme>,

  empty: {
    minHeight: 210,
    display: 'grid',
    placeItems: 'center',
    textAlign: 'center',
    color: 'text.secondary',
  } satisfies SxProps<Theme>,
} as const
