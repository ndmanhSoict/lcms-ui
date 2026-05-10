import type { SxProps, Theme } from '@mui/material'
import { layout } from '@/theme/spacing'

const W_OPEN      = layout.sidebarWidth       // 240px
const W_COLLAPSED = layout.sidebarCollapsed   // 64px
const TRANSITION  = 'width 0.22s cubic-bezier(0.4,0,0.6,1), transform 0.22s cubic-bezier(0.4,0,0.6,1)'

export const sidebarStyles = {

  // ── Drawer paper ───────────────────────────────────────────────
  drawerPaper: (open: boolean) =>
    ({
      width: open ? W_OPEN : W_COLLAPSED,
      overflowX: 'hidden',
      transition: TRANSITION,
      borderRight: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
    }) satisfies SxProps<Theme>,

  // Offset below header
  drawerInner: {
    mt: `${layout.headerHeight}px`,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } satisfies SxProps<Theme>,

  // ── Scrollable nav area ────────────────────────────────────────
  navScroll: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    py: 1,
    '&::-webkit-scrollbar': { width: 4 },
    '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
    '&::-webkit-scrollbar-thumb': {
      bgcolor: 'divider',
      borderRadius: 2,
    },
  } satisfies SxProps<Theme>,

  // ── Section heading ────────────────────────────────────────────
  sectionHeading: (open: boolean) =>
    ({
      px: 2,
      pt: 2,
      pb: 0.5,
      fontSize: '0.625rem',
      fontWeight: 700,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: 'text.disabled',
      whiteSpace: 'nowrap',
      opacity: open ? 1 : 0,
      transition: 'opacity 0.15s',
      userSelect: 'none',
    }) satisfies SxProps<Theme>,

  // ── Nav item ──────────────────────────────────────────────────
  navItem: (active: boolean, open: boolean) =>
    ({
      mx: 1,
      mb: 0.25,
      borderRadius: 2,
      minHeight: 40,
      px: open ? 1.5 : 1,
      justifyContent: open ? 'flex-start' : 'center',
      gap: open ? 1.5 : 0,
      transition: `${TRANSITION}, background-color 0.15s`,
      bgcolor: active ? 'primary.main' : 'transparent',
      color: active ? 'primary.contrastText' : 'text.secondary',
      '&:hover': {
        bgcolor: active ? 'primary.dark' : 'action.hover',
        color:   active ? 'primary.contrastText' : 'text.primary',
      },
    }) satisfies SxProps<Theme>,

  navItemIcon: (active: boolean) =>
    ({
      minWidth: 'unset',
      color: active ? 'inherit' : 'text.secondary',
      '& .MuiSvgIcon-root': { fontSize: 20 },
    }) satisfies SxProps<Theme>,

  navItemText: (open: boolean) =>
    ({
      opacity: open ? 1 : 0,
      transition: 'opacity 0.15s',
      whiteSpace: 'nowrap',
      '& .MuiListItemText-primary': {
        fontSize: '0.875rem',
        fontWeight: 500,
        lineHeight: 1,
      },
    }) satisfies SxProps<Theme>,

  // ── Sub items (children) ───────────────────────────────────────
  subItem: (active: boolean, open: boolean) =>
    ({
      mx: 1,
      mb: 0.25,
      borderRadius: 2,
      minHeight: 36,
      pl: open ? 4.5 : 1,
      pr: open ? 1.5 : 1,
      justifyContent: open ? 'flex-start' : 'center',
      gap: open ? 1.5 : 0,
      bgcolor: active ? 'primary.50' : 'transparent',
      color: active ? 'primary.main' : 'text.secondary',
      '&:hover': {
        bgcolor: active ? 'primary.100' : 'action.hover',
        color: 'text.primary',
      },
    }) satisfies SxProps<Theme>,

  subItemDot: (active: boolean) =>
    ({
      width: 6,
      height: 6,
      borderRadius: '50%',
      flexShrink: 0,
      bgcolor: active ? 'primary.main' : 'text.disabled',
    }) satisfies SxProps<Theme>,

  expandIcon: (expanded: boolean, open: boolean) =>
    ({
      fontSize: 16,
      ml: 'auto',
      opacity: open ? 1 : 0,
      transition: 'transform 0.2s, opacity 0.15s',
      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
    }) satisfies SxProps<Theme>,

  // ── Bottom area ────────────────────────────────────────────────
  bottomDivider: { mx: 1 } satisfies SxProps<Theme>,

  collapseBtn: (open: boolean) =>
    ({
      m: 1,
      borderRadius: 2,
      minHeight: 40,
      px: open ? 1.5 : 1,
      justifyContent: open ? 'flex-start' : 'center',
      gap: open ? 1.5 : 0,
      color: 'text.secondary',
      transition: TRANSITION,
      '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
    }) satisfies SxProps<Theme>,

  collapseBtnText: (open: boolean) =>
    ({
      opacity: open ? 1 : 0,
      transition: 'opacity 0.15s',
      '& .MuiListItemText-primary': { fontSize: '0.875rem', fontWeight: 500 },
    }) satisfies SxProps<Theme>,

  collapseBtnIcon: (open: boolean) =>
    ({
      minWidth: 'unset',
      transition: 'transform 0.22s',
      transform: open ? 'rotate(0deg)' : 'rotate(180deg)',
      '& .MuiSvgIcon-root': { fontSize: 20 },
    }) satisfies SxProps<Theme>,
} as const
