import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import LockResetRounded from '@mui/icons-material/LockResetRounded'
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded'
import SecurityRounded from '@mui/icons-material/SecurityRounded'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import MainLayout from '@/components/layout'
import { getApiErrorMessage } from '@/lib/apiError'
import { useAuthStore } from '@/stores/authStore'
import { changePassword, type ChangePasswordPayload } from './change-password.api'
import { changePasswordStyles as s } from './change-password.styles'

const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

const formSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.'),
    newPassword: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu mới.')
      .regex(PASSWORD_PATTERN, 'Mật khẩu mới chưa đáp ứng đầy đủ yêu cầu.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp.',
  })

type FormValues = z.infer<typeof formSchema>
type PasswordField = keyof FormValues

const REQUIREMENTS = [
  { label: 'Ít nhất 8 ký tự', check: (value: string) => value.length >= 8 },
  { label: 'Có ít nhất một chữ hoa', check: (value: string) => /[A-Z]/.test(value) },
  { label: 'Có ít nhất một chữ số', check: (value: string) => /\d/.test(value) },
  { label: 'Có ký tự đặc biệt @$!%*?&', check: (value: string) => /[@$!%*?&]/.test(value) },
]

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const [visible, setVisible] = useState<Record<PasswordField, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordPayload) => changePassword(values),
    onSuccess: async () => {
      logout()
      await navigate({ to: '/login', replace: true })
    },
  })

  const newPassword = useWatch({ control, name: 'newPassword' })

  const toggleVisibility = (field: PasswordField) => {
    setVisible((current) => ({ ...current, [field]: !current[field] }))
  }

  const passwordAdornment = (field: PasswordField, label: string) => (
    <InputAdornment position="end">
      <IconButton
        aria-label={`${visible[field] ? 'Ẩn' : 'Hiện'} ${label.toLowerCase()}`}
        edge="end"
        onClick={() => toggleVisibility(field)}
      >
        {visible[field] ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
      </IconButton>
    </InputAdornment>
  )

  return (
    <MainLayout>
      <Box sx={s.page}>
        <Paper elevation={0} sx={s.hero}>
          <Box sx={s.heroContent}>
            <Box sx={s.heroIcon}>
              <LockResetRounded />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={900}>
                Đổi mật khẩu
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.6, color: 'rgba(255,255,255,0.84)' }}>
                Cập nhật mật khẩu định kỳ để bảo vệ tài khoản và dữ liệu học tập.
              </Typography>
            </Box>
          </Box>
        </Paper>

        <Box sx={s.content}>
          <Paper elevation={0} sx={s.panel}>
            <Typography variant="h5" fontWeight={800}>
              Thông tin mật khẩu
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Nhập mật khẩu hiện tại trước khi thiết lập mật khẩu mới.
            </Typography>

            <Box
              component="form"
              noValidate
              sx={s.form}
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
            >
              {mutation.isError && (
                <Alert severity="error">
                  {getApiErrorMessage(mutation.error, 'Không thể đổi mật khẩu lúc này.')}
                </Alert>
              )}

              <TextField
                label="Mật khẩu hiện tại"
                type={visible.currentPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                fullWidth
                autoFocus
                error={Boolean(errors.currentPassword)}
                helperText={errors.currentPassword?.message}
                slotProps={{ input: { endAdornment: passwordAdornment('currentPassword', 'Mật khẩu hiện tại') } }}
                {...register('currentPassword')}
              />

              <TextField
                label="Mật khẩu mới"
                type={visible.newPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                fullWidth
                error={Boolean(errors.newPassword)}
                helperText={errors.newPassword?.message}
                slotProps={{ input: { endAdornment: passwordAdornment('newPassword', 'Mật khẩu mới') } }}
                {...register('newPassword')}
              />

              <TextField
                label="Xác nhận mật khẩu mới"
                type={visible.confirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                fullWidth
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword?.message}
                slotProps={{ input: { endAdornment: passwordAdornment('confirmPassword', 'Xác nhận mật khẩu mới') } }}
                {...register('confirmPassword')}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={mutation.isPending}
                startIcon={<LockResetRounded />}
                sx={s.submit}
              >
                {mutation.isPending ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </Button>
            </Box>
          </Paper>

          <Paper component="aside" elevation={0} sx={s.panel}>
            <Box display="flex" alignItems="center" gap={1.25}>
              <SecurityRounded color="primary" />
              <Typography variant="h6" fontWeight={800}>
                Yêu cầu bảo mật
              </Typography>
            </Box>

            <Box sx={s.checklist}>
              {REQUIREMENTS.map((requirement) => {
                const valid = requirement.check(newPassword)
                return (
                  <Box key={requirement.label} sx={s.checklistItem(valid)}>
                    {valid ? <CheckCircleRounded /> : <RadioButtonUncheckedRounded />}
                    <Typography variant="body2" fontWeight={valid ? 600 : 400}>
                      {requirement.label}
                    </Typography>
                  </Box>
                )
              })}
            </Box>

            <Box sx={s.notice}>
              <Typography variant="body2" fontWeight={700} color="text.primary">
                Sau khi đổi mật khẩu
              </Typography>
              <Typography variant="body2" mt={0.5}>
                Hệ thống sẽ đăng xuất các phiên đã cấp. Bạn cần đăng nhập lại bằng mật khẩu mới.
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>
    </MainLayout>
  )
}
