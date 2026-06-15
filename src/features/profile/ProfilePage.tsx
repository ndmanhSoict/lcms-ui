import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import CakeOutlined from '@mui/icons-material/CakeOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import HelpOutlineOutlined from '@mui/icons-material/HelpOutlineOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import PhoneIphoneOutlined from '@mui/icons-material/PhoneIphoneOutlined'
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined'
import SaveOutlined from '@mui/icons-material/SaveOutlined'
import ShieldOutlined from '@mui/icons-material/ShieldOutlined'
import TransgenderOutlined from '@mui/icons-material/TransgenderOutlined'
import UpdateOutlined from '@mui/icons-material/UpdateOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { getMyProfile, updateMyProfile } from './profile.api'
import { profileStyles as s } from './profile.styles'
import type { ProfileFormValues, ProfileUser } from './types'

const EMPTY_FORM: ProfileFormValues = {
  fullName: '',
  phone: '',
  avatarUrl: '',
  dateOfBirth: '',
  gender: '',
}

const ROLE_LABELS: Record<string, string> = {
  SYSTEM_OWNER: 'Quản trị hệ thống',
  BRANCH_OWNER: 'Chủ cơ sở',
  STAFF: 'Nhân viên',
  TEACHER: 'Giáo viên',
  STUDENT: 'Học sinh',
  PARENT: 'Phụ huynh',
}

