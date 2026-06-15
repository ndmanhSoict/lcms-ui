import { keyframes } from '@emotion/react'
import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'

const rise = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`

export const branchClassroomsStyles = {
  page: {
    gap: 3,
    pb: 3,
    animation: `${rise} 360ms ease both`,
  } satisfies SxProps<Theme>,
  heroAction: {
    minHeight: 46,
    px: 2.25,
    borderRadius: 2.5,
    bgcolor: 'common.white',
    color: 'text.primary',
    fontWeight: 900,
    boxShadow: '0 12px 30px rgba(15,23,42,.16)',
    '&:hover': {
      bgcolor: 'common.white',
      transform: 'translateY(-2px)',
      boxShadow: '0 16px 36px rgba(15,23,42,.2)',
    },
  } satisfies SxProps<Theme>,
  metricGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,
  toolbar: {
    p: 2,
    borderRadius: 3.5,
    border: '1px solid',
    borderColor: 'divider',
    display: 'flex',
    flexDirection: { xs: 'column', lg: 'row' },
    justifyContent: 'space-between',
    alignItems: { xs: 'stretch', lg: 'center' },
    gap: 2,
    boxShadow: '0 10px 28px rgba(15,23,42,.035)',
  } satisfies SxProps<Theme>,
  roomGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      md: 'repeat(2, minmax(0, 1fr))',
      xl: 'repeat(3, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,
  roomCard: (active: boolean) =>
    ({
      position: 'relative',
      overflow: 'hidden',
      p: 2.5,
      borderRadius: 3.5,
      border: '1px solid',
      borderColor: active ? (theme) => alpha(theme.palette.success.main, 0.2) : 'divider',
      bgcolor: 'background.paper',
      minWidth: 0,
      transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
      '&:before': {
        content: '""',
        position: 'absolute',
        inset: '0 0 auto',
        height: 4,
        background: active
          ? 'linear-gradient(90deg, #0284C7, #10B981)'
          : 'linear-gradient(90deg, #94A3B8, #CBD5E1)',
      },
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 20px 48px rgba(2,132,199,.11)',
        borderColor: active ? 'info.light' : 'divider',
      },
    }) satisfies SxProps<Theme>,
  roomIcon: (active: boolean) =>
    ({
      width: 48,
      height: 48,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 3,
      color: active ? 'info.main' : 'text.disabled',
      bgcolor: (theme) =>
        alpha(active ? theme.palette.info.main : theme.palette.text.disabled, 0.11),
      '& svg': { fontSize: 27 },
    }) satisfies SxProps<Theme>,
  capacityBox: {
    p: 1.5,
    borderRadius: 2.5,
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    bgcolor: (theme) => alpha(theme.palette.info.main, 0.055),
    border: '1px solid',
    borderColor: (theme) => alpha(theme.palette.info.main, 0.12),
    '& > svg': { color: 'info.main' },
  } satisfies SxProps<Theme>,
  detailText: {
    minHeight: 42,
    lineHeight: 1.55,
  } satisfies SxProps<Theme>,
  emptyState: {
    py: 8,
    px: 2,
    textAlign: 'center',
    borderRadius: 3.5,
    border: '1px dashed',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
    flexDirection: { xs: 'column', sm: 'row' },
  } satisfies SxProps<Theme>,
} as const
