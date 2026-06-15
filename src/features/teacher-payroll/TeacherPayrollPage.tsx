import { useMemo, useState } from 'react'
import type { ElementType } from 'react'
import { keyframes } from '@emotion/react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CalculateOutlined from '@mui/icons-material/CalculateOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import PaidOutlined from '@mui/icons-material/PaidOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PriceCheckOutlined from '@mui/icons-material/PriceCheckOutlined'
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import {
  calculateTeacherSalary,
  getPayrollTeachers,
  getTeacherSalaryOverview,
} from './teacher-payroll.api'
import type { PayrollTeacher, TeacherSalaryResult } from './types'

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})
const numberFormatter = new Intl.NumberFormat('vi-VN')

const shimmer = keyframes`
  0% { transform: translateX(-110%); }
  100% { transform: translateX(110%); }
`

const floatIcon = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
`

function currentPeriod() {
  return new Date().toISOString().slice(0, 7)
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatDate(value?: string) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function formatDateTime(value?: string) {
  if (!value) return 'Chưa có dữ liệu'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa có dữ liệu'
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatBillingPeriod(value: string) {
  const [year, month] = value.split('-')
  return year && month ? `Tháng ${Number(month)}/${year}` : 'Chưa chọn kỳ'
}

function toNumber(value: string) {
  const parsed = Number(value || 0)
  return Number.isFinite(parsed) ? parsed : 0
}

function attendanceLabel(value: string) {
  return value === 'submitted' ? 'Đã nộp điểm danh' : 'Chờ điểm danh'
}

function sessionStatusLabel(value: string) {
  if (value === 'completed') return 'Hoàn tất'
  if (value === 'cancelled') return 'Đã hủy'
  return 'Đã lên lịch'
}

function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  color,
  tooltip,
}: {
  label: string
  value: string
  helper: string
  icon: ElementType
  color: string
  tooltip: string
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: 2.25,
        border: '1px solid',
        borderColor: alpha(color, 0.22),
        borderRadius: 2,
        bgcolor: 'background.paper',
        transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 'auto -35% 0 -35%',
          height: 3,
          background: `linear-gradient(90deg, transparent, ${alpha(color, 0.7)}, transparent)`,
          transform: 'translateX(-110%)',
        },
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: `0 18px 42px ${alpha(color, 0.16)}`,
          borderColor: alpha(color, 0.38),
        },
        '&:hover::after': {
          animation: `${shimmer} 850ms ease`,
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Stack direction="row" alignItems="center" spacing={1.25} minWidth={0}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2,
              bgcolor: alpha(color, 0.12),
              color,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Icon fontSize="small" />
          </Box>
          <Typography variant="body2" color="text.secondary" fontWeight={850} noWrap>
            {label}
          </Typography>
        </Stack>
        <Tooltip title={tooltip}>
          <InfoOutlined sx={{ fontSize: 18, color: 'text.disabled', flexShrink: 0 }} />
        </Tooltip>
      </Stack>
      <Typography variant="h5" fontWeight={950} mt={1.35} sx={{ overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Paper>
  )
}

function EmptyState({
  icon: Icon,
  title,
  helper,
}: {
  icon: ElementType
  title: string
  helper: string
}) {
  return (
    <Box
      sx={{
        py: 5,
        px: 2,
        textAlign: 'center',
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.default',
      }}
    >
      <Box
        sx={{
          width: 54,
          height: 54,
          mx: 'auto',
          mb: 1.25,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          bgcolor: alpha('#4F8EF7', 0.1),
          color: '#4F8EF7',
        }}
      >
        <Icon />
      </Box>
      <Typography variant="subtitle2" fontWeight={950}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 520, mx: 'auto' }}>
        {helper}
      </Typography>
    </Box>
  )
}

export function TeacherPayrollPage({ self = false }: { self?: boolean }) {
  const [teacherId, setTeacherId] = useState('')
  const [billingPeriod, setBillingPeriod] = useState(currentPeriod())
  const [ratePerSession, setRatePerSession] = useState('200000')
  const [bonusAmount, setBonusAmount] = useState('0')
  const [deductionAmount, setDeductionAmount] = useState('0')
  const [result, setResult] = useState<TeacherSalaryResult | null>(null)

  const teachersQuery = useQuery({
    queryKey: ['teacher-payroll', 'teachers'],
    queryFn: getPayrollTeachers,
    enabled: !self,
  })

  const selectedTeacher = useMemo(
    () => teachersQuery.data?.find((teacher) => teacher.id === teacherId) ?? null,
    [teacherId, teachersQuery.data],
  )

  const overviewQuery = useQuery({
    queryKey: ['teacher-payroll', 'overview', self, teacherId, billingPeriod],
    queryFn: () => getTeacherSalaryOverview({ teacherId, billingPeriod, self }),
    enabled: Boolean(billingPeriod) && (self || Boolean(teacherId)),
  })

  const calculateMutation = useMutation({
    mutationFn: () =>
      calculateTeacherSalary({
        teacherId,
        billingPeriod,
        ratePerSession: toNumber(ratePerSession),
        bonusAmount: toNumber(bonusAmount),
        deductionAmount: toNumber(deductionAmount),
        self,
      }),
    onSuccess: setResult,
  })

  const overview = overviewQuery.data
  const rate = toNumber(ratePerSession)
  const bonus = toNumber(bonusAmount)
  const deduction = toNumber(deductionAmount)
  const previewBase = (overview?.payableSessionCount ?? 0) * rate
  const previewTotal = Math.max(0, previewBase + bonus - deduction)
  const displayedTotal = result?.totalAmount ?? previewTotal
  const displayedSessionCount = result?.sessionCount ?? overview?.payableSessionCount ?? 0
  const displayedBase = result?.baseAmount ?? previewBase
  const sourceSummary =
    result?.classSummary ??
    overview?.classSummary.map((row) => ({ ...row, amount: row.sessions * rate })) ??
    []

  const metrics = [
    {
      label: result ? 'Tổng lương' : 'Tạm tính',
      value: formatCurrency(displayedTotal),
      helper: `${formatNumber(displayedSessionCount)} buổi x ${formatCurrency(rate)}`,
      icon: PriceCheckOutlined,
      color: '#10B981',
      tooltip: 'Tổng tiền sau khi cộng thưởng và trừ khấu trừ.',
    },
    {
      label: 'Lương buổi dạy',
      value: formatCurrency(displayedBase),
      helper: 'Chỉ tính buổi đã hoàn tất hoặc đã nộp điểm danh',
      icon: EventAvailableOutlined,
      color: '#4F8EF7',
      tooltip: 'Số buổi đủ điều kiện nhân với đơn giá mỗi buổi.',
    },
    {
      label: 'Còn chờ xử lý',
      value: formatNumber(overview?.pendingAttendanceCount ?? 0),
      helper: 'buổi chưa nộp điểm danh trong kỳ',
      icon: WarningAmberOutlined,
      color: '#F59E0B',
      tooltip: 'Các buổi này chưa được tính vào lương cho đến khi hoàn tất điểm danh.',
    },
    {
      label: 'Phạm vi lớp',
      value: formatNumber(overview?.classCount ?? sourceSummary.length),
      helper: `${formatCurrency(bonus)} thưởng · ${formatCurrency(deduction)} khấu trừ`,
      icon: SchoolOutlined,
      color: '#EF4444',
      tooltip: 'Số lớp có buổi dạy được tính trong kỳ lương đã chọn.',
    },
  ]

  const canCalculate = (self || Boolean(teacherId)) && Boolean(billingPeriod) && !calculateMutation.isPending

  const resetAdjustments = () => {
    setRatePerSession(String(overview?.defaultRatePerSession || 200000))
    setBonusAmount('0')
    setDeductionAmount('0')
    setResult(null)
  }

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 } }}>
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          p: { xs: 2.5, md: 3 },
          borderRadius: 2,
          color: 'common.white',
          background: 'linear-gradient(135deg, #0EA5E9 0%, #10B981 48%, #F59E0B 100%)',
          boxShadow: '0 24px 60px rgba(16, 185, 129, 0.22)',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.24), rgba(255,255,255,0) 54%), repeating-linear-gradient(135deg, rgba(255,255,255,0.13) 0 1px, transparent 1px 18px)',
            pointerEvents: 'none',
          },
        }}
      >
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', lg: 'center' }}
          gap={3}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box minWidth={0}>
            <Chip
              icon={<AutoAwesomeOutlined />}
              label={self ? 'Lương của tôi' : 'Lương giáo viên'}
              sx={{
                bgcolor: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: 'common.white',
                fontWeight: 900,
                '& .MuiChip-icon': { color: 'common.white' },
              }}
            />
            <Typography variant="h4" fontWeight={950} mt={1.5} sx={{ lineHeight: 1.18 }}>
              Tính lương theo buổi dạy
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'rgba(255,255,255,0.86)', mt: 1, maxWidth: 760, lineHeight: 1.7 }}
            >
              API tự lấy các buổi đã hoàn tất hoặc đã nộp điểm danh trong kỳ, sau đó nhân đơn giá
              và áp dụng thưởng, khấu trừ để ra bảng lương dễ đối soát.
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
              <Chip label="Theo kỳ tháng" sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: 'white' }} />
              <Chip label="Dựa trên điểm danh" sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: 'white' }} />
              <Chip label="Tổng hợp theo lớp" sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: 'white' }} />
            </Stack>
          </Box>

          <Paper
            elevation={0}
            sx={{
              minWidth: { xs: 'auto', lg: 320 },
              p: 2,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'common.white',
              backdropFilter: 'blur(14px)',
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  borderRadius: 2,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(255,255,255,0.2)',
                  animation: `${floatIcon} 5.5s ease-in-out infinite`,
                }}
              >
                <AccountBalanceWalletOutlined sx={{ fontSize: 34 }} />
              </Box>
              <Box minWidth={0}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                  {formatBillingPeriod(billingPeriod)}
                </Typography>
                <Typography variant="h5" fontWeight={950}>
                  {formatCurrency(previewTotal)}
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.22)' }} />
            <Stack direction="row" justifyContent="space-between" gap={1}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                Buổi đủ điều kiện
              </Typography>
              <Typography variant="body2" fontWeight={950}>
                {overviewQuery.isLoading ? '...' : formatNumber(overview?.payableSessionCount ?? 0)}
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between" gap={1} mt={0.75}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                Cập nhật
              </Typography>
              <Typography variant="body2" fontWeight={850}>
                {formatDateTime(overview?.generatedAt)}
              </Typography>
            </Stack>
          </Paper>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ p: 2.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={1.5} mb={2}>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <CalculateOutlined color="primary" />
              <Typography variant="subtitle1" fontWeight={950}>
                Thông tin tính lương
              </Typography>
              <Tooltip title="Chọn giáo viên, kỳ lương và các khoản điều chỉnh. Hệ thống sẽ tự lấy số buổi đủ điều kiện từ API.">
                <InfoOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
              </Tooltip>
            </Stack>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Dữ liệu buổi dạy được cập nhật theo lịch học và trạng thái điểm danh của kỳ đã chọn.
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<RestartAltOutlined />} onClick={resetAdjustments}>
            Đặt lại
          </Button>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: self ? 'repeat(2, minmax(0, 1fr))' : '1.4fr repeat(2, minmax(0, 1fr))',
              xl: self ? 'repeat(5, minmax(0, 1fr))' : '1.35fr repeat(5, minmax(0, 1fr))',
            },
            gap: 1.5,
            alignItems: 'start',
          }}
        >
          {!self && (
            <Autocomplete<PayrollTeacher>
              options={teachersQuery.data ?? []}
              loading={teachersQuery.isLoading}
              value={selectedTeacher}
              getOptionLabel={(option) =>
                `${option.fullName}${option.userCode ? ` - ${option.userCode}` : ''}`
              }
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(_, value) => {
                setTeacherId(value?.id ?? '')
                setResult(null)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Giáo viên"
                  required
                  helperText="Chọn giáo viên cần tính lương trong cơ sở."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <SchoolOutlined fontSize="small" />
                        </InputAdornment>
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          )}
          <TextField
            label="Kỳ lương"
            type="month"
            value={billingPeriod}
            onChange={(event) => {
              setBillingPeriod(event.target.value)
              setResult(null)
            }}
            InputLabelProps={{ shrink: true }}
            helperText="Kỳ dùng để lọc buổi dạy được tính lương."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Đơn giá/buổi"
            type="number"
            value={ratePerSession}
            onChange={(event) => {
              setRatePerSession(event.target.value)
              setResult(null)
            }}
            helperText={`Gợi ý API: ${formatCurrency(overview?.defaultRatePerSession ?? 200000)}/buổi.`}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PaymentsOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Thưởng"
            type="number"
            value={bonusAmount}
            onChange={(event) => {
              setBonusAmount(event.target.value)
              setResult(null)
            }}
            helperText="Khoản cộng thêm cho kỳ lương này."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PaidOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Khấu trừ"
            type="number"
            value={deductionAmount}
            onChange={(event) => {
              setDeductionAmount(event.target.value)
              setResult(null)
            }}
            helperText="Khoản trừ như đi muộn, nghỉ không phép."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <WarningAmberOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Tooltip title="Gọi API tính lương và trả về bảng tổng hợp theo lớp cùng chi tiết từng buổi.">
            <span>
              <Button
                variant="contained"
                startIcon={calculateMutation.isPending ? <CircularProgress size={18} /> : <CalculateOutlined />}
                disabled={!canCalculate}
                onClick={() => calculateMutation.mutate()}
                sx={{ minHeight: 56, fontWeight: 900, width: '100%' }}
              >
                Tính lương
              </Button>
            </span>
          </Tooltip>
        </Box>
      </Paper>

      {(calculateMutation.isError || overviewQuery.isError) && (
        <Alert severity="error">
          Chưa lấy được dữ liệu lương. Kiểm tra giáo viên, kỳ lương hoặc quyền truy cập rồi thử lại.
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, 1fr)' },
          gap: 2,
        }}
      >
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '1.05fr 0.95fr' }, gap: 2 }}>
        <Paper elevation={0} sx={{ p: 2.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5} mb={1.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <FactCheckOutlined color="primary" />
              <Typography variant="subtitle1" fontWeight={950}>
                Tổng hợp theo lớp
              </Typography>
            </Stack>
            <Chip
              size="small"
              label={result ? 'Đã tính chính thức' : 'Xem trước'}
              sx={{ fontWeight: 850 }}
            />
          </Stack>

          {overviewQuery.isLoading || calculateMutation.isPending ? (
            <Stack alignItems="center" py={5}>
              <CircularProgress />
              <Typography variant="body2" color="text.secondary" mt={1}>
                Đang lấy dữ liệu kỳ lương...
              </Typography>
            </Stack>
          ) : sourceSummary.length ? (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Lớp</TableCell>
                    <TableCell>Môn</TableCell>
                    <TableCell align="right">Số buổi</TableCell>
                    <TableCell align="right">Thành tiền</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sourceSummary.map((row) => (
                    <TableRow key={`${row.classId}-${row.className}`} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={900}>
                          {row.className}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.subjectName || '-'}</TableCell>
                      <TableCell align="right">{formatNumber(row.sessions)}</TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={900} color="primary.main">
                          {formatCurrency(row.amount)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <EmptyState
              icon={AssignmentTurnedInOutlined}
              title="Chưa có lớp đủ điều kiện"
              helper={
                self || teacherId
                  ? 'Kỳ này chưa có buổi đã hoàn tất hoặc đã nộp điểm danh.'
                  : 'Chọn giáo viên để hệ thống tải tổng hợp kỳ lương.'
              }
            />
          )}
        </Paper>

        <Paper elevation={0} sx={{ p: 2.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5} mb={1.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <AssignmentTurnedInOutlined color="success" />
              <Typography variant="subtitle1" fontWeight={950}>
                Trạng thái đối soát
              </Typography>
            </Stack>
            <Tooltip title="Buổi dạy chỉ được tính lương khi trạng thái hoàn tất hoặc đã nộp điểm danh.">
              <InfoOutlined sx={{ fontSize: 18, color: 'text.disabled' }} />
            </Tooltip>
          </Stack>
          <Stack spacing={1.5}>
            <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: alpha('#10B981', 0.08), border: '1px solid', borderColor: alpha('#10B981', 0.18) }}>
              <Stack direction="row" justifyContent="space-between" gap={1}>
                <Typography variant="body2" color="text.secondary">
                  Buổi đủ điều kiện
                </Typography>
                <Typography variant="body2" fontWeight={950}>
                  {formatNumber(overview?.payableSessionCount ?? 0)}
                </Typography>
              </Stack>
              <Box sx={{ mt: 1, height: 8, borderRadius: 999, bgcolor: 'background.paper', overflow: 'hidden' }}>
                <Box
                  sx={{
                    width: `${Math.min(
                      100,
                      overview?.scheduledSessionCount
                        ? ((overview?.payableSessionCount ?? 0) / overview.scheduledSessionCount) * 100
                        : 0,
                    )}%`,
                    height: '100%',
                    bgcolor: '#10B981',
                    borderRadius: 999,
                    transition: 'width 240ms ease',
                  }}
                />
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                <Typography variant="caption" color="text.secondary">
                  Đã hoàn tất
                </Typography>
                <Typography variant="h6" fontWeight={950}>
                  {formatNumber(overview?.completedSessionCount ?? 0)}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                <Typography variant="caption" color="text.secondary">
                  Đã nộp điểm danh
                </Typography>
                <Typography variant="h6" fontWeight={950}>
                  {formatNumber(overview?.attendanceSubmittedCount ?? 0)}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                <Typography variant="caption" color="text.secondary">
                  Tổng lịch trong kỳ
                </Typography>
                <Typography variant="h6" fontWeight={950}>
                  {formatNumber(overview?.scheduledSessionCount ?? 0)}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                <Typography variant="caption" color="text.secondary">
                  Chưa tính lương
                </Typography>
                <Typography variant="h6" fontWeight={950}>
                  {formatNumber(overview?.pendingSalarySessionCount ?? 0)}
                </Typography>
              </Box>
            </Box>
            <Divider />
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 1.5,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: alpha('#4F8EF7', 0.1),
                  color: '#4F8EF7',
                }}
              >
                <CalendarMonthOutlined fontSize="small" />
              </Box>
              <Box minWidth={0}>
                <Typography variant="caption" color="text.secondary">
                  Buổi mới nhất được tính
                </Typography>
                <Typography variant="body2" fontWeight={900} noWrap>
                  {overview?.latestSession
                    ? `${formatDate(overview.latestSession.sessionDate)} · ${overview.latestSession.className}`
                    : 'Chưa có buổi đủ điều kiện'}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Paper>
      </Box>

      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <AssignmentTurnedInOutlined color="primary" />
            <Box>
              <Typography variant="subtitle1" fontWeight={950}>
                Chi tiết buổi dạy
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Danh sách này xuất hiện sau khi bấm tính lương chính thức.
              </Typography>
            </Box>
          </Stack>
          <Chip label={`${formatNumber(result?.sessions.length ?? 0)} buổi`} sx={{ fontWeight: 850 }} />
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ngày</TableCell>
                <TableCell>Giờ</TableCell>
                <TableCell>Lớp</TableCell>
                <TableCell>Môn</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell>Điểm danh</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(result?.sessions ?? []).map((session) => (
                <TableRow key={session.id} hover>
                  <TableCell>{formatDate(session.sessionDate)}</TableCell>
                  <TableCell>
                    {session.startTime && session.endTime
                      ? `${session.startTime} - ${session.endTime}`
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={900}>
                      {session.className}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {session.classCode || session.classId}
                    </Typography>
                  </TableCell>
                  <TableCell>{session.subjectName || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={sessionStatusLabel(session.status)}
                      sx={{ bgcolor: alpha('#4F8EF7', 0.12), color: '#2563EB', fontWeight: 850 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={attendanceLabel(session.attendanceStatus)}
                      sx={{
                        bgcolor:
                          session.attendanceStatus === 'submitted'
                            ? alpha('#10B981', 0.12)
                            : alpha('#F59E0B', 0.14),
                        color: session.attendanceStatus === 'submitted' ? '#059669' : '#B45309',
                        fontWeight: 850,
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {!result?.sessions.length && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <EmptyState
                      icon={FactCheckOutlined}
                      title="Chưa có bảng chi tiết"
                      helper="Điền thông tin phía trên và bấm Tính lương để API trả về danh sách buổi dạy được tính."
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Stack>
  )
}