const GENDER_LABELS = {
  male: 'Nam',
  female: 'Nữ',
  other: 'Khác',
  '': 'Chưa chọn',
} as const

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function toForm(profile: ProfileUser): ProfileFormValues {
  return {
    fullName: profile.fullName,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatDateTime(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function ProfilePage() {
  const queryClient = useQueryClient()
  const updateAuthUser = useAuthStore((state) => state.updateUser)
  const [form, setForm] = useState<ProfileFormValues>(EMPTY_FORM)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const profileQuery = useQuery({
    queryKey: ['users', 'me'],
    queryFn: getMyProfile,
  })

  useEffect(() => {
    if (profileQuery.data) {
      setForm(toForm(profileQuery.data))
      setFormError(null)
    }
  }, [profileQuery.data])

  const savedForm = useMemo(
    () => (profileQuery.data ? toForm(profileQuery.data) : EMPTY_FORM),
    [profileQuery.data],
  )
  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedForm)

  const updateMutation = useMutation({
    mutationFn: () => updateMyProfile(form),
    onSuccess: async (profile) => {
      updateAuthUser({ fullName: profile.fullName })
      setForm(toForm(profile))
      setFormError(null)
      setSuccessMessage('Hồ sơ cá nhân đã được cập nhật.')
      await queryClient.invalidateQueries({ queryKey: ['users', 'me'] })
    },
    onError: (error) => {
      setSuccessMessage(null)
      setFormError(getErrorMessage(error))
    },
  })

  const handleChange = <K extends keyof ProfileFormValues>(field: K, value: ProfileFormValues[K]) => {
    setSuccessMessage(null)
    setFormError(null)
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleReset = () => {
    setForm(savedForm)
    setFormError(null)
    setSuccessMessage(null)
  }

  const handleSubmit = () => {
    const fullName = form.fullName.trim()
    if (!fullName) {
      setFormError('Vui lòng nhập họ tên hiển thị.')
      return
    }
    updateMutation.mutate()
  }

  if (profileQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (profileQuery.isError) {
    return <Alert severity="error">{getErrorMessage(profileQuery.error)}</Alert>
  }

  const profile = profileQuery.data
  if (!profile) return <Alert severity="warning">Không tìm thấy hồ sơ cá nhân.</Alert>

  const infoItems = [
    {
      label: 'Email đăng nhập',
      value: profile.email || 'Chưa có email',
      icon: EmailOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Mã người dùng',
      value: profile.userCode || 'Chưa cấp mã',
      icon: BadgeOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Vai trò',
      value: ROLE_LABELS[profile.role] ?? profile.role,
      icon: ShieldOutlined,
      color: '#7C3AED',
    },
    {
      label: 'Cập nhật gần nhất',
      value: formatDateTime(profile.updatedAt),
      icon: UpdateOutlined,
      color: '#10B981',
    },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center" minWidth={0}>
            <Box sx={s.avatarWrap}>
              <Avatar src={form.avatarUrl || undefined} sx={s.avatar}>
                {initials(form.fullName || profile.fullName)}
              </Avatar>
            </Box>
            <Box minWidth={0}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip icon={<ManageAccountsOutlined />} label="Hồ sơ cá nhân" sx={s.heroChip} />
                <Tooltip title="Thông tin này dùng để hiển thị trong hệ thống, thông báo và các màn hình nghiệp vụ liên quan.">
                  <HelpOutlineOutlined sx={{ color: 'rgba(255,255,255,0.9)', fontSize: 20 }} />
                </Tooltip>
              </Stack>
              <Typography variant="h3" sx={s.heroTitle}>
                {form.fullName || profile.fullName}
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Quản lý thông tin liên hệ, ảnh đại diện và dữ liệu cá nhân cơ bản của tài khoản đang đăng nhập.
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<CheckCircleOutlineOutlined />}
            label={profile.isActive ? 'Tài khoản đang hoạt động' : 'Tài khoản tạm dừng'}
            sx={s.heroChip}
          />
        </Box>
      </Paper>

      {successMessage && <Alert severity="success">{successMessage}</Alert>}
      {formError && <Alert severity="error">{formError}</Alert>}

      <Box sx={s.contentGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Box sx={s.panelTitle}>
            <Box sx={s.titleWithIcon('#4F8EF7')}>
              <Box sx={s.iconBox('#4F8EF7')}>
                <PersonOutlineOutlined />
              </Box>
              <Box minWidth={0}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Typography variant="subtitle1" fontWeight={950}>
                    Thông tin có thể chỉnh sửa
                  </Typography>
                  <Tooltip title="Email, vai trò và cơ sở được quản lý bởi trung tâm để bảo toàn phân quyền.">
                    <HelpOutlineOutlined color="action" sx={{ fontSize: 18 }} />
                  </Tooltip>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Cập nhật các trường hiển thị với giáo viên, học sinh, phụ huynh và nhân viên.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box component="form" sx={s.formGrid} onSubmit={(event) => event.preventDefault()}>
            <TextField
              label="Họ tên hiển thị"
              value={form.fullName}
              onChange={(event) => handleChange('fullName', event.target.value)}
              helperText="Tên này xuất hiện ở header, tin nhắn, thông báo và hồ sơ nghiệp vụ."
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AccountCircleOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Số điện thoại"
              value={form.phone}
              onChange={(event) => handleChange('phone', event.target.value)}
              helperText="Dùng số đang liên hệ thường xuyên để trung tâm hỗ trợ khi cần."
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIphoneOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Ngày sinh"
              type="date"
              value={form.dateOfBirth}
              onChange={(event) => handleChange('dateOfBirth', event.target.value)}
              helperText="Thông tin ngày sinh giúp hồ sơ cá nhân đầy đủ hơn."
              InputLabelProps={{ shrink: true }}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CakeOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Giới tính"
              value={form.gender}
              onChange={(event) => handleChange('gender', event.target.value as ProfileFormValues['gender'])}
              helperText="Có thể để trống nếu bạn chưa muốn cập nhật."
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <TransgenderOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="">Chưa chọn</MenuItem>
              <MenuItem value="male">Nam</MenuItem>
              <MenuItem value="female">Nữ</MenuItem>
              <MenuItem value="other">Khác</MenuItem>
            </TextField>
            <TextField
              label="Ảnh đại diện"
              value={form.avatarUrl}
              onChange={(event) => handleChange('avatarUrl', event.target.value)}
              helperText="Dán liên kết ảnh hợp lệ để thay ảnh đại diện hiển thị trong hệ thống."
              fullWidth
              sx={s.fullRow}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <ImageOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Box sx={s.saveBar}>
            <Box>
              <Typography variant="body2" fontWeight={900}>
                {hasChanges ? 'Bạn có thay đổi chưa lưu' : 'Hồ sơ đang đồng bộ'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Kiểm tra lại thông tin trước khi lưu để các màn hình khác hiển thị chính xác.
              </Typography>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button
                variant="outlined"
                startIcon={<RestartAltOutlined />}
                onClick={handleReset}
                disabled={!hasChanges || updateMutation.isPending}
              >
                Hoàn tác
              </Button>
              <Tooltip title={hasChanges ? 'Lưu hồ sơ cá nhân' : 'Chưa có thay đổi mới'}>
                <span>
                  <Button
                    variant="contained"
                    startIcon={updateMutation.isPending ? <CircularProgress color="inherit" size={16} /> : <SaveOutlined />}
                    onClick={handleSubmit}
                    disabled={!hasChanges || updateMutation.isPending}
                  >
                    {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </Button>
                </span>
              </Tooltip>
            </Stack>
          </Box>
        </Paper>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon('#7C3AED')}>
                <Box sx={s.iconBox('#7C3AED')}>
                  <ShieldOutlined />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={950}>
                    Thông tin tài khoản
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Các trường nhận diện và phân quyền hiện tại.
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={s.infoList}>
              {infoItems.map((item) => {
                const Icon = item.icon
                return (
                  <Box key={item.label} sx={s.infoItem(item.color)}>
                    <Box sx={s.iconBox(item.color)}>
                      <Icon />
                    </Box>
                    <Box minWidth={0}>
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>
                        {item.label}
                      </Typography>
                      <Typography variant="body2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                        {item.value}
                      </Typography>
                    </Box>
                  </Box>
                )
              })}
            </Box>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon('#10B981')}>
                <Box sx={s.iconBox('#10B981')}>
                  <ManageAccountsOutlined />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={950}>
                    Xem nhanh hồ sơ
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Bản xem trước sau khi bạn nhập thông tin mới.
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar src={form.avatarUrl || undefined} sx={{ width: 58, height: 58, bgcolor: 'primary.main', fontWeight: 950 }}>
                {initials(form.fullName || profile.fullName)}
              </Avatar>
              <Box minWidth={0}>
                <Typography variant="subtitle1" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                  {form.fullName || profile.fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                  {form.phone || 'Chưa cập nhật số điện thoại'}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip size="small" label={GENDER_LABELS[form.gender]} />
              <Chip size="small" color={profile.isActive ? 'success' : 'default'} label={profile.isActive ? 'Đang hoạt động' : 'Tạm dừng'} />
              <Chip size="small" label={formatDateTime(profile.createdAt)} />
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
