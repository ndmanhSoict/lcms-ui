import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const branchClassesStyles = {
  page: { gap: 3 } satisfies SxProps<Theme>,

  header: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    alignItems: { xs: 'stretch', md: 'flex-end' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  subtitle: {
    mt: 0.75,
    maxWidth: 760,
    color: 'text.secondary',
    lineHeight: 1.6,
  } satisfies SxProps<Theme>,

  primaryAction: {
    minHeight: 44,
    borderRadius: `${layout.radiusButton}px`,
    px: 2.25,
    fontWeight: 800,
    whiteSpace: 'nowrap',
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

  cardGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      md: 'repeat(2, minmax(0, 1fr))',
      xl: 'repeat(3, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  classCard: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    cursor: 'pointer',
    transition: 'border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease',
    '&:hover': {
      borderColor: 'primary.light',
      boxShadow: 3,
      transform: 'translateY(-1px)',
    },
  } satisfies SxProps<Theme>,

  codeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: 24,
    px: 1,
    borderRadius: `${layout.radiusChip}px`,
    bgcolor: 'primary.50',
    color: 'primary.main',
    fontSize: '0.75rem',
    fontWeight: 800,
    whiteSpace: 'nowrap',
  } satisfies SxProps<Theme>,

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  tablePaper: {
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  clickableRow: {
    cursor: 'pointer',
    '&:hover': {
      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
    },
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

  dialogPaper: {
    borderRadius: `${layout.radiusDialog}px`,
  } satisfies SxProps<Theme>,

  formGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  fullRow: {
    gridColumn: { xs: 'auto', md: '1 / -1' },
  } satisfies SxProps<Theme>,

  detailGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 360px' },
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

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,
} as const
