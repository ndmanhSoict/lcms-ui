import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const branchDashboardStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  header: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    alignItems: { xs: 'flex-start', md: 'flex-end' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  subtitle: {
    mt: 0.75,
    maxWidth: 760,
    color: 'text.secondary',
    lineHeight: 1.6,
  } satisfies SxProps<Theme>,

  updatedBox: {
    px: 1.5,
    py: 1,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    color: 'text.secondary',
    whiteSpace: 'nowrap',
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  metricCard: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
  } satisfies SxProps<Theme>,

  metricIcon: (color: string) =>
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
      '& .MuiSvgIcon-root': {
        fontSize: 22,
      },
    }) satisfies SxProps<Theme>,

  metricLabel: {
    color: 'text.secondary',
    fontWeight: 700,
  } satisfies SxProps<Theme>,

  metricValue: {
    mt: 1.5,
    lineHeight: 1.15,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  insightGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      lg: 'minmax(0, 1.2fr) minmax(320px, 0.8fr)',
    },
    gap: 2,
    alignItems: 'stretch',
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
    gap: 1,
    mb: 2,
  } satisfies SxProps<Theme>,

  progressRow: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '180px 1fr 72px' },
    alignItems: 'center',
    gap: 1.5,
    minHeight: 38,
  } satisfies SxProps<Theme>,

  actionList: {
    gap: 1.5,
  } satisfies SxProps<Theme>,

  actionItem: (color: string) =>
    ({
      p: 1.75,
      borderRadius: `${layout.radiusButton}px`,
      bgcolor: alpha(color, 0.08),
      border: '1px solid',
      borderColor: alpha(color, 0.2),
    }) satisfies SxProps<Theme>,

  revenueBarTrack: {
    height: 10,
    borderRadius: 999,
    bgcolor: 'background.default',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  revenueBarFill: (width: number) =>
    ({
      width: `${Math.max(4, width)}%`,
      height: '100%',
      borderRadius: 999,
      bgcolor: 'primary.main',
    }) satisfies SxProps<Theme>,
} as const
