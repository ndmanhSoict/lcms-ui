import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'

const rise = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`

const pulse = keyframes`
  0%, 100% { transform: scale(.9); opacity: .75; }
  50% { transform: scale(1.18); opacity: 1; }
`

export const messagesStyles = {
  page: {
    gap: { xs: 1.25, md: 1.5 },
    minHeight: 0,
    height: {
      xs: 'calc(100dvh - 96px)',
      md: 'calc(100dvh - 112px)',
    },
    overflow: 'hidden',
    animation: `${rise} 360ms ease both`,
  } satisfies SxProps<Theme>,
  pageConversation: {
    gap: { xs: 0, md: 1.5 },
  } satisfies SxProps<Theme>,
  pageHeader: {
    minHeight: { xs: 64, md: 72 },
    px: { xs: 1.5, md: 2 },
    py: 1.25,
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    flexShrink: 0,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    color: 'text.primary',
    background: (theme) =>
      `linear-gradient(120deg, ${alpha(theme.palette.primary.main, 0.1)}, ${theme.palette.background.paper} 42%, ${alpha(theme.palette.secondary.main, 0.07)})`,
    boxShadow: '0 10px 28px rgba(15,23,42,.05)',
  } satisfies SxProps<Theme>,
  pageHeaderIcon: {
    width: 42,
    height: 42,
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    borderRadius: 2.5,
    color: 'common.white',
    background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
    boxShadow: '0 8px 18px rgba(79,142,247,.24)',
  } satisfies SxProps<Theme>,
  pageStats: {
    ml: 'auto',
    display: { xs: 'none', sm: 'flex' },
    alignItems: 'center',
    gap: 1,
  } satisfies SxProps<Theme>,
  heroAction: {
    minHeight: 38,
    px: { xs: 1.25, md: 1.75 },
    borderRadius: 2,
    fontWeight: 900,
    '&:hover': {
      transform: 'translateY(-2px)',
    },
  } satisfies SxProps<Theme>,
  workspace: {
    flex: 1,
    minHeight: 0,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: { xs: 3, md: 4 },
    overflow: 'hidden',
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      md: '320px minmax(0, 1fr)',
      xl: '350px minmax(0, 1fr)',
    },
    boxShadow: '0 18px 55px rgba(15,23,42,.07)',
  } satisfies SxProps<Theme>,
  sidebar: {
    borderRight: { md: '1px solid' },
    borderColor: 'divider',
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,
  sidebarHeader: {
    p: { xs: 1.5, md: 1.75 },
    borderBottom: '1px solid',
    borderColor: 'divider',
    background: (theme) =>
      `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.055)}, ${theme.palette.background.paper})`,
  } satisfies SxProps<Theme>,
  threadList: {
    flex: 1,
    overflowY: 'auto',
    py: 1,
  } satisfies SxProps<Theme>,
  conversationRow: (active: boolean, unread: boolean) =>
    ({
      mx: 1,
      my: 0.5,
      p: 1.25,
      borderRadius: 2.5,
      alignItems: 'flex-start',
      gap: 1.25,
      border: '1px solid transparent',
      transition: 'transform 160ms ease, background-color 160ms ease, border-color 160ms ease',
      bgcolor: unread ? (theme) => alpha(theme.palette.primary.main, 0.035) : 'transparent',
      '&:hover': {
        transform: 'translateX(3px)',
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.055),
      },
      '&.Mui-selected': {
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.09),
        borderColor: (theme) => alpha(theme.palette.primary.main, 0.15),
      },
      ...(active && { boxShadow: 'inset 3px 0 0 #4F8EF7' }),
    }) satisfies SxProps<Theme>,
  avatarWrap: {
    position: 'relative',
    flexShrink: 0,
  } satisfies SxProps<Theme>,
  presenceDot: {
    position: 'absolute',
    right: 0,
    bottom: 1,
    width: 11,
    height: 11,
    borderRadius: '50%',
    bgcolor: 'success.main',
    border: '2px solid white',
    animation: `${pulse} 2.6s ease-in-out infinite`,
  } satisfies SxProps<Theme>,
  chatPane: {
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,
  chatHeader: {
    px: { xs: 1.25, md: 1.75 },
    py: 1.25,
    minHeight: 64,
    flexShrink: 0,
    borderBottom: '1px solid',
    borderColor: 'divider',
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    background: (theme) =>
      `linear-gradient(90deg, ${theme.palette.background.paper}, ${alpha(theme.palette.secondary.main, 0.035)})`,
  } satisfies SxProps<Theme>,
  messageList: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    p: { xs: 1.25, md: 2 },
    backgroundColor: '#F8FAFC',
    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(148,163,184,.16) 1px, transparent 0)',
    backgroundSize: '22px 22px',
  } satisfies SxProps<Theme>,
  messageBubble: (mine: boolean) =>
    ({
      position: 'relative',
      maxWidth: { xs: '84%', md: '68%' },
      px: 1.65,
      py: 1.15,
      borderRadius: mine ? '18px 18px 5px 18px' : '18px 18px 18px 5px',
      background: mine ? 'linear-gradient(135deg, #4F8EF7, #6D5DFB)' : 'background.paper',
      color: mine ? 'primary.contrastText' : 'text.primary',
      boxShadow: mine ? '0 10px 24px rgba(79,142,247,.22)' : '0 8px 22px rgba(15,23,42,.08)',
      overflowWrap: 'anywhere',
      transition: 'transform 150ms ease',
      '&:hover': { transform: 'translateY(-1px)' },
    }) satisfies SxProps<Theme>,
  composer: {
    p: { xs: 1.25, md: 1.5 },
    flexShrink: 0,
    borderTop: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    '& .MuiOutlinedInput-root': {
      borderRadius: 3,
      bgcolor: 'background.default',
    },
  } satisfies SxProps<Theme>,
  sendButton: {
    width: 40,
    height: 40,
    color: 'common.white',
    background: 'linear-gradient(135deg, #4F8EF7, #7C3AED)',
    '&:hover': { transform: 'scale(1.05)' },
    '&.Mui-disabled': {
      color: 'text.disabled',
      background: 'divider',
    },
  } satisfies SxProps<Theme>,
  emptyIcon: {
    width: 48,
    height: 48,
    display: 'grid',
    placeItems: 'center',
    mx: 'auto',
    borderRadius: 3,
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.09),
  } satisfies SxProps<Theme>,
  emptyChat: {
    textAlign: 'center',
    p: 3,
    background: 'radial-gradient(circle at center, rgba(79,142,247,.07), rgba(255,255,255,0) 55%)',
  } satisfies SxProps<Theme>,
  emptyChatIcon: {
    width: 72,
    height: 72,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 4,
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.09),
    border: '1px solid',
    borderColor: (theme) => alpha(theme.palette.primary.main, 0.13),
    '& svg': { fontSize: 36 },
  } satisfies SxProps<Theme>,
} as const
