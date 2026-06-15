import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const changePasswordStyles = {
  page: {
    display: 'grid',
    gap: 2.5,
    maxWidth: 1120,
    mx: 'auto',
  } satisfies SxProps<Theme>,

  hero: {
    position: 'relative',
    overflow: 'hidden',
    p: { xs: 2.25, md: 3 },
    borderRadius: `${layout.radiusCard}px`,
    color: 'common.white',
    background: 'linear-gradient(135deg, #2563EB 0%, #4F8EF7 58%, #7C3AED 100%)',
    boxShadow: (theme) => `0 20px 52px ${alpha(theme.palette.primary.dark, 0.2)}`,
    '&::after': {
      content: '""',
      position: 'absolute',
      width: 260,
      height: 260,
      right: -82,
      top: -128,
      borderRadius: '50%',
      border: '42px solid rgba(255,255,255,0.1)',
    },
  } satisfies SxProps<Theme>,

  heroContent: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  } satisfies SxProps<Theme>,

  heroIcon: {
    width: { xs: 52, md: 62 },
    height: { xs: 52, md: 62 },
    borderRadius: 3,
    display: 'grid',
    placeItems: 'center',
    bgcolor: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.3)',
    flex: '0 0 auto',
    '& .MuiSvgIcon-root': { fontSize: { xs: 27, md: 32 } },
  } satisfies SxProps<Theme>,

  content: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.25fr) minmax(280px, 0.75fr)' },
    gap: 2,
    alignItems: 'start',
  } satisfies SxProps<Theme>,

  panel: {
    p: { xs: 2, md: 2.75 },
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  form: {
    display: 'grid',
    gap: 2,
    mt: 2.5,
  } satisfies SxProps<Theme>,

  submit: {
    mt: 0.5,
    minHeight: 46,
    borderRadius: 2.5,
    boxShadow: 'none',
    '&:hover': { boxShadow: 'none' },
  } satisfies SxProps<Theme>,

  checklist: {
    display: 'grid',
    gap: 1.25,
    mt: 2.25,
  } satisfies SxProps<Theme>,

  checklistItem: (valid: boolean) =>
    ({
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      color: valid ? 'success.dark' : 'text.secondary',
      '& .MuiSvgIcon-root': {
        fontSize: 19,
        color: valid ? 'success.main' : 'text.disabled',
      },
    }) satisfies SxProps<Theme>,

  notice: {
    mt: 2.5,
    p: 1.5,
    borderRadius: 2,
    bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
    color: 'text.secondary',
  } satisfies SxProps<Theme>,
}
