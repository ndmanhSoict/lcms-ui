import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

const floatIn = keyframes`
  0% { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
`

const gentlePulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
`

export const gradebookStyles = {
  page: { gap: 3 } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    p: { xs: 2.5, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #4F8EF7 0%, #10B981 48%, #F59E0B 100%)',
    boxShadow: `0 18px 48px ${alpha('#4F8EF7', 0.22)}`,
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(90deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 58%), repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 18px)',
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
    width: 64,
    height: 64,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.3)',
    animation: `${gentlePulse} 5s ease-in-out infinite`,
    '& .MuiSvgIcon-root': { fontSize: 34 },
  } satisfies SxProps<Theme>,

  heroTitle: {
    mt: 0.5,
    lineHeight: 1.14,
    fontSize: { xs: '1.65rem', md: '2.15rem' },
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  heroText: {
    mt: 1,
    maxWidth: 780,
    color: 'rgba(255,255,255,0.86)',
    lineHeight: 1.65,
  } satisfies SxProps<Theme>,

  actionButton: {
    minHeight: 42,
    borderRadius: `${layout.radiusButton}px`,
    fontWeight: 900,
    whiteSpace: 'nowrap',
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  metricCard: (color: string) =>
    ({
      p: 2.25,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.18),
      bgcolor: 'background.paper',
      animation: `${floatIn} 280ms ease both`,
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

  workspace: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: '360px minmax(0, 1fr)' },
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

  stickyPanel: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
    position: { xl: 'sticky' },
    top: { xl: 88 },
  } satisfies SxProps<Theme>,

  studentItem: (active: boolean, color = '#4F8EF7') =>
    ({
      p: 1.5,
      borderRadius: `${layout.radiusButton}px`,
      border: '1px solid',
      borderColor: active ? alpha(color, 0.45) : 'divider',
      bgcolor: active ? alpha(color, 0.08) : 'background.default',
      cursor: 'pointer',
      transition: 'border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease',
      '&:hover': { borderColor: alpha(color, 0.48), transform: 'translateY(-2px)' },
    }) satisfies SxProps<Theme>,

  formGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  fullRow: {
    gridColumn: { xs: 'auto', lg: '1 / -1' },
  } satisfies SxProps<Theme>,

  scoreGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.3fr) 100px 100px 88px auto' },
    gap: 1,
    alignItems: 'center',
  } satisfies SxProps<Theme>,

  commentGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '170px minmax(0, 1fr) 90px auto' },
    gap: 1,
    alignItems: 'center',
  } satisfies SxProps<Theme>,

  viewerGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.1fr) minmax(320px, 0.9fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  progressShell: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    bgcolor: 'action.hover',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  progressFill: (value: number, color: string) =>
    ({
      width: `${Math.max(0, Math.min(100, value))}%`,
      height: '100%',
      borderRadius: 999,
      bgcolor: color,
      transition: 'width 360ms ease',
    }) satisfies SxProps<Theme>,

  emptyState: {
    py: 6,
    px: 2,
    textAlign: 'center',
    borderRadius: `${layout.radiusCard}px`,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.default',
  } satisfies SxProps<Theme>,
} as const
