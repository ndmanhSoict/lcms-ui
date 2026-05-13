import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const adminDashboardStyles = {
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
    maxWidth: 720,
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

  summaryGrid: {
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

  branchSummaryRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    minHeight: 48,
  } satisfies SxProps<Theme>,

  branchSummaryMain: {
    minWidth: 0,
    '& .MuiTypography-root': {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  } satisfies SxProps<Theme>,

  revenueRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    minHeight: 36,
    '& .MuiTypography-root:first-of-type': {
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    '& .MuiTypography-root:last-of-type': {
      flexShrink: 0,
    },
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
    fontWeight: 600,
  } satisfies SxProps<Theme>,

  metricValue: {
    mt: 1.5,
    lineHeight: 1.15,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,

  tablePaper: {
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  tableHeader: {
    px: 2.5,
    py: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    borderBottom: '1px solid',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,

  branchCode: {
    display: 'inline-flex',
    alignItems: 'center',
    height: 24,
    px: 1,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: 'primary.50',
    color: 'primary.main',
    fontSize: '0.75rem',
    fontWeight: 700,
  } satisfies SxProps<Theme>,

  emptyState: {
    py: 8,
    px: 2,
    textAlign: 'center',
  } satisfies SxProps<Theme>,
} as const
