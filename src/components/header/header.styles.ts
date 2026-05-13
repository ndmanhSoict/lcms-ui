import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const styles = {
  // ── AppBar ──────────────────────────────────────────────────────
  appBar: {
    zIndex: (t: Theme) => t.zIndex.drawer + 1,
    bgcolor: 'background.paper',
    color: 'text.primary',
    borderBottom: '1px solid',
    borderColor: 'divider',
    backdropFilter: 'blur(8px)',
    height: layout.headerHeight,
  } satisfies SxProps<Theme>,

  toolbar: {
    height: '100%',
    px: { xs: 1.5, md: 3 },
    gap: 1,
    minHeight: `${layout.headerHeight}px !important`,
  } satisfies SxProps<Theme>,

  spacer: { flex: 1 } satisfies SxProps<Theme>,

  // ── Logo ─────────────────────────────────────────────────────────
  logoWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    cursor: 'pointer',
    userSelect: 'none',
    ml: 0.5,
  } satisfies SxProps<Theme>,

  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 1.5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } satisfies SxProps<Theme>,

  logoMarkText: {
    color: '#fff',
    fontSize: '0.625rem',
    letterSpacing: '0.05em',
  } satisfies SxProps<Theme>,

  logoText: {
    fontWeight: 700,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.02em',
  } satisfies SxProps<Theme>,

  // ── Notification ─────────────────────────────────────────────────
  notifIcon: { color: 'text.secondary' } satisfies SxProps<Theme>,

  notifPaper: {
    mt: 1,
    width: { xs: 'calc(100vw - 24px)', sm: 420 },
    maxWidth: 420,
    maxHeight: 560,
    borderRadius: 3,
    boxShadow: '0 24px 70px rgba(15, 23, 42, 0.2)',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  notifHeader: {
    px: 2,
    py: 1.75,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
    borderBottom: '1px solid',
    borderColor: 'divider',
    background:
      'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(16, 185, 129, 0.08))',
  } satisfies SxProps<Theme>,

  notifEmpty: {
    py: 5.5,
    px: 2,
    textAlign: 'center',
  } satisfies SxProps<Theme>,

  notifList: {
    maxHeight: 390,
    overflowY: 'auto',
    py: 0.75,
  } satisfies SxProps<Theme>,

  notifItem: (read: boolean, color: string) =>
    ({
      mx: 1,
      my: 0.6,
      py: 1.25,
      px: 1.25,
      alignItems: 'center',
      gap: 1.25,
      borderRadius: 2,
      border: '1px solid',
      borderColor: read ? 'transparent' : alpha(color, 0.2),
      bgcolor: read ? 'transparent' : alpha(color, 0.08),
      transition: 'background 160ms ease, transform 160ms ease, border-color 160ms ease',
      '&:hover': {
        bgcolor: read ? 'action.hover' : alpha(color, 0.13),
        borderColor: alpha(color, 0.28),
        transform: 'translateY(-1px)',
      },
    }) satisfies SxProps<Theme>,

  notifTypeIcon: (color: string) =>
    ({
      width: 38,
      height: 38,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flexShrink: 0,
      '& .MuiSvgIcon-root': {
        fontSize: 20,
      },
    }) satisfies SxProps<Theme>,

  notifTypeChip: (color: string) =>
    ({
      height: 20,
      maxWidth: 74,
      borderRadius: `${layout.radiusChip}px`,
      bgcolor: alpha(color, 0.12),
      color,
      fontSize: '0.625rem',
      fontWeight: 850,
      flexShrink: 0,
      '& .MuiChip-label': {
        px: 0.75,
      },
    }) satisfies SxProps<Theme>,

  notifItemBody: {
    minWidth: 0,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 0.35,
  } satisfies SxProps<Theme>,

  notifPreview: {
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: 1.45,
    whiteSpace: 'normal',
  } satisfies SxProps<Theme>,

  notifDot: (read: boolean, color: string) =>
    ({
      width: 9,
      height: 9,
      borderRadius: '50%',
      bgcolor: read ? 'transparent' : color,
      boxShadow: read ? 'none' : `0 0 0 5px ${alpha(color, 0.12)}`,
      flexShrink: 0,
      ml: 0.25,
    }) satisfies SxProps<Theme>,

  notifFooter: {
    p: 1.5,
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,

  // ── User button ──────────────────────────────────────────────────
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    cursor: 'pointer',
    borderRadius: 2,
    px: 1,
    py: 0.5,
    ml: 0.5,
    transition: 'background 0.15s',
    '&:hover': { bgcolor: 'action.hover' },
  } satisfies SxProps<Theme>,

  userNameBox: { minWidth: 0 } satisfies SxProps<Theme>,

  userName: {
    maxWidth: 140,
    lineHeight: 1.3,
  } satisfies SxProps<Theme>,

  userChevron: {
    fontSize: 18,
    color: 'text.secondary',
    flexShrink: 0,
  } satisfies SxProps<Theme>,

  // ── User menu ────────────────────────────────────────────────────
  userMenuPaper: {
    mt: 1,
    width: 240,
    borderRadius: 3,
    boxShadow: 12,
  } satisfies SxProps<Theme>,

  userMenuInfo: { px: 2.5, py: 2 } satisfies SxProps<Theme>,

  userMenuChip: (color: string) =>
    ({
      mt: 1,
      height: 22,
      fontSize: '0.6875rem',
      fontWeight: 600,
      bgcolor: color + '20',
      color,
      border: 'none',
    }) satisfies SxProps<Theme>,

  userMenuItem: {
    py: 1.25,
    px: 2.5,
    gap: 1.5,
  } satisfies SxProps<Theme>,

  userMenuItemDanger: {
    py: 1.25,
    px: 2.5,
    gap: 1.5,
    color: 'error.main',
    '&:hover': { bgcolor: 'error.50' },
  } satisfies SxProps<Theme>,

  listItemIcon: { minWidth: 'unset' } satisfies SxProps<Theme>,
  listItemIconDanger: { minWidth: 'unset', color: 'inherit' } satisfies SxProps<Theme>,
} as const
