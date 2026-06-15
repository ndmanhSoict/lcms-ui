import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import AnalyticsRounded from '@mui/icons-material/AnalyticsRounded'
import AutoGraphRounded from '@mui/icons-material/AutoGraphRounded'
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded'
import DonutLargeRounded from '@mui/icons-material/DonutLargeRounded'
import EventAvailableRounded from '@mui/icons-material/EventAvailableRounded'
import GradeRounded from '@mui/icons-material/GradeRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import HowToRegRounded from '@mui/icons-material/HowToRegRounded'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import InsightsRounded from '@mui/icons-material/InsightsRounded'
import LightbulbRounded from '@mui/icons-material/LightbulbRounded'
import MeetingRoomRounded from '@mui/icons-material/MeetingRoomRounded'
import MenuBookRounded from '@mui/icons-material/MenuBookRounded'
import PaymentsRounded from '@mui/icons-material/PaymentsRounded'
import PeopleAltRounded from '@mui/icons-material/PeopleAltRounded'
import PersonAddAltRounded from '@mui/icons-material/PersonAddAltRounded'
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded'
import RefreshRounded from '@mui/icons-material/RefreshRounded'
import SchoolRounded from '@mui/icons-material/SchoolRounded'
import SpeedRounded from '@mui/icons-material/SpeedRounded'
import StackedLineChartRounded from '@mui/icons-material/StackedLineChartRounded'
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded'
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded'
import WorkspacePremiumRounded from '@mui/icons-material/WorkspacePremiumRounded'
import { useAuthStore } from '@/stores/authStore'
import { getBranchReport } from './branch-reports.api'
import { branchReportsStyles as s } from './branch-reports.styles'
import { DonutChart, HorizontalBars, LineAreaChart, StackedBarChart } from './ReportCharts'
import type { BranchReportData, ReportMode } from './types'

const now = new Date()
const numberFormatter = new Intl.NumberFormat('vi-VN')
const decimalFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const INVOICE_COLORS: Record<string, string> = {
  paid: '#10B981',
  unpaid: '#F59E0B',
  overdue: '#EF4444',
  partial: '#4F8EF7',
  cancelled: '#94A3B8',
}

const INVOICE_LABELS: Record<string, string> = {
  paid: 'Đã thanh toán',
  unpaid: 'Chưa thanh toán',
  overdue: 'Quá hạn',
  partial: 'Thanh toán một phần',
  cancelled: 'Đã hủy',
}

