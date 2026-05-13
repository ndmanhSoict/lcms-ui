import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import InsightsOutlined from '@mui/icons-material/InsightsOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { getSystemDashboard } from './admin-dashboard.api'
import { adminDashboardStyles as s } from './admin-dashboard.styles'
import type { SystemDashboardBranch } from './types'

const EMPTY_BRANCHES: SystemDashboardBranch[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')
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

function getBranchStatus(branch: SystemDashboardBranch) {
  if (branch.unpaidAmount > 0 || branch.unpaidCount > 0) {
    return { label: 'Cần thu phí', color: 'warning' as const }
  }

  if (branch.studentsActive === 0) {
    return { label: 'Chưa có học sinh', color: 'default' as const }
  }

  if (branch.revenueThisMonth > 0) {
    return { label: 'Có doanh thu', color: 'success' as const }
  }

  return { label: 'Đang theo dõi', color: 'info' as const }
}

export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { data, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ['reports', 'system-dashboard'],
    queryFn: getSystemDashboard,
  })

  const branches = data?.branches ?? EMPTY_BRANCHES
  const summary = data?.summary ?? {
    totalBranches: 0,
    totalStudents: 0,
    totalRevenueThisMonth: 0,
    totalUnpaid: 0,
    totalUnpaidAmount: 0,
  }

  const attentionBranches = useMemo(
    () =>
      [...branches]
        .sort((a, b) => {
          const unpaidDiff = b.unpaidAmount - a.unpaidAmount
          if (unpaidDiff !== 0) return unpaidDiff
          return a.studentsActive - b.studentsActive
        })
        .slice(0, 4),
    [branches],
  )

  const topRevenue = useMemo(
    () =>
      [...branches]
        .sort((a, b) => b.revenueThisMonth - a.revenueThisMonth)
        .slice(0, 4),
    [branches],
  )

  const updatedLabel = dataUpdatedAt
    ? new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(dataUpdatedAt)
    : 'Đang cập nhật'

  const metrics = [
    {
      label: 'Tổng cơ sở',
      value: formatNumber(summary.totalBranches),
      icon: AccountBalanceOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Học sinh đang học',
      value: formatNumber(summary.totalStudents),
      icon: GroupsOutlined,
      color: '#10B981',
    },
    {
      label: 'Doanh thu tháng này',
      value: formatCurrency(summary.totalRevenueThisMonth),
      icon: PaymentsOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Chưa thanh toán',
      value: formatCurrency(summary.totalUnpaidAmount),
      helper: `${formatNumber(summary.totalUnpaid)} khoản`,
      icon: ReceiptLongOutlined,
      color: '#EF4444',
    },
  ]

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Box sx={s.header}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Tổng quan hệ thống
          </Typography>
          <Typography variant="body2" sx={s.subtitle}>
            Toàn cảnh vận hành theo từng cơ sở, số học sinh đang học, doanh thu
            trong tháng và các khoản cần theo dõi.
          </Typography>
        </Box>

        <Typography variant="caption" sx={s.updatedBox}>
          Cập nhật: {updatedLabel}
        </Typography>
      </Box>

      {isError && (
        <Alert severity="error">
          Chưa tải được dữ liệu tổng quan hệ thống. Vui lòng thử lại sau.
        </Alert>
      )}

      <Box sx={s.summaryGrid}>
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

              <Typography variant="h5" fontWeight={800} sx={s.metricValue}>
                {isLoading ? '-' : metric.value}
              </Typography>

              {metric.helper && (
                <Typography variant="caption" color="text.secondary">
                  {isLoading ? 'Đang tải dữ liệu' : metric.helper}
                </Typography>
              )}
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.insightGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Box sx={s.panelTitle}>
            <InsightsOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={800}>
              Cơ sở cần chú ý
            </Typography>
          </Box>

          <Stack spacing={2}>
            {isLoading ? (
              <LinearProgress />
            ) : attentionBranches.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Chưa có dữ liệu cơ sở.
              </Typography>
            ) : (
              attentionBranches.map((branch) => {
                const status = getBranchStatus(branch)

                return (
                  <Box key={branch.id || branch.name} sx={s.branchSummaryRow}>
                    <Box sx={s.branchSummaryMain}>
                      <Typography fontWeight={800}>{branch.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatNumber(branch.studentsActive)} học sinh active
                      </Typography>
                    </Box>
                    <Chip size="small" label={status.label} color={status.color} />
                  </Box>
                )
              })
            )}
          </Stack>
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          <Box sx={s.panelTitle}>
            <TrendingUpOutlined color="success" />
            <Typography variant="subtitle1" fontWeight={800}>
              Doanh thu nổi bật
            </Typography>
          </Box>

          <Stack spacing={1.5}>
            {isLoading ? (
              <LinearProgress />
            ) : topRevenue.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Chưa có dữ liệu doanh thu.
              </Typography>
            ) : (
              topRevenue.map((branch) => (
                <Box key={branch.id || branch.name} sx={s.revenueRow}>
                  <Typography variant="body2" fontWeight={700}>
                    {branch.name}
                  </Typography>
                  <Typography variant="body2" fontWeight={800}>
                    {formatCurrency(branch.revenueThisMonth)}
                  </Typography>
                </Box>
              ))
            )}
          </Stack>
        </Paper>
      </Box>

      <Paper elevation={0} sx={s.tablePaper}>
        <Box sx={s.tableHeader}>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Hiệu suất theo cơ sở
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cập nhật theo dashboard toàn hệ thống.
            </Typography>
          </Box>

          {isLoading && <CircularProgress size={22} />}
        </Box>

        {!isLoading && branches.length === 0 ? (
          <Box sx={s.emptyState}>
            <Typography variant="subtitle1" fontWeight={700}>
              Chưa có dữ liệu tổng quan
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Khi có cơ sở hoặc dữ liệu báo cáo, hệ thống sẽ hiển thị tại đây.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Cơ sở</TableCell>
                  <TableCell align="right">Học sinh active</TableCell>
                  <TableCell align="right">Doanh thu tháng</TableCell>
                  <TableCell align="right">Chưa thanh toán</TableCell>
                  <TableCell align="right">Số tiền</TableCell>
                  <TableCell align="right">Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell colSpan={6}>
                          <Typography variant="body2" color="text.secondary">
                            Đang tải dữ liệu...
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  : branches.map((branch) => {
                      const status = getBranchStatus(branch)

                      return (
                        <TableRow key={branch.id || branch.name} hover>
                          <TableCell>
                            <Stack spacing={0.75}>
                              <Typography fontWeight={700}>{branch.name}</Typography>
                              {branch.code && (
                                <Box component="span" sx={s.branchCode}>
                                  {branch.code}
                                </Box>
                              )}
                            </Stack>
                          </TableCell>
                          <TableCell align="right">
                            {formatNumber(branch.studentsActive)}
                          </TableCell>
                          <TableCell align="right">
                            {formatCurrency(branch.revenueThisMonth)}
                          </TableCell>
                          <TableCell align="right">
                            {formatNumber(branch.unpaidCount)}
                          </TableCell>
                          <TableCell align="right">
                            {formatCurrency(branch.unpaidAmount)}
                          </TableCell>
                          <TableCell align="right">
                            <Chip size="small" label={status.label} color={status.color} />
                          </TableCell>
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Stack>
  )
}
