import type { ReactNode } from 'react'
import { keyframes } from '@emotion/react'
import { Box, Chip, Stack, Typography } from '@mui/material'
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded'

const float = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) rotate(10deg); }
  50% { transform: translate3d(0, -9px, 0) rotate(14deg); }
`

const pulse = keyframes`
  0%, 100% { opacity: .42; transform: scale(.92); }
  50% { opacity: .78; transform: scale(1.06); }
`

export function ManagementHero({
  eyebrow,
  title,
  helper,
  icon,
  action,
  badges,
  colors = ['#2563EB', '#7C3AED'],
}: {
  eyebrow: string
  title: string
  helper: string
  icon: ReactNode
  action?: ReactNode
  badges?: string[]
  colors?: [string, string]
}) {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        isolation: 'isolate',
        p: { xs: 2.5, md: 3.25 },
        borderRadius: 4,
        color: 'common.white',
        background: `linear-gradient(132deg, ${colors[0]} 0%, ${colors[1]} 100%)`,
        boxShadow: `0 22px 62px ${colors[0]}2B`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          zIndex: -1,
          width: 310,
          height: 310,
          borderRadius: '50%',
          right: -95,
          top: -170,
          background: 'radial-gradient(circle, rgba(255,255,255,.34), rgba(255,255,255,0) 70%)',
          animation: `${pulse} 5.5s ease-in-out infinite`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          zIndex: -1,
          width: 96,
          height: 96,
          right: { xs: 10, md: 54 },
          bottom: -42,
          borderRadius: 4,
          border: '1px solid rgba(255,255,255,.2)',
          bgcolor: 'rgba(255,255,255,.08)',
          animation: `${float} 4.8s ease-in-out infinite`,
        }}
      />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={2.5}
      >
        <Stack direction="row" spacing={1.75} alignItems="flex-start" minWidth={0}>
          <Box
            sx={{
              width: 50,
              height: 50,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 3,
              flexShrink: 0,
              bgcolor: 'rgba(255,255,255,.14)',
              border: '1px solid rgba(255,255,255,.22)',
              backdropFilter: 'blur(12px)',
              '& svg': { fontSize: 28 },
            }}
          >
            {icon}
          </Box>
          <Box minWidth={0}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <AutoAwesomeRounded sx={{ fontSize: 15, color: 'rgba(255,255,255,.72)' }} />
              <Typography
                variant="overline"
                sx={{ color: 'rgba(255,255,255,.72)', fontWeight: 900, letterSpacing: '.11em' }}
              >
                {eyebrow}
              </Typography>
            </Stack>
            <Typography variant="h4" fontWeight={950} letterSpacing="-.028em">
              {title}
            </Typography>
            <Typography
              variant="body2"
              sx={{ mt: 0.75, maxWidth: 760, color: 'rgba(255,255,255,.8)', lineHeight: 1.65 }}
            >
              {helper}
            </Typography>
            {badges?.length ? (
              <Stack direction="row" spacing={1} mt={1.75} flexWrap="wrap" useFlexGap>
                {badges.map((badge) => (
                  <Chip
                    key={badge}
                    size="small"
                    label={badge}
                    sx={{
                      color: 'common.white',
                      bgcolor: 'rgba(255,255,255,.12)',
                      border: '1px solid rgba(255,255,255,.16)',
                      fontWeight: 750,
                    }}
                  />
                ))}
              </Stack>
            ) : null}
          </Box>
        </Stack>
        {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
      </Stack>
    </Box>
  )
}
