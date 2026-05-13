import type { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

export const teacherAttendanceStyles = {
  rosterGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
    gap: 2,
  } satisfies SxProps<Theme>,

  studentCard: (color: string) =>
    ({
      p: 2,
      borderRadius: `${layout.radiusCard}px`,
      border: '1px solid',
      borderColor: alpha(color, 0.26),
      bgcolor: 'background.paper',
      transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: `0 14px 34px ${alpha(color, 0.14)}`,
        borderColor: alpha(color, 0.46),
      },
    }) satisfies SxProps<Theme>,

  avatar: (color: string) =>
    ({
      width: 44,
      height: 44,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      flexShrink: 0,
      fontWeight: 950,
    }) satisfies SxProps<Theme>,

  statusToggle: {
    display: 'grid',
    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
    gap: 1,
    '& .MuiToggleButton-root': {
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: `${layout.radiusButton}px`,
      minHeight: 42,
      px: 1,
      fontWeight: 900,
      textTransform: 'none',
      gap: 0.75,
      '&.Mui-selected': {
        color: 'common.white',
      },
    },
    '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
      borderLeft: '1px solid',
      borderColor: 'divider',
    },
  } satisfies SxProps<Theme>,

  actionBar: {
    position: { xs: 'static', lg: 'sticky' },
    bottom: 16,
    zIndex: 3,
    p: 2,
    borderRadius: `${layout.radiusCard}px`,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    boxShadow: (theme) => `0 18px 42px ${alpha(theme.palette.common.black, 0.08)}`,
  } satisfies SxProps<Theme>,
} as const
