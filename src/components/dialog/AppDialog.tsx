import type { ReactNode } from 'react'
import {
  Box,
  Chip,
  DialogActions,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import CloseRounded from '@mui/icons-material/CloseRounded'
import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded'
import { alpha } from '@mui/material/styles'
import { layout } from '@/theme/spacing'

type DialogTone = 'primary' | 'success' | 'warning' | 'error' | 'info'

const toneMap: Record<DialogTone, 'primary' | 'success' | 'warning' | 'error' | 'info'> = {
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
  info: 'info',
}

export const appDialogPaperSx = {
  borderRadius: `${layout.radiusDialog}px`,
  overflow: 'hidden',
  boxShadow: (theme) => `0 24px 72px ${alpha(theme.palette.primary.main, 0.16)}`,
} satisfies SxProps<Theme>

export const dialogContentSx = {
  bgcolor: (theme) => alpha(theme.palette.background.default, 0.46),
} satisfies SxProps<Theme>

type AppDialogHeaderProps = {
  title: string
  helper?: string
  icon?: ReactNode
  chipLabel?: string
  tooltip?: string
  tone?: DialogTone
  onClose?: () => void
}

export function AppDialogHeader({
  title,
  helper,
  icon,
  chipLabel,
  tooltip,
  tone = 'primary',
  onClose,
}: AppDialogHeaderProps) {
  const paletteKey = toneMap[tone]

  return (
    <DialogTitle
      sx={{
        px: { xs: 2.25, sm: 3 },
        py: 2.35,
        background: (theme) =>
          `linear-gradient(135deg, ${alpha(theme.palette[paletteKey].main, 0.12)} 0%, ${alpha(
            theme.palette.background.paper,
            0.96,
          )} 58%, ${alpha(theme.palette.secondary.main, 0.08)} 100%)`,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        {icon && (
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              color: `${paletteKey}.main`,
              bgcolor: (theme) => alpha(theme.palette[paletteKey].main, 0.12),
              boxShadow: (theme) => `inset 0 0 0 1px ${alpha(theme.palette[paletteKey].main, 0.18)}`,
              flex: '0 0 auto',
              '& svg': { fontSize: 25 },
            }}
          >
            {icon}
          </Box>
        )}

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h6" fontWeight={950} sx={{ lineHeight: 1.22 }}>
              {title}
            </Typography>
            {chipLabel && <Chip size="small" color={tone === 'primary' ? 'default' : tone} label={chipLabel} />}
            {tooltip && (
              <Tooltip title={tooltip}>
                <HelpOutlineRounded color="action" sx={{ fontSize: 18 }} />
              </Tooltip>
            )}
          </Stack>
          {helper && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.65, maxWidth: 720 }}>
              {helper}
            </Typography>
          )}
        </Box>

        {onClose && (
          <Tooltip title="Đóng">
            <IconButton aria-label="Đóng" onClick={onClose} size="small" sx={{ flex: '0 0 auto' }}>
              <CloseRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </DialogTitle>
  )
}

export function AppDialogActions({ children }: { children: ReactNode }) {
  return (
    <DialogActions
      sx={{
        px: { xs: 2.25, sm: 3 },
        py: 2,
        gap: 1,
        bgcolor: (theme) => alpha(theme.palette.background.paper, 0.94),
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      {children}
    </DialogActions>
  )
}
