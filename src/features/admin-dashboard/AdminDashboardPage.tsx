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
  Typography,
} from '@mui/material'
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import BusinessCenterOutlined from '@mui/icons-material/BusinessCenterOutlined'
import Diversity3Outlined from '@mui/icons-material/Diversity3Outlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import PauseCircleOutlineRounded from '@mui/icons-material/PauseCircleOutlineRounded'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TaskAltRounded from '@mui/icons-material/TaskAltRounded'
import { getSystemDashboard } from './admin-dashboard.api'
import { adminDashboardStyles as s } from './admin-dashboard.styles'
import type { SystemDashboardBranch } from './types'

const EMPTY_BRANCHES: SystemDashboardBranch[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function getStatus(branch: SystemDashboardBranch) {
  return branch.isActive
    ? { label: 'Hoạt động', color: 'success' as const, icon: <TaskAltRounded /> }
    : { label: 'Tạm dừng', color: 'default' as const, icon: <PauseCircleOutlineRounded /> }
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || 'C'
}

export function AdminDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['reports', 'system-dashboard'],
    queryFn: getSystemDashboard,
  })

  const branches = data?.branches ?? EMPTY_BRANCHES
  const summary = data?.summary ?? {
    totalBranches: 0,
    totalStudents: 0,
    totalParents: 0,
    totalTeachers: 0,
    totalActiveBranches: 0,
    totalPausedBranches: 0,
  }

  const sortedBranches = useMemo(
    () =>
      [...branches].sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1
        return a.name.localeCompare(b.name, 'vi')
      }),
    [branches],
  )

  const metrics = [
    {
      label: 'Cơ sở hoạt động',
      value: formatNumber(summary.totalActiveBranches),
      helper: `${formatNumber(summary.totalPausedBranches)} cơ sở tạm dừng`,
      icon: BusinessCenterOutlined,
      color: '#10B981',
    },
    {
      label: 'Học sinh',
      value: formatNumber(summary.totalStudents),
      helper: 'Đang hoạt động',
      icon: SchoolOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Phụ huynh',
      value: formatNumber(summary.totalParents),
      helper: 'Tài khoản đang hoạt động',
      icon: Diversity3Outlined,
      color: '#F59E0B',
    },
    {
      label: 'Giáo viên',
      value: formatNumber(summary.totalTeachers),
      helper: 'Tài khoản đang hoạt động',
      icon: GroupsOutlined,
      color: '#7C3AED',
    },
  ]

  return (
    <Stack sx={s.page}>
      <Box sx={s.hero}>
        <Box sx={s.heroCopy}>
          <Box sx={s.heroIcon}>
            <ApartmentOutlined />
          </Box>
          <Box minWidth={0}>
            <Typography variant="h4" fontWeight={900}>
              Tổng quan cơ sở
            </Typography>
            <Typography variant="body2" sx={s.subtitle}>
              Theo dõi nhanh từng cơ sở qua email liên hệ, số lượng người dùng và trạng thái vận hành.
            </Typography>
          </Box>
        </Box>
      </Box>

      {isError && (
        <Alert severity="error">
          Chưa tải được dữ liệu tổng quan cơ sở. Vui lòng thử lại sau.
        </Alert>
      )}

      <Box sx={s.summaryGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5}>
                <Box sx={s.metricIcon(metric.color)}>
                  <Icon />
                </Box>
                {isLoading && <CircularProgress size={18} />}
              </Stack>

              <Typography variant="h4" fontWeight={900} sx={s.metricValue}>
                {isLoading ? '-' : metric.value}
              </Typography>
              <Typography variant="body2" sx={s.metricLabel}>
                {metric.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isLoading ? 'Đang tải dữ liệu' : metric.helper}
              </Typography>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.directoryPanel}>
        <Box sx={s.directoryHeader}>
          <Box>
            <Typography variant="h6" fontWeight={900}>
              Danh sách cơ sở
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isLoading
                ? 'Đang tải dữ liệu cơ sở'
                : `${formatNumber(summary.totalBranches)} cơ sở trong hệ thống`}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              size="small"
              color="success"
              icon={<TaskAltRounded />}
              label={`${formatNumber(summary.totalActiveBranches)} hoạt động`}
            />
            <Chip
              size="small"
              icon={<PauseCircleOutlineRounded />}
              label={`${formatNumber(summary.totalPausedBranches)} tạm dừng`}
            />
          </Stack>
        </Box>

        {isLoading ? (
          <Box sx={s.loadingBox}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary">
              Đang đồng bộ danh sách cơ sở...
            </Typography>
          </Box>
        ) : sortedBranches.length === 0 ? (
          <Box sx={s.emptyState}>
            <ApartmentOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={800} mt={1}>
              Chưa có cơ sở nào
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Khi tạo cơ sở mới, thông tin sẽ xuất hiện tại đây.
            </Typography>
          </Box>
        ) : (
          <Box sx={s.branchGrid}>
            {sortedBranches.map((branch) => {
              const status = getStatus(branch)

              return (
                <Paper key={branch.id || branch.name} elevation={0} sx={s.branchCard(branch.isActive)}>
                  <Stack spacing={2.25}>
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                      <Stack direction="row" spacing={1.5} minWidth={0}>
                        <Box sx={s.branchAvatar(branch.isActive)}>{getInitial(branch.name)}</Box>
                        <Box minWidth={0}>
                          <Typography variant="h6" fontWeight={900} sx={s.branchName}>
                            {branch.name}
                          </Typography>
                          <Box sx={s.emailLine}>
                            <EmailOutlined />
                            <Typography variant="body2">
                              {branch.contactEmail || 'Chưa có email liên hệ'}
                            </Typography>
                          </Box>
                        </Box>
                      </Stack>

                      <Chip
                        size="small"
                        color={status.color}
                        icon={status.icon}
                        label={status.label}
                        sx={s.statusChip(branch.isActive)}
                      />
                    </Stack>

                    <Box sx={s.userCountGrid}>
                      <Box sx={s.userCountItem('#4F8EF7')}>
                        <SchoolOutlined />
                        <Typography variant="h6" fontWeight={900}>
                          {formatNumber(branch.studentsActive)}
                        </Typography>
                        <Typography variant="caption">Học sinh</Typography>
                      </Box>
                      <Box sx={s.userCountItem('#F59E0B')}>
                        <Diversity3Outlined />
                        <Typography variant="h6" fontWeight={900}>
                          {formatNumber(branch.parentsActive)}
                        </Typography>
                        <Typography variant="caption">Phụ huynh</Typography>
                      </Box>
                      <Box sx={s.userCountItem('#7C3AED')}>
                        <GroupsOutlined />
                        <Typography variant="h6" fontWeight={900}>
                          {formatNumber(branch.teachersActive)}
                        </Typography>
                        <Typography variant="caption">Giáo viên</Typography>
                      </Box>
                    </Box>
                  </Stack>
                </Paper>
              )
            })}
          </Box>
        )}
      </Box>
    </Stack>
  )
}
