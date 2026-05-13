import { Box, Chip, Stack, Typography } from '@mui/material'
import { ROLE_COLOR, ROLE_LABEL } from '@/constants/role'
import dayjs from '@/lib/dayjs'
import type { AuthUser } from '@/types/auth'
import { welcomeBannerStyles as s } from './welcome-banner.styles'

interface WelcomeBannerProps {
  user: AuthUser | null
}

export function WelcomeBanner({ user }: WelcomeBannerProps) {
  const today = dayjs().format('dddd, DD/MM/YYYY')
  const roleLabel = user?.role ? ROLE_LABEL[user.role] : 'Người dùng'
  const roleColor = user?.role ? ROLE_COLOR[user.role] : '#4F8EF7'

  return (
    <Box sx={s.root}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={{ xs: 2, md: 3 }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        sx={s.content}
      >
        <Box sx={s.textGroup}>
          <Typography variant="caption" sx={s.date}>
            {today}
          </Typography>

          <Typography variant="h5" fontWeight={800} sx={s.title}>
            Xin chào, {user?.fullName ?? 'Người dùng'}!
          </Typography>

          <Typography variant="body2" sx={s.description}>
            Chúc bạn một ngày làm việc hiệu quả cùng hệ thống quản lý học thêm LCMS.
          </Typography>
        </Box>

        <Chip label={roleLabel} sx={s.roleChip(roleColor)} />
      </Stack>
    </Box>
  )
}
