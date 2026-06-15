import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import LockOutlined from '@mui/icons-material/LockOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined'
import SaveOutlined from '@mui/icons-material/SaveOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { getBranchSettings, updateBranchSettings } from './branch-settings.api'
import { branchSettingsStyles as s } from './branch-settings.styles'
import type { BranchSettings, BranchSettingsForm, SessionSlot } from './types'

const EMPTY_FORM: BranchSettingsForm = {
  name: '',
  address: '',
  phone: '',
  email: '',
  timezone: 'Asia/Ho_Chi_Minh',
  defaultFeePerSession: '',
  defaultSessionSlots: [],
}

const TIMEZONES = [
  { value: 'Asia/Ho_Chi_Minh', label: 'Việt Nam (GMT+7)' },
  { value: 'Asia/Bangkok', label: 'Bangkok (GMT+7)' },
  { value: 'Asia/Singapore', label: 'Singapore (GMT+8)' },
  { value: 'UTC', label: 'UTC (GMT+0)' },
]

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function toForm(branch: BranchSettings): BranchSettingsForm {
  return {
    name: branch.name,
    address: branch.address,
    phone: branch.phone,
    email: branch.email,
    timezone: branch.timezone || 'Asia/Ho_Chi_Minh',
    defaultFeePerSession:
      branch.defaultFeePerSession === null ? '' : String(branch.defaultFeePerSession),
    defaultSessionSlots: branch.defaultSessionSlots.map((slot) => ({ ...slot })),
  }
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

export function BranchSettingsPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const branchId = user?.branchId
  const [draft, setDraft] = useState<BranchSettingsForm | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const settingsQuery = useQuery({
    queryKey: ['branch-settings', branchId],
    queryFn: () => getBranchSettings(branchId!),
    enabled: Boolean(branchId),
  })

  const savedForm = useMemo(
    () => (settingsQuery.data ? toForm(settingsQuery.data) : EMPTY_FORM),
    [settingsQuery.data],
  )
  const form = draft ?? savedForm
  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedForm)

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!branchId) throw new Error('Tài khoản chưa được gắn với cơ sở.')
      return updateBranchSettings(branchId, form)
    },
    onSuccess: async (branch) => {
      queryClient.setQueryData(['branch-settings', branchId], branch)
      setDraft(null)
      setFormError(null)
      setSuccessMessage('Thông tin cơ sở đã được cập nhật.')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['branch-settings', branchId] }),
        queryClient.invalidateQueries({ queryKey: ['branches', branchId] }),
        queryClient.invalidateQueries({ queryKey: ['branches'] }),
      ])
    },
    onError: (error) => {
      setSuccessMessage(null)
      setFormError(getErrorMessage(error))
    },
  })

  const handleChange = <K extends keyof BranchSettingsForm>(
    field: K,
    value: BranchSettingsForm[K],
  ) => {
    setSuccessMessage(null)
    setFormError(null)
    setDraft((current) => ({ ...(current ?? savedForm), [field]: value }))
  }

  const updateSlot = (index: number, field: keyof SessionSlot, value: string) => {
    const slots = form.defaultSessionSlots.map((slot, slotIndex) =>
      slotIndex === index ? { ...slot, [field]: value } : slot,
    )
    handleChange('defaultSessionSlots', slots)
  }

  const addSlot = () => {
    handleChange('defaultSessionSlots', [
      ...form.defaultSessionSlots,
      { name: '', startTime: '07:00', endTime: '09:00' },
    ])
  }

  const removeSlot = (index: number) => {
    handleChange(
      'defaultSessionSlots',
      form.defaultSessionSlots.filter((_, slotIndex) => slotIndex !== index),
    )
  }

  const validateForm = () => {
    if (!form.name.trim()) return 'Vui lòng nhập tên cơ sở.'
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Email liên hệ không hợp lệ.'
    }
    if (
      form.defaultFeePerSession.trim() &&
      (!Number.isFinite(Number(form.defaultFeePerSession)) ||
        Number(form.defaultFeePerSession) < 0)
    ) {
      return 'Học phí mặc định phải là số không âm.'
    }
    for (const slot of form.defaultSessionSlots) {
      if (!slot.name.trim()) return 'Vui lòng nhập tên cho tất cả ca học.'
      if (!slot.startTime || !slot.endTime || slot.startTime >= slot.endTime) {
        return `Thời gian của ca "${slot.name.trim()}" chưa hợp lệ.`
      }
    }
    return null
  }

  const handleSubmit = () => {
    const error = validateForm()
    if (error) {
      setFormError(error)
      return
    }
    updateMutation.mutate()
  }

  const handleReset = () => {
    setDraft(null)
    setFormError(null)
    setSuccessMessage(null)
  }

  if (!branchId) {
    return <Alert severity="warning">Tài khoản chủ cơ sở chưa được gắn với cơ sở nào.</Alert>
  }

  if (settingsQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (settingsQuery.isError) {
    return <Alert severity="error">{getErrorMessage(settingsQuery.error)}</Alert>
  }

  const branch = settingsQuery.data
  if (!branch) return <Alert severity="warning">Không tìm thấy thông tin cơ sở.</Alert>

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center" minWidth={0}>
            <Box sx={s.heroIcon}>
              <ApartmentOutlined />
            </Box>
            <Box minWidth={0}>
              <Typography variant="overline" fontWeight={900} sx={{ opacity: 0.85 }}>
                Thông tin cơ sở
              </Typography>
              <Typography variant="h4" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                {form.name || branch.name}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.86 }}>
                Cập nhật thông tin liên hệ và các thiết lập mặc định phục vụ vận hành.
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={branch.code || 'Chưa có mã'} sx={s.heroChip} />
            <Chip
              label={branch.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
              sx={s.heroChip}
            />
          </Stack>
        </Box>
      </Paper>

      {successMessage && <Alert severity="success">{successMessage}</Alert>}
      {formError && <Alert severity="error">{formError}</Alert>}

      <Box sx={s.contentGrid}>
        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelHeader}>
              <Box sx={s.titleRow}>
                <Box sx={s.titleIcon('#4F8EF7')}>
                  <ApartmentOutlined />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={950}>
                    Hồ sơ cơ sở
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Những thông tin được hiển thị cho học viên, phụ huynh và nhân sự.
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={s.formGrid}>
              <TextField
                label="Tên cơ sở"
                value={form.name}
                onChange={(event) => handleChange('name', event.target.value)}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ApartmentOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Số điện thoại"
                value={form.phone}
                onChange={(event) => handleChange('phone', event.target.value)}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Email liên hệ"
                type="email"
                value={form.email}
                onChange={(event) => handleChange('email', event.target.value)}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                select
                label="Múi giờ"
                value={form.timezone}
                onChange={(event) => handleChange('timezone', event.target.value)}
                fullWidth
                helperText="Dùng để hiển thị lịch học và thời gian vận hành."
              >
                {TIMEZONES.map((timezone) => (
                  <MenuItem key={timezone.value} value={timezone.value}>
                    {timezone.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Địa chỉ"
                value={form.address}
                onChange={(event) => handleChange('address', event.target.value)}
                multiline
                minRows={3}
                fullWidth
                sx={s.fullRow}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOnOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelHeader}>
              <Box sx={s.titleRow}>
                <Box sx={s.titleIcon('#7C3AED')}>
                  <ScheduleOutlined />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={950}>
                    Cấu hình vận hành mặc định
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Giá trị gợi ý khi tạo lớp, lịch học và các nghiệp vụ mới.
                  </Typography>
                </Box>
              </Box>
            </Box>

            <TextField
              label="Học phí mặc định mỗi buổi"
              type="number"
              value={form.defaultFeePerSession}
              onChange={(event) => handleChange('defaultFeePerSession', event.target.value)}
              inputProps={{ min: 0, step: 1000 }}
              fullWidth
              helperText="Có thể để trống nếu cơ sở chưa áp dụng mức học phí mặc định."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PaymentsOutlined fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: <InputAdornment position="end">đ</InputAdornment>,
              }}
            />

            <Stack direction="row" alignItems="center" justifyContent="space-between" mt={3} mb={1.5}>
              <Box>
                <Typography variant="subtitle2" fontWeight={900}>
                  Ca học mặc định
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tối đa 20 ca; giờ kết thúc phải sau giờ bắt đầu.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<AddRounded />}
                onClick={addSlot}
                disabled={form.defaultSessionSlots.length >= 20}
              >
                Thêm ca
              </Button>
            </Stack>

            {form.defaultSessionSlots.length ? (
              <Box sx={s.slotList}>
                {form.defaultSessionSlots.map((slot, index) => (
                  <Box key={index} sx={s.slotRow}>
                    <TextField
                      label="Tên ca"
                      size="small"
                      value={slot.name}
                      onChange={(event) => updateSlot(index, 'name', event.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Bắt đầu"
                      type="time"
                      size="small"
                      value={slot.startTime}
                      onChange={(event) => updateSlot(index, 'startTime', event.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                      label="Kết thúc"
                      type="time"
                      size="small"
                      value={slot.endTime}
                      onChange={(event) => updateSlot(index, 'endTime', event.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                    <Tooltip title="Xóa ca học">
                      <IconButton
                        color="error"
                        aria-label={`Xóa ca học ${index + 1}`}
                        onClick={() => removeSlot(index)}
                      >
                        <DeleteOutlineRounded />
                      </IconButton>
                    </Tooltip>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={s.emptySlots}>
                <ScheduleOutlined color="disabled" />
                <Typography variant="body2" fontWeight={850} mt={0.75}>
                  Chưa thiết lập ca học mặc định
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Bạn vẫn có thể nhập thời gian riêng khi tạo lịch học.
                </Typography>
              </Box>
            )}
          </Paper>
        </Stack>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.titleRow}>
              <Box sx={s.titleIcon('#F59E0B')}>
                <LockOutlined />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={950}>
                  Thông tin do hệ thống quản lý
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Chủ cơ sở không thể tự thay đổi các trường này.
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.25} mt={2}>
              <Box sx={s.lockedItem}>
                <Typography variant="caption" color="text.secondary" fontWeight={800}>
                  Mã cơ sở
                </Typography>
                <Typography fontWeight={950}>{branch.code || '-'}</Typography>
              </Box>
              <Box sx={s.lockedItem}>
                <Typography variant="caption" color="text.secondary" fontWeight={800}>
                  Trạng thái
                </Typography>
                <Typography fontWeight={950}>
                  {branch.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                </Typography>
              </Box>
              <Box sx={s.lockedItem}>
                <Typography variant="caption" color="text.secondary" fontWeight={800}>
                  Cập nhật gần nhất
                </Typography>
                <Typography fontWeight={950}>{formatDateTime(branch.updatedAt)}</Typography>
              </Box>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.titleRow}>
              <Box sx={s.titleIcon('#10B981')}>
                <SettingsOutlined />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={950}>
                  Lưu cấu hình
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Thay đổi có hiệu lực ngay sau khi lưu.
                </Typography>
              </Box>
            </Box>

            <Box sx={s.saveBar} mt={2}>
              <Box>
                <Typography variant="body2" fontWeight={900}>
                  {hasChanges ? 'Có thay đổi chưa lưu' : 'Thông tin đang đồng bộ'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Kiểm tra lại thông tin trước khi xác nhận.
                </Typography>
              </Box>
              <Stack spacing={1}>
                <Button
                  variant="outlined"
                  startIcon={<RestartAltOutlined />}
                  onClick={handleReset}
                  disabled={!hasChanges || updateMutation.isPending}
                >
                  Hoàn tác
                </Button>
                <Button
                  variant="contained"
                  startIcon={
                    updateMutation.isPending ? (
                      <CircularProgress color="inherit" size={16} />
                    ) : (
                      <SaveOutlined />
                    )
                  }
                  onClick={handleSubmit}
                  disabled={!hasChanges || updateMutation.isPending}
                >
                  {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
