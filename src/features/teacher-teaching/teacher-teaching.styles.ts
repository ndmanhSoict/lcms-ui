import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const softFloat = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`

const shine = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`

export const teacherTeachingStyles = {
  page: { gap: 3 } satisfies SxProps<Theme>,

  hero: (color = '#10B981') =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: { xs: 2.5, md: 3 },
      borderRadius: `${layout.radiusCard}px`,
      color: 'common.white',
      background: `linear-gradient(135deg, ${color} 0%, #4F8EF7 58%, #F59E0B 100%)`,
      boxShadow: `0 18px 48px ${alpha(color, 0.22)}`,
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(90deg, rgba(255,255,255,0.2), rgba(255,255,255,0) 56%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
      },
    }) satisfies SxProps<Theme>,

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
    width: 64,
    height: 64,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.3)',
    animation: `${softFloat} 5s ease-in-out infinite`,
    '& .MuiSvgIcon-root': { fontSize: 34 },
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 1,
    lineHeight: 1.14,
    fontSize: { xs: '1.65rem', md: '2.15rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 1,
    maxWidth: 760,
    color: 'rgba(255,255,255,0.84)',
    lineHeight: 1.65,
  } satisfies SxProps<Theme>,

  primaryAction: {
    minHeight: 44,
    borderRadius: `${layout.radiusButton}px`,
    px: 2.25,
    fontWeight: 900,
    whiteSpace: 'nowrap',
    bgcolor: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.32)',
    color: 'common.white',
    '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' },
  } satisfies SxProps<Theme>,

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
    width: { xs: '100%', md: 320 },
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  panel: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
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
      width: 42,
      height: 42,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flexShrink: 0,
      '& .MuiSvgIcon-root': { fontSize: 22 },
    }) satisfies SxProps<Theme>,

  cardGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  itemCard: (color = '#10B981') =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2.5,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      cursor: 'pointer',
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

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  detailGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.35fr) minmax(340px, 0.65fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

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

  emptyState: {
    py: 8,
    px: 2,
    textAlign: 'center',
    borderRadius: `${layout.radiusCard}px`,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    flexDirection: { xs: 'column', sm: 'row' },
  } satisfies SxProps<Theme>,

  listItem: {
    p: 2,
    borderRadius: `${layout.radiusButton}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.default',
  } satisfies SxProps<Theme>,
} as const
