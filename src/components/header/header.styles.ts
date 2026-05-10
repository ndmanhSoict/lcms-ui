import type { SxProps, Theme } from '@mui/material'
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
    width: 340,
    maxHeight: 420,
    borderRadius: 3,
    boxShadow: 12,
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  notifHeader: {
    px: 2.5,
    py: 1.5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,

  notifEmpty: {
    py: 5,
    textAlign: 'center',
  } satisfies SxProps<Theme>,

  notifItemRead: {
    py: 1.5,
    px: 2.5,
    alignItems: 'flex-start',
    gap: 1.5,
    '&:hover': { bgcolor: 'action.hover' },
  } satisfies SxProps<Theme>,

  notifItemUnread: {
    py: 1.5,
    px: 2.5,
    alignItems: 'flex-start',
    gap: 1.5,
    borderLeft: '3px solid',
    borderColor: 'primary.main',
    bgcolor: 'primary.50',
    '&:hover': { bgcolor: 'action.hover' },
  } satisfies SxProps<Theme>,

  notifDot: (read: boolean) =>
    ({
      width: 8,
      height: 8,
      borderRadius: '50%',
      bgcolor: read ? 'transparent' : 'primary.main',
      mt: 0.75,
      flexShrink: 0,
    }) satisfies SxProps<Theme>,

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
