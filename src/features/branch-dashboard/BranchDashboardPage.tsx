import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  CircularProgress,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import AssignmentLateOutlined from '@mui/icons-material/AssignmentLateOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { getBranchDashboard, getRevenueReport } from './branch-dashboard.api'
import { branchDashboardStyles as s } from './branch-dashboard.styles'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 1,
})
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

function formatDateTime(value?: string) {
  if (!value) return 'Đang cập nhật'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function getMonthLabel(period: string) {
  const month = period.split('-')[1]
  return month ? `Tháng ${Number(month)}` : period || 'Chưa rõ'
}

export function BranchDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const year = new Date().getFullYear()

  const dashboardQuery = useQuery({
    queryKey: ['reports', 'branch-dashboard', user?.branchId],
    queryFn: () => getBranchDashboard(user?.branchId),
  })

  const revenueQuery = useQuery({
    queryKey: ['reports', 'revenue', user?.branchId, year],
    queryFn: () =>
      getRevenueReport({
        branchId: user?.branchId,
        year,
        fromMonth: 1,
        toMonth: 12,
      }),
  })

  const dashboard = dashboardQuery.data
  const revenueReport = revenueQuery.data
  const monthlyRevenue = revenueReport?.monthly ?? []
  const isLoading = dashboardQuery.isLoading

  const maxMonthlyRevenue = useMemo(
    () => Math.max(...monthlyRevenue.map((item) => item.revenue), 0),
    [monthlyRevenue],
  )

  const actionItems = [
    {
      label: 'Học sinh chưa xếp lớp',
      value: formatNumber(dashboard?.students.noClass ?? 0),
      helper: 'Cần rà soát để tránh bỏ sót lịch học',
      icon: AssignmentLateOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Hóa đơn chưa thu',
      value: formatNumber(dashboard?.finance.unpaidInvoices ?? 0),
      helper: formatCurrency(dashboard?.finance.unpaidAmount ?? 0),
      icon: ReceiptLongOutlined,
      color: '#EF4444',
    },
    {
      label: 'Hóa đơn quá hạn',
      value: formatNumber(dashboard?.finance.overdueInvoices ?? 0),
      helper: 'Ưu tiên liên hệ phụ huynh',
      icon: WarningAmberOutlined,
      color: '#F97316',
    },
  ]

  const metrics = [
    {
      label: 'Học sinh active',
      value: formatNumber(dashboard?.students.totalActive ?? 0),
      helper: `+${formatNumber(dashboard?.students.newThisMonth ?? 0)} tháng này`,
      icon: GroupsOutlined,
      color: '#10B981',
    },
    {
      label: 'Lớp đang hoạt động',
      value: formatNumber(dashboard?.classes.totalActive ?? 0),
      helper: `${formatNumber(dashboard?.classes.totalStudentsEnrolled ?? 0)} lượt ghi danh`,
      icon: MenuBookOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Doanh thu tháng này',
      value: formatCurrency(dashboard?.finance.revenueThisMonth ?? 0),
      helper: `Tháng trước ${formatCurrency(dashboard?.finance.revenueLastMonth ?? 0)}`,
      icon: PaymentsOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Tỉ lệ điểm danh',
      value: formatPercent(dashboard?.attendance.avgAttendanceRate ?? 0),
      helper: `${formatNumber(dashboard?.attendance.thisWeekSessions ?? 0)} buổi tuần này`,
      icon: EventAvailableOutlined,
      color: '#7C3AED',
    },
  ]

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Box sx={s.header}>
        <Box>
          <Typography variant="h4" fontWeight={900}>
            Tổng quan cơ sở
          </Typography>
          <Typography variant="body2" sx={s.subtitle}>
            Theo dõi nhanh tình hình vận hành dành cho chủ cơ sở và nhân viên:
            học sinh, lớp học, học phí và điểm danh trong tuần.
          </Typography>
        </Box>

        <Typography variant="caption" sx={s.updatedBox}>
          Cập nhật: {formatDateTime(dashboard?.asOf)}
        </Typography>
      </Box>

      {dashboardQuery.isError && (
        <Alert severity="error">
          Chưa tải được dashboard cơ sở. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
        </Alert>
      )}

      {isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : (
        <>
          <Box sx={s.metricGrid}>
            {metrics.map((metric) => {
              const Icon = metric.icon

              return (
                <Paper key={metric.label} elevation={0} sx={s.metricCard}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box sx={s.metricIcon(metric.color)}>
                      <Icon />
                    </Box>
                    <Typography variant="body2" sx={s.metricLabel}>
                      {metric.label}
                    </Typography>
                  </Stack>

                  <Typography variant="h5" fontWeight={900} sx={s.metricValue}>
                    {metric.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {metric.helper}
                  </Typography>
                </Paper>
              )
            })}
          </Box>

          <Box sx={s.insightGrid}>
            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <WarningAmberOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={900}>
                  Việc cần xử lý
                </Typography>
              </Box>

              <Stack sx={s.actionList}>
                {actionItems.map((item) => {
                  const Icon = item.icon

                  return (
                    <Box key={item.label} sx={s.actionItem(item.color)}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box sx={s.metricIcon(item.color)}>
                          <Icon />
                        </Box>
                        <Box minWidth={0}>
                          <Typography variant="body2" fontWeight={800}>
                            {item.label}
                          </Typography>
                          <Typography variant="h6" fontWeight={900} lineHeight={1.2}>
                            {item.value}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.helper}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  )
                })}
              </Stack>
            </Paper>

            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <PersonAddAltOutlined color="success" />
                <Typography variant="subtitle1" fontWeight={900}>
                  Tăng trưởng học sinh
                </Typography>
              </Box>

              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Học sinh mới trong tháng
                  </Typography>
                  <Typography variant="h4" fontWeight={900}>
                    {formatNumber(dashboard?.students.newThisMonth ?? 0)}
                  </Typography>
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={
                    dashboard?.students.totalActive
                      ? Math.min(
                          100,
                          ((dashboard.students.newThisMonth || 0) /
                            dashboard.students.totalActive) *
                            100,
                        )
                      : 0
                  }
                  sx={{ height: 10, borderRadius: 999 }}
                />

                <Typography variant="body2" color="text.secondary">
                  {formatNumber(dashboard?.students.totalActive ?? 0)} học sinh đang học tại cơ sở.
                </Typography>
              </Stack>
            </Paper>
          </Box>

          <Box sx={s.insightGrid}>
            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <TrendingUpOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={900}>
                  Doanh thu theo tháng {year}
                </Typography>
              </Box>

              {revenueQuery.isLoading ? (
                <LinearProgress />
              ) : monthlyRevenue.length ? (
                <Stack spacing={1.5}>
                  {monthlyRevenue.map((item) => {
                    const width = maxMonthlyRevenue ? (item.revenue / maxMonthlyRevenue) * 100 : 0

                    return (
                      <Box key={item.period} sx={s.progressRow}>
                        <Typography variant="body2" fontWeight={700}>
                          {getMonthLabel(item.period)}
                        </Typography>
                        <Box sx={s.revenueBarTrack}>
                          <Box sx={s.revenueBarFill(width)} />
                        </Box>
                        <Typography variant="body2" fontWeight={800} textAlign="right">
                          {formatCurrency(item.revenue)}
                        </Typography>
                      </Box>
                    )
                  })}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Chưa có dữ liệu doanh thu theo tháng trong năm {year}.
                </Typography>
              )}
            </Paper>

            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <ReceiptLongOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={900}>
                  Hóa đơn năm {year}
                </Typography>
              </Box>

              <Stack spacing={1.5}>
                <Typography variant="body2" color="text.secondary">
                  Tổng doanh thu
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  {formatCurrency(revenueReport?.summary.totalRevenue ?? 0)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatNumber(revenueReport?.summary.paidInvoices ?? 0)} đã thanh toán ·{' '}
                  {formatNumber(revenueReport?.summary.unpaidInvoices ?? 0)} chưa thanh toán
                </Typography>
              </Stack>
            </Paper>
          </Box>
        </>
      )}
    </Stack>
  )
}
