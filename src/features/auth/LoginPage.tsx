import { FormEvent, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { AxiosError } from 'axios'
import BrandLogo from '@/components/brand/BrandLogo'
import { ROLE_HOME_ROUTE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'
import { login } from './auth.api'
import { loginStyles as s } from './login.styles'

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Email hoặc mật khẩu không chính xác.'
  }

  if (error instanceof Error) return error.message

  return 'Không thể đăng nhập lúc này. Vui lòng thử lại.'
}

export function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.')
      return
    }

    setIsSubmitting(true)

    try {
      const data = await login({ email: email.trim(), password })
      setAuth(data.user, data.accessToken, data.refreshToken)
      await navigate({ to: ROLE_HOME_ROUTE[data.user.role] })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box sx={s.page}>
      <Box sx={s.brandPanel}>
        <Box sx={s.brandContent}>
          <Box sx={s.desktopLogo}>
            <BrandLogo variant="inverse" width={230} />
          </Box>
          <Typography variant="h5" fontWeight={700} mt={1.5}>
            Quản lý trung tâm học thêm theo từng vai trò
          </Typography>
          <Typography variant="body1" mt={2} sx={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.7 }}>
            Đăng nhập để xem dashboard, lớp học, học phí và vận hành tương ứng
            với quyền của tài khoản.
          </Typography>
        </Box>
      </Box>

      <Box sx={s.formPanel}>
        <Paper elevation={0} sx={s.formCard}>
          <Box sx={s.mobileLogo}>
            <BrandLogo width={136} />
          </Box>

          <Typography variant="h4" fontWeight={900}>
            Đăng nhập
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Sử dụng tài khoản LCMS được cấp để tiếp tục.
          </Typography>

          <Box component="form" sx={s.form} onSubmit={handleSubmit} noValidate>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              fullWidth
              required
              autoFocus
            />

            <TextField
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              fullWidth
              required
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        edge="end"
                        onClick={() => setShowPassword((value) => !value)}
                      >
                        {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Stack alignItems="flex-end">
              <Typography variant="caption" color="text.secondary">
                Sau khi đăng nhập, hệ thống tự chuyển theo role.
              </Typography>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              sx={s.submitButton}
            >
              {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  )
}