const yearOptions = Array.from({ length: 7 }, (_, index) => now.getFullYear() - 5 + index)

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${decimalFormatter.format(value || 0)}%`
}

function formatDateTime(value?: string) {
  if (!value) return 'Đang đồng bộ'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function PanelTitle({
  icon: Icon,
  color,
  title,
  helper,
}: {
  icon: typeof AnalyticsRounded
  color: string
  title: string
  helper: string
}) {
  return (
    <Box sx={s.panelTitle}>
      <Box sx={s.panelIcon(color)}>
        <Icon />
      </Box>
      <Box minWidth={0}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Typography variant="subtitle1" fontWeight={900}>
            {title}
          </Typography>
          <Tooltip title={helper} arrow>
            <InfoOutlined sx={{ fontSize: 17, color: 'text.disabled', cursor: 'help' }} />
          </Tooltip>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          {helper}
        </Typography>
      </Box>
    </Box>
  )
}

function LoadingReport() {
  return (
    <Stack spacing={2}>
      <Box sx={s.primaryMetricGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={176} />
        ))}
      </Box>
      <Box sx={s.secondaryMetricGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={92} />
        ))}
      </Box>
      <Box sx={s.equalGrid}>
        <Skeleton variant="rounded" height={390} />
        <Skeleton variant="rounded" height={390} />
      </Box>
    </Stack>
  )
}

function buildInsights(report?: BranchReportData) {
  if (!report) return []
  const { summary } = report
  return [
    summary.totalInvoices === 0
      ? {
          tone: 'warning' as const,
          title: 'Chưa phát sinh hóa đơn',
          text: 'Kỳ này chưa có hóa đơn để đánh giá tiến độ thu học phí.',
        }
      : summary.collectionRate >= 90
      ? {
          tone: 'success' as const,
          title: 'Thu học phí tích cực',
          text: `${formatPercent(summary.collectionRate)} giá trị hóa đơn đã được thu trong kỳ.`,
        }
      : {
          tone: 'warning' as const,
          title: 'Cần cải thiện thu phí',
          text: `Tỷ lệ thu hiện là ${formatPercent(summary.collectionRate)}, còn ${formatCurrency(summary.outstandingAmount)} cần theo dõi.`,
        },
    summary.totalSessions === 0
      ? {
          tone: 'warning' as const,
          title: 'Chưa có dữ liệu chuyên cần',
          text: 'Chưa ghi nhận buổi học hoàn tất để tính tỷ lệ hiện diện trong kỳ.',
        }
      : summary.attendanceRate >= 90
      ? {
          tone: 'success' as const,
          title: 'Chuyên cần ổn định',
          text: `Tỷ lệ hiện diện đạt ${formatPercent(summary.attendanceRate)} trong kỳ báo cáo.`,
        }
      : {
          tone: 'error' as const,
          title: 'Chú ý chuyên cần',
          text: `${formatNumber(summary.absentCount)} lượt vắng, tỷ lệ hiện diện ${formatPercent(summary.attendanceRate)}.`,
        },
    summary.newStudents === 0 && summary.leftStudents === 0
      ? {
          tone: 'warning' as const,
          title: 'Quy mô đang ổn định',
          text: 'Chưa ghi nhận học sinh mới hoặc lượt rời lớp trong kỳ đã chọn.',
        }
      : summary.newStudents >= summary.leftStudents
      ? {
          tone: 'success' as const,
          title: 'Quy mô đang tăng',
          text: `Thêm ${formatNumber(summary.newStudents)} học sinh mới, ${formatNumber(summary.leftStudents)} lượt rời lớp.`,
        }
      : {
          tone: 'warning' as const,
          title: 'Biến động học viên',
          text: `${formatNumber(summary.leftStudents)} lượt rời lớp cao hơn ${formatNumber(summary.newStudents)} học sinh mới.`,
        },
  ]
}

export function BranchReportsPage() {
  const user = useAuthStore((state) => state.user)
  const [mode, setMode] = useState<ReportMode>('month')
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const reportQuery = useQuery({
    queryKey: ['reports', 'branch-analytics', mode, year, month],
    queryFn: () => getBranchReport({ mode, year, month }),
  })

  const report = reportQuery.data
  const insights = useMemo(() => buildInsights(report), [report])

  const primaryMetrics = [
    {
      label: 'Doanh thu đã thu',
      value: formatCurrency(report?.summary.revenue ?? 0),
      helper: `${formatPercent(report?.summary.collectionRate ?? 0)} tổng hóa đơn`,
      icon: PaymentsRounded,
      color: '#10B981',
      progress: report?.summary.collectionRate ?? 0,
      progressLabel: 'Tỷ lệ thu',
    },
    {
      label: 'Công nợ còn lại',
      value: formatCurrency(report?.summary.outstandingAmount ?? 0),
      helper: `${formatNumber(report?.summary.overdueInvoices ?? 0)} hóa đơn quá hạn`,
      icon: ReceiptLongRounded,
      color: '#EF4444',
      progress: report?.summary.invoicedAmount
        ? ((report.summary.outstandingAmount ?? 0) / report.summary.invoicedAmount) * 100
        : 0,
      progressLabel: 'Tỷ trọng công nợ',
    },
    {
      label: 'Học sinh hoạt động',
      value: formatNumber(report?.summary.activeStudents ?? 0),
      helper: `+${formatNumber(report?.summary.newStudents ?? 0)} học sinh mới`,
      icon: GroupsRounded,
      color: '#4F8EF7',
      progress: undefined,
      progressLabel: undefined,
    },
    {
      label: 'Tỷ lệ chuyên cần',
      value: formatPercent(report?.summary.attendanceRate ?? 0),
      helper: `${formatNumber(report?.summary.absentCount ?? 0)} lượt vắng`,
      icon: HowToRegRounded,
      color: '#7C3AED',
      progress: report?.summary.attendanceRate ?? 0,
      progressLabel: 'Mức hiện diện',
    },
  ]

  const secondaryMetrics = [
    {
      label: 'Lớp đang hoạt động',
      value: formatNumber(report?.summary.activeClasses ?? 0),
      helper: `${formatNumber(report?.summary.upcomingClasses ?? 0)} lớp sắp mở`,
      icon: MenuBookRounded,
      color: '#F59E0B',
    },
    {
      label: 'Buổi học trong kỳ',
      value: formatNumber(report?.summary.totalSessions ?? 0),
      helper: `${formatNumber(report?.summary.activeRooms ?? 0)} phòng đang dùng`,
      icon: EventAvailableRounded,
      color: '#0EA5E9',
    },
    {
      label: 'Điểm trung bình',
      value: decimalFormatter.format(report?.summary.averageScore ?? 0),
      helper: `${formatNumber(report?.summary.scoreRecords ?? 0)} học bạ công bố`,
      icon: GradeRounded,
      color: '#EC4899',
    },
    {
      label: 'Đội ngũ giảng dạy',
      value: formatNumber(report?.summary.activeTeachers ?? 0),
      helper: `${formatNumber(report?.summary.activeParents ?? 0)} phụ huynh kết nối`,
      icon: PeopleAltRounded,
      color: '#14B8A6',
    },
  ]

  const healthIndicators = [
    {
      label: 'Thu học phí',
      value: report?.summary.totalInvoices ? report.summary.collectionRate : null,
      color: '#34D399',
    },
    {
      label: 'Chuyên cần',
      value: report?.summary.totalSessions ? report.summary.attendanceRate : null,
      color: '#A78BFA',
    },
    {
      label: 'Tăng trưởng',
      value: report?.summary.activeStudents
        ? Math.max(
            0,
            Math.min(
              100,
              50 +
                (((report.summary.newStudents ?? 0) - (report.summary.leftStudents ?? 0)) /
                  report.summary.activeStudents) *
                  500,
            ),
          )
        : 50,
      color: '#60A5FA',
    },
  ]

  const availableHealthIndicators = healthIndicators.filter(
    (item): item is typeof item & { value: number } => item.value !== null,
  )
  const healthScore = availableHealthIndicators.length
    ? availableHealthIndicators.reduce((sum, item) => sum + item.value, 0) /
      availableHealthIndicators.length
    : 0

  const financeData = (report?.trends ?? []).map((item) => ({
    label: item.label,
    revenue: item.revenue,
    invoiced: item.invoiced,
  }))
  const growthData = (report?.trends ?? []).map((item) => ({
    label: item.label,
    newStudents: item.newStudents,
    leftStudents: item.leftStudents,
  }))
  const attendanceData = (report?.trends ?? []).map((item) => ({
    label: item.label,
    present: item.present,
    absent: item.absent,
  }))

  return (
    <Stack sx={s.page}>
      <Box sx={s.hero}>
        <Box sx={s.heroGlow} />
        <Box sx={s.heroOrb} />
        <Box sx={s.heroContent}>
          <Box minWidth={0} sx={{ flex: 1 }}>
            <Box sx={s.heroTitleRow}>
              <Box sx={s.heroIcon}>
                <AnalyticsRounded />
              </Box>
              <Box minWidth={0}>
                <Typography
                  variant="overline"
                  sx={{ color: 'rgba(255,255,255,.7)', fontWeight: 900 }}
                >
                  Trung tâm điều hành dữ liệu
                </Typography>
                <Typography variant="h4" fontWeight={900} letterSpacing="-.025em">
                  Báo cáo & thống kê cơ sở
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" sx={s.heroSubtitle}>
              Xin chào {user?.fullName || 'Chủ cơ sở'}. Theo dõi tài chính, học viên, chuyên cần,
              kết quả học tập và hiệu suất vận hành trong một không gian trực quan.
            </Typography>
            <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                icon={<CalendarMonthRounded />}
                label={report?.period.label ?? `Tháng ${month}/${year}`}
                sx={{ bgcolor: 'rgba(255,255,255,.14)', color: 'common.white' }}
              />
              <Chip
                size="small"
                icon={<RefreshRounded />}
                label={`Cập nhật ${formatDateTime(report?.generatedAt)}`}
                sx={{ bgcolor: 'rgba(255,255,255,.14)', color: 'common.white' }}
              />
            </Stack>
          </Box>

          <Box sx={s.healthCard}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
              <Box>
                <Typography variant="overline" sx={s.healthEyebrow}>
                  Sức khỏe cơ sở
                </Typography>
                <Typography variant="h3" fontWeight={950} lineHeight={1}>
                  {decimalFormatter.format(healthScore)}
                </Typography>
              </Box>
              <Box sx={s.healthScoreIcon}>
                <SpeedRounded />
              </Box>
            </Stack>
            <Stack spacing={1.25} mt={2}>
              {healthIndicators.map((indicator) => (
                <Box key={indicator.label}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.74)' }}>
                      {indicator.label}
                    </Typography>
                    <Typography variant="caption" fontWeight={900}>
                      {indicator.value === null ? 'Chưa có dữ liệu' : formatPercent(indicator.value)}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, indicator.value ?? 0)}
                    sx={s.healthProgress(indicator.color)}
                  />
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>
      </Box>

      <Paper elevation={0} sx={s.filterBar}>
        <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
          <Box sx={s.filterIcon}>
            <CalendarMonthRounded />
          </Box>
          <Box minWidth={0}>
            <Typography variant="body2" fontWeight={900}>
              Phạm vi báo cáo
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              Chọn kỳ dữ liệu cần phân tích
            </Typography>
          </Box>
        </Stack>

        <Box sx={s.filterControls}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={mode}
            onChange={(_, value: ReportMode | null) => value && setMode(value)}
            aria-label="Chế độ báo cáo"
          >
            <ToggleButton value="month">Theo tháng</ToggleButton>
            <ToggleButton value="year">Theo năm</ToggleButton>
          </ToggleButtonGroup>

          {mode === 'month' && (
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
                {Array.from({ length: 12 }, (_, index) => (
                  <MenuItem key={index + 1} value={index + 1}>
                    Tháng {index + 1}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <FormControl size="small" sx={{ minWidth: 102 }}>
            <Select value={year} onChange={(event) => setYear(Number(event.target.value))}>
              {yearOptions.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            startIcon={
              reportQuery.isFetching ? (
                <CircularProgress color="inherit" size={17} />
              ) : (
                <RefreshRounded />
              )
            }
            onClick={() => reportQuery.refetch()}
            disabled={reportQuery.isFetching}
            sx={s.refreshButton}
          >
            Làm mới
          </Button>
        </Box>
      </Paper>

      {reportQuery.isError && (
        <Alert severity="error">
          Chưa tải được báo cáo. Vui lòng kiểm tra kết nối hoặc thử làm mới dữ liệu.
        </Alert>
      )}

      {reportQuery.isLoading ? (
        <LoadingReport />
      ) : (
        <>
          <Box>
            <Stack sx={s.sectionHeader} mb={1.5}>
              <Box>
                <Typography sx={s.sectionEyebrow}>
                  <AnalyticsRounded fontSize="small" /> Tổng quan điều hành
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  Chỉ số trọng yếu
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Số liệu trong {report?.period.label?.toLowerCase() || 'kỳ đã chọn'}
              </Typography>
            </Stack>

            <Box sx={s.primaryMetricGrid}>
              {primaryMetrics.map((metric) => {
                const Icon = metric.icon
                return (
                  <Paper key={metric.label} elevation={0} sx={s.primaryMetricCard(metric.color)}>
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                      <Box sx={s.metricIcon(metric.color)}>
                        <Icon />
                      </Box>
                      <Chip
                        size="small"
                        label={metric.helper}
                        sx={s.metricChip(metric.color)}
                      />
                    </Stack>
                    <Typography variant="h4" sx={s.metricValue}>
                      {metric.value}
                    </Typography>
                    <Typography variant="body2" fontWeight={850} mt={0.75}>
                      {metric.label}
                    </Typography>
                    {metric.progress !== undefined && (
                      <Box mt={1.5}>
                        <Stack direction="row" justifyContent="space-between" mb={0.65}>
                          <Typography variant="caption" color="text.secondary">
                            {metric.progressLabel}
                          </Typography>
                          <Typography variant="caption" fontWeight={900} color={metric.color}>
                            {formatPercent(metric.progress)}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, metric.progress)}
                          sx={s.metricProgress(metric.color)}
                        />
                      </Box>
                    )}
                  </Paper>
                )
              })}
            </Box>

            <Box sx={s.secondaryMetricGrid}>
              {secondaryMetrics.map((metric) => {
              const Icon = metric.icon
              return (
                <Paper key={metric.label} elevation={0} sx={s.secondaryMetricCard}>
                  <Box sx={s.secondaryMetricIcon(metric.color)}>
                      <Icon />
                  </Box>
                  <Box minWidth={0}>
                    <Typography variant="caption" color="text.secondary" fontWeight={750}>
                      {metric.label}
                    </Typography>
                    <Typography variant="h6" fontWeight={950} lineHeight={1.25}>
                      {metric.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {metric.helper}
                    </Typography>
                  </Box>
                </Paper>
              )
              })}
            </Box>
          </Box>

          <Paper elevation={0} sx={s.insightPanel}>
            <Stack sx={s.sectionHeader} mb={1.5}>
              <Box>
                <Typography sx={s.sectionEyebrow}>
                  <LightbulbRounded fontSize="small" /> Góc nhìn nhanh
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  Điều đáng chú ý trong kỳ
                </Typography>
              </Box>
              <Chip
                icon={<InsightsRounded />}
                label="Tự động phân tích từ dữ liệu"
                variant="outlined"
              />
            </Stack>
            <Box sx={s.insightStrip}>
              {insights.map((insight, index) => (
                <Box key={insight.title} sx={s.insightItem(insight.tone)}>
                  <Box sx={s.insightNumber(insight.tone)}>{index + 1}</Box>
                  <Typography variant="subtitle2" fontWeight={900}>
                    {insight.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mt={0.5} lineHeight={1.55}>
                    {insight.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          <Box>
            <Stack sx={s.sectionHeader} mb={1.5}>
              <Box>
                <Typography sx={s.sectionEyebrow}>
                  <PaymentsRounded fontSize="small" /> Tài chính
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  Dòng tiền & tình trạng hóa đơn
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Giá trị được ghi nhận theo kỳ đã chọn
              </Typography>
            </Stack>

            <Box sx={s.panelGrid}>
              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={TrendingUpRounded}
                  color="#10B981"
                  title="Doanh thu và giá trị xuất hóa đơn"
                  helper="Di chuột lên từng điểm để xem số tiền tại mốc thời gian tương ứng."
                />
                <LineAreaChart
                  data={financeData}
                  series={[
                    {
                      key: 'invoiced',
                      label: 'Đã xuất hóa đơn',
                      color: '#4F8EF7',
                      format: formatCurrency,
                    },
                    { key: 'revenue', label: 'Đã thu', color: '#10B981', format: formatCurrency },
                  ]}
                />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={DonutLargeRounded}
                  color="#F59E0B"
                  title="Phân bổ hóa đơn"
                  helper="Cơ cấu số lượng hóa đơn theo trạng thái trong kỳ báo cáo."
                />
                <DonutChart
                  items={report?.distributions.invoiceStatus ?? []}
                  colors={INVOICE_COLORS}
                  labels={INVOICE_LABELS}
                />
                <Stack spacing={1.25} mt={3}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Tổng giá trị xuất
                    </Typography>
                    <Typography variant="body2" fontWeight={900}>
                      {formatCurrency(report?.summary.invoicedAmount ?? 0)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Đã thanh toán
                    </Typography>
                    <Typography variant="body2" fontWeight={900} color="success.main">
                      {formatNumber(report?.summary.paidInvoices ?? 0)} hóa đơn
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            </Box>
          </Box>

          <Box>
            <Stack sx={s.sectionHeader} mb={1.5}>
              <Box>
                <Typography sx={s.sectionEyebrow}>
                  <SchoolRounded fontSize="small" /> Học viên
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  Tăng trưởng & chuyên cần
                </Typography>
              </Box>
            </Stack>

            <Box sx={s.equalGrid}>
              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={PersonAddAltRounded}
                  color="#4F8EF7"
                  title="Biến động học viên"
                  helper="So sánh học sinh mới và số lượt rời lớp theo từng mốc thời gian."
                />
                <LineAreaChart
                  data={growthData}
                  series={[
                    { key: 'newStudents', label: 'Học sinh mới', color: '#4F8EF7' },
                    { key: 'leftStudents', label: 'Rời lớp', color: '#F97316' },
                  ]}
                />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={StackedLineChartRounded}
                  color="#7C3AED"
                  title="Hiện diện theo thời gian"
                  helper="Cột chồng thể hiện số lượt có mặt và vắng mặt; di chuột để xem chi tiết."
                />
                <StackedBarChart
                  data={attendanceData}
                  firstKey="present"
                  secondKey="absent"
                  firstLabel="Có mặt"
                  secondLabel="Vắng"
                  firstColor="#10B981"
                  secondColor="#EF4444"
                />
              </Paper>
            </Box>
          </Box>

          <Box sx={s.equalGrid}>
            <Paper elevation={0} sx={s.panel}>
              <PanelTitle
                icon={WarningAmberRounded}
                color="#EF4444"
                title="Học sinh cần chú ý"
                helper="Ưu tiên các học sinh có số lượt vắng cao nhất trong kỳ báo cáo."
              />
              {report?.attendanceRisk.length ? (
                <Stack spacing={1.25}>
                  {report.attendanceRisk.map((student) => (
                    <Stack
                      key={student.studentId}
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      gap={2}
                      sx={s.riskRow}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'error.main', fontSize: 14 }}>
                          {student.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box minWidth={0}>
                          <Typography variant="body2" fontWeight={900} noWrap>
                            {student.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {student.code || 'Chưa có mã'} · {formatNumber(student.absent)} lượt
                            vắng
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        size="small"
                        color={student.attendanceRate < 80 ? 'error' : 'warning'}
                        label={formatPercent(student.attendanceRate)}
                      />
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Box sx={s.empty}>
                  <Box>
                    <HowToRegRounded color="success" sx={{ fontSize: 42 }} />
                    <Typography variant="subtitle1" fontWeight={900} mt={1}>
                      Chưa có trường hợp cần cảnh báo
                    </Typography>
                    <Typography variant="body2">
                      Dữ liệu chuyên cần trong kỳ đang ổn định.
                    </Typography>
                  </Box>
                </Box>
              )}
            </Paper>

            <Paper elevation={0} sx={s.panel}>
              <PanelTitle
                icon={WorkspacePremiumRounded}
                color="#EC4899"
                title="Hiệu suất theo môn học"
                helper="Điểm trung bình lấy từ các học bạ đã công bố trong kỳ."
              />
              <HorizontalBars
                items={report?.subjectPerformance ?? []}
                getLabel={(item) => item.subject}
                getValue={(item) => item.averageScore}
                getHelper={(item) =>
                  `${formatNumber(item.students)} học sinh · ${formatNumber(item.records)} học bạ`
                }
                maxValue={10}
                color="#EC4899"
                formatValue={(value) => `${decimalFormatter.format(value)}/10`}
              />
            </Paper>
          </Box>

          <Box>
            <Stack sx={s.sectionHeader} mb={1.5}>
              <Box>
                <Typography sx={s.sectionEyebrow}>
                  <AutoGraphRounded fontSize="small" /> Vận hành
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  Lớp học, giáo viên & phòng học
                </Typography>
              </Box>
            </Stack>

            <Box sx={s.threeGrid}>
              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={MenuBookRounded}
                  color="#4F8EF7"
                  title="Lớp có quy mô lớn"
                  helper="Các lớp đang hoạt động được xếp theo số học sinh."
                />
                {report?.topClasses.length ? (
                  <Stack spacing={1.25}>
                    {report.topClasses.slice(0, 6).map((item) => (
                      <Box key={item.classId} sx={s.classRow}>
                        <Stack direction="row" justifyContent="space-between" gap={2}>
                          <Box minWidth={0}>
                            <Typography variant="body2" fontWeight={900} noWrap>
                              {item.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {item.subject} · {item.teacher}
                            </Typography>
                          </Box>
                          <Chip size="small" label={`${formatNumber(item.students)} HS`} />
                        </Stack>
                        {item.capacity > 0 && (
                          <Box
                            sx={{
                              mt: 1,
                              height: 6,
                              borderRadius: 99,
                              bgcolor: '#EEF2F7',
                              overflow: 'hidden',
                            }}
                          >
                            <Box
                              sx={{
                                height: '100%',
                                width: `${Math.min(100, item.occupancyRate)}%`,
                                bgcolor: item.occupancyRate >= 90 ? 'warning.main' : 'primary.main',
                                borderRadius: 99,
                              }}
                            />
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có lớp đang hoạt động.
                  </Typography>
                )}
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={PeopleAltRounded}
                  color="#14B8A6"
                  title="Khối lượng giảng dạy"
                  helper="Số buổi dạy của từng giáo viên trong kỳ."
                />
                <HorizontalBars
                  items={report?.teacherWorkload ?? []}
                  getLabel={(item) => item.name}
                  getValue={(item) => item.sessions}
                  getHelper={(item) => `${formatNumber(item.classes)} lớp phụ trách`}
                  color="#14B8A6"
                  formatValue={(value) => `${formatNumber(value)} buổi`}
                />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <PanelTitle
                  icon={MeetingRoomRounded}
                  color="#F59E0B"
                  title="Tần suất sử dụng phòng"
                  helper="Số buổi học thực tế được xếp tại từng phòng trong kỳ."
                />
                <HorizontalBars
                  items={report?.roomUsage ?? []}
                  getLabel={(item) => item.room}
                  getValue={(item) => item.sessions}
                  color="#F59E0B"
                  formatValue={(value) => `${formatNumber(value)} buổi`}
                />
              </Paper>
            </Box>
          </Box>
        </>
      )}
    </Stack>
  )
}
