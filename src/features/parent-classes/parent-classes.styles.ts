import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const floatBadge = keyframes`
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-7px) rotate(1.5deg); }
`

const shine = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`

export const parentClassesStyles = {
  page: { gap: 3 } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #4F8EF7 0%, #10B981 46%, #F97316 100%)',
    boxShadow: '0 20px 54px rgba(79, 142, 247, 0.2)',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(circle at 18% 20%, rgba(255,255,255,0.24), transparent 28%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
      pointerEvents: 'none',
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: { xs: 'column', lg: 'row' },
    alignItems: { xs: 'flex-start', lg: 'center' },
    justifyContent: 'space-between',
    gap: 2.5,
  } satisfies SxProps<Theme>,

  heroIcon: {
    width: 66,
    height: 66,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.32)',
    animation: `${floatBadge} 5.5s ease-in-out infinite`,
    '& .MuiSvgIcon-root': { fontSize: 36 },
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 1,
    lineHeight: 1.14,
    fontSize: { xs: '1.65rem', md: '2.2rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 1,
    maxWidth: 760,
    color: 'rgba(255,255,255,0.86)',
    lineHeight: 1.65,
  } satisfies SxProps<Theme>,

  heroChip: {
    height: 36,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.32)',
    color: 'common.white',
    fontWeight: 900,
    '& .MuiChip-icon': { color: 'common.white' },
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  metricCard: (color: string) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2.25,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: 'background.paper',
      minWidth: 0,
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 'auto -40% 0 -40%',
        height: 3,
        background: `linear-gradient(90deg, transparent, ${alpha(color, 0.58)}, transparent)`,
      },
      '&:hover::after': { animation: `${shine} 900ms ease` },
    }) satisfies SxProps<Theme>,

  iconBox: (color: string) =>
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
      '& .MuiSvgIcon-root': { fontSize: 23 },
    }) satisfies SxProps<Theme>,

  toolbar: {
    p: 2,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    display: 'flex',
    flexDirection: { xs: 'column', lg: 'row' },
    alignItems: { xs: 'stretch', lg: 'center' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  toolbarLeft: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 1.5,
    alignItems: { xs: 'stretch', md: 'center' },
  } satisfies SxProps<Theme>,

  searchField: {
    width: { xs: '100%', md: 360 },
  } satisfies SxProps<Theme>,

  cardGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  classCard: (color = '#4F8EF7') =>
    ({
      p: 2.5,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      cursor: 'pointer',
      minWidth: 0,
      transition: 'border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease',
      '&:hover': {
        borderColor: alpha(color, 0.44),
        boxShadow: `0 18px 40px ${alpha(color, 0.14)}`,
        transform: 'translateY(-3px)',
      },
    }) satisfies SxProps<Theme>,

  codeBadge: (color = '#4F8EF7') =>
    ({
      display: 'inline-flex',
      alignItems: 'center',
      minHeight: 26,
      px: 1,
      borderRadius: `${layout.radiusChip}px`,
      bgcolor: alpha(color, 0.12),
      color,
      fontSize: '0.75rem',
      fontWeight: 900,
      whiteSpace: 'nowrap',
    }) satisfies SxProps<Theme>,

  tablePaper: {
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  clickableRow: {
    cursor: 'pointer',
    '&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04) },
  } satisfies SxProps<Theme>,

  detailGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.28fr) minmax(340px, 0.72fr)' },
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

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  listItem: (color = '#4F8EF7') =>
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

