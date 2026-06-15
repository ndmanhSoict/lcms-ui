import type { ReactNode } from 'react'
import { Box, Paper, Stack, Tooltip, Typography } from '@mui/material'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import { alpha } from '@mui/material/styles'

export function ManagementMetricCard({
  label,
  value,
  helper,
  icon,
  color,
}: {
  label: string
  value: string
  helper: string
  icon: ReactNode
  color: string
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minWidth: 0,
        p: 2.25,
        borderRadius: 3.5,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
        '&:before': {
          content: '""',
          position: 'absolute',
          inset: '0 auto 0 0',
          width: 4,
          bgcolor: color,
        },
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: alpha(color, 0.28),
          boxShadow: `0 18px 42px ${alpha(color, 0.12)}`,
        },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
        <Box
          sx={{
            width: 42,
            height: 42,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2.5,
            color,
            bgcolor: alpha(color, 0.11),
            '& svg': { fontSize: 22 },
          }}
        >
          {icon}
        </Box>
        <Tooltip title={helper} arrow>
          <InfoOutlined sx={{ fontSize: 17, color: 'text.disabled', cursor: 'help' }} />
        </Tooltip>
      </Stack>
      <Typography variant="h5" fontWeight={950} mt={1.5} letterSpacing="-.02em">
        {value}
      </Typography>
      <Typography variant="body2" fontWeight={850} mt={0.5}>
        {label}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Paper>
  )
}
