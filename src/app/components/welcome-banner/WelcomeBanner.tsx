import { AuthUser } from '@/types/auth'
import { Box, Chip, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { ROLE_COLOR, ROLE_LABEL } from '@/constants/role'
import dayjs from '@/lib/dayjs'
import { gradients } from '@/theme/palette'
import { layout } from '@/theme/spacing'

interface WelcomeBannerProps {
  user: AuthUser | null
}

export function WelcomeBanner({ user }: WelcomeBannerProps) {
  const today = dayjs().format('dddd, DD/MM/YYYY')
  const roleLabel = user?.role ? ROLE_LABEL[user.role] : 'Người dùng'
  const roleColor = user?.role ? ROLE_COLOR[user.role] : '#4F8EF7'

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        borderRadius: `${layout.radiusCard}px`,
        background: gradients.primary,
        color: 'common.white',
        boxShadow: '0 16px 40px rgba(79, 142, 247, 0.22)',
        px: { xs: 2.5, md: 3.5 },
        py: { xs: 2.5, md: 3 },
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 58%), linear-gradient(135deg, rgba(255,255,255,0) 58%, rgba(255,255,255,0.14) 58%, rgba(255,255,255,0.05) 100%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={{ xs: 2, md: 3 }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        sx={{ position: 'relative', zIndex: 1 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mb: 0.75,
              color: alpha('#FFFFFF', 0.78),
              fontWeight: 700,
              textTransform: 'capitalize',
            }}
          >
            {today}
          </Typography>

          <Typography
            variant="h5"
            fontWeight={800}
            sx={{
              maxWidth: 720,
              lineHeight: 1.22,
              overflowWrap: 'anywhere',
              fontSize: { xs: '1.375rem', md: '1.625rem' },
            }}
          >
            Xin chào, {user?.fullName ?? 'Người dùng'}!
          </Typography>

          <Typography
            variant="body2"
            sx={{
              mt: 1,
              maxWidth: 620,
              color: alpha('#FFFFFF', 0.82),
              lineHeight: 1.6,
            }}
          >
            Chúc bạn một ngày làm việc hiệu quả cùng hệ thống quản lý học thêm LCMS.
          </Typography>
        </Box>

        <Chip
          label={roleLabel}
          sx={{
            height: 34,
            flexShrink: 0,
            borderRadius: `${layout.radiusChip}px`,
            border: '1px solid rgba(255,255,255,0.36)',
            bgcolor: alpha(roleColor, 0.22),
            color: 'common.white',
            fontWeight: 700,
            '& .MuiChip-label': {
              px: 1.75,
            },
          }}
        />
      </Stack>
    </Box>
  )
}
