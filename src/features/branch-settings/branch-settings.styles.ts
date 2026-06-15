import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const branchSettingsStyles = {
  page: {
    gap: 3,
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    p: { xs: 2.25, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #2563EB 0%, #4F8EF7 45%, #7C3AED 100%)',
    boxShadow: (theme) => `0 22px 60px ${alpha(theme.palette.primary.main, 0.2)}`,
    '&::after': {
      content: '""',
      position: 'absolute',
      width: 260,
      height: 260,
      right: -70,
      top: -120,
      borderRadius: '50%',
      bgcolor: 'rgba(255,255,255,0.12)',
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: { xs: 'flex-start', md: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 2,
  } satisfies SxProps<Theme>,

  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 2.5,
    display: 'grid',
    placeItems: 'center',
    bgcolor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.3)',
    flex: '0 0 auto',
    '& .MuiSvgIcon-root': { fontSize: 30 },
  } satisfies SxProps<Theme>,

  heroChip: {
    bgcolor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.3)',
    color: 'common.white',
    fontWeight: 850,
  } satisfies SxProps<Theme>,

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.35fr) minmax(340px, 0.65fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  panel: {
    p: { xs: 2, md: 2.5 },
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    minWidth: 0,
  } satisfies SxProps<Theme>,

  panelHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 1.5,
    mb: 2,
  } satisfies SxProps<Theme>,

  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    minWidth: 0,
  } satisfies SxProps<Theme>,

  titleIcon: (color: string) =>
    ({
      width: 42,
      height: 42,
      borderRadius: 2,
      display: 'grid',
      placeItems: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flex: '0 0 auto',
      '& .MuiSvgIcon-root': { fontSize: 22 },
    }) satisfies SxProps<Theme>,

  formGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  fullRow: {
    gridColumn: { xs: 'auto', md: '1 / -1' },
  } satisfies SxProps<Theme>,

  slotList: {
    display: 'grid',
    gap: 1.25,
  } satisfies SxProps<Theme>,

  slotRow: {
    p: 1.5,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 2,
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'minmax(150px, 1fr) 130px 130px auto' },
    gap: 1.25,
    alignItems: 'center',
  } satisfies SxProps<Theme>,

  emptySlots: {
    p: 3,
    textAlign: 'center',
    border: '1px dashed',
    borderColor: 'divider',
    borderRadius: 2,
    bgcolor: (theme) => alpha(theme.palette.background.default, 0.65),
  } satisfies SxProps<Theme>,

  lockedItem: {
    p: 1.5,
    borderRadius: 2,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme) => alpha(theme.palette.background.default, 0.7),
  } satisfies SxProps<Theme>,

  saveBar: {
    p: 1.5,
    borderRadius: 2,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme) => alpha(theme.palette.background.default, 0.72),
    display: 'flex',
    alignItems: { xs: 'stretch', sm: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', sm: 'row' },
    gap: 1.5,
  } satisfies SxProps<Theme>,
} as const
