import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const adminBranchesStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  header: {
    display: 'flex',
    flexDirection: { xs: 'column', lg: 'row' },
    alignItems: { xs: 'stretch', lg: 'flex-end' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  titleCopy: {
    maxWidth: 760,
  } satisfies SxProps<Theme>,

  subtitle: {
    mt: 0.75,
    color: 'text.secondary',
    lineHeight: 1.6,
  } satisfies SxProps<Theme>,

  primaryAction: {
    minHeight: 44,
    borderRadius: `${layout.radiusButton}px`,
    px: 4.25,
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
    flexDirection: { xs: 'column', md: 'row' },
    alignItems: { xs: 'stretch', md: 'center' },
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,

  searchField: {
    width: { xs: '100%', md: 360 },
  } satisfies SxProps<Theme>,

  viewToggle: {
    alignSelf: { xs: 'flex-start', md: 'center' },
    '& .MuiToggleButton-root': {
      width: 42,
      height: 40,
      p: 0,
    },
  } satisfies SxProps<Theme>,

  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(3, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,

  summaryCard: {
    p: 2,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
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

  branchCard: {
    p: 2.5,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    cursor: 'pointer',
    minWidth: 0,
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

  infoLine: {
    display: 'flex',
    gap: 1,
    alignItems: 'flex-start',
    color: 'text.secondary',
    minWidth: 0,
    '& .MuiSvgIcon-root': {
      fontSize: 18,
      mt: 0.15,
      flexShrink: 0,
    },
    '& .MuiTypography-root': {
      minWidth: 0,
      overflowWrap: 'anywhere',
    },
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

  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    flexDirection: { xs: 'column', sm: 'row' },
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

  dialogPaper: {
    borderRadius: `${layout.radiusDialog}px`,
  } satisfies SxProps<Theme>,

  createDialogTitle: {
    pb: 2.25,
    borderBottom: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
  } satisfies SxProps<Theme>,

  dialogIcon: {
    width: 44,
    height: 44,
    borderRadius: `${layout.radiusButton}px`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: 'primary.main',
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: 1,
  } satisfies SxProps<Theme>,

  titleHelper: {
    mt: 0.35,
    color: 'text.secondary',
    lineHeight: 1.55,
    maxWidth: 660,
  } satisfies SxProps<Theme>,

  createHelperAlert: {
    borderRadius: `${layout.radiusButton}px`,
    alignItems: 'flex-start',
    '& .MuiAlert-message': {
      lineHeight: 1.55,
    },
  } satisfies SxProps<Theme>,

  createStepGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
    gap: 1.25,
  } satisfies SxProps<Theme>,

  createStepItem: {
    p: 1.5,
    borderRadius: `${layout.radiusButton}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.default',
    display: 'flex',
    gap: 1.25,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  stepIcon: {
    width: 34,
    height: 34,
    borderRadius: `${layout.radiusButton}px`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
  } satisfies SxProps<Theme>,

  ownerAccountPanel: {
    p: 2.25,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  passwordAdornment: {
    gap: 0.5,
    '& .MuiIconButton-root': {
      width: 36,
      height: 36,
    },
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
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  detailPanel: {
    p: 2,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.default',
    minWidth: 0,
  } satisfies SxProps<Theme>,

  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
    gap: 1.5,
  } satisfies SxProps<Theme>,

  metricBox: {
    p: 1.5,
    borderRadius: `${layout.radiusButton}px`,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,
} as const
