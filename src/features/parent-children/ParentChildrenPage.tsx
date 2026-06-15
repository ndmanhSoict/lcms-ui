import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import ListRounded from '@mui/icons-material/ListRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import type { ParentChildItem } from '@/features/parent-dashboard/types'
import { parentChildrenStyles as s } from './parent-children.styles'

type ViewMode = 'card' | 'list'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function getAverageAttendance(children: ParentChildItem[]) {
  if (!children.length) return 0
  const total = children.reduce((sum, child) => sum + child.attendanceLast30Days.attendanceRate, 0)
  return Math.round((total / children.length) * 10) / 10
}

function matchChild(child: ParentChildItem, search: string) {
  const keyword = search.trim().toLowerCase()
  if (!keyword) return true
  return [
    child.fullName,
    child.userCode,
    child.phone,
    child.schoolName,
    child.grade ? `lớp ${child.grade}` : '',
  ].some((value) => value.toLowerCase().includes(keyword))
}

export function ParentChildrenPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('card')

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const filteredChildren = useMemo(
    () => children.filter((child) => matchChild(child, search)),
    [children, search],
  )
  const activeClassCount = children.reduce((sum, child) => sum + child.activeClassCount, 0)
  const averageAttendance = getAverageAttendance(children)
  const absentCount = children.reduce((sum, child) => sum + child.attendanceLast30Days.absent, 0)

  const metrics = [
    { label: 'Hồ sơ con', value: formatNumber(children.length), icon: ChildCareOutlined, color: '#F97316' },
    { label: 'Lớp đang học', value: formatNumber(activeClassCount), icon: MenuBookOutlined, color: '#4F8EF7' },
    { label: 'Chuyên cần TB', value: formatPercent(averageAttendance), icon: TrendingUpOutlined, color: '#10B981' },
    { label: 'Buổi vắng', value: formatNumber(absentCount), icon: FactCheckOutlined, color: '#EF4444' },
  ]

  const goDetail = (child: ParentChildItem) => {
    navigate({ to: '/parent/children/$studentId', params: { studentId: child.id } })
  }

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <GroupsOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Con của tôi
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Danh sách học sinh phụ huynh đang theo dõi
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Xem nhanh hồ sơ, lớp học, chuyên cần và mở chi tiết từng học sinh trong một màn hình rõ ràng.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={s.iconBox(metric.color)}>
                  <Icon />
                </Box>
                <Box minWidth={0}>
                  <Typography variant="body2" color="text.secondary" fontWeight={850}>
                    {metric.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {metric.value}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.toolbar}>
        <TextField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm theo tên, mã học sinh, số điện thoại, trường..."
          size="small"
          sx={s.searchField}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_, value: ViewMode | null) => value && setViewMode(value)}
        >
          <ToggleButton value="list" aria-label="Xem dạng danh sách">
            <Tooltip title="Danh sách">
              <ListRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Xem dạng thẻ">
            <Tooltip title="Thẻ">
              <GridViewRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {overviewQuery.isError && (
        <Alert severity="error">Chưa tải được danh sách học sinh. Vui lòng thử lại sau.</Alert>
      )}

      {overviewQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : filteredChildren.length === 0 ? (
        <Box sx={s.emptyState}>
          <ChildCareOutlined color="warning" />
          <Typography variant="subtitle1" fontWeight={950} mt={1}>
            Chưa có học sinh phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi từ khóa tìm kiếm hoặc kiểm tra liên kết phụ huynh - học sinh.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {filteredChildren.map((child, index) => {
            const color = ['#F97316', '#4F8EF7', '#10B981', '#7C3AED'][index % 4]
            return (
              <Paper key={child.id || child.fullName} elevation={0} sx={s.childCard(color)} onClick={() => goDetail(child)}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" gap={1} alignItems="center">
                    <Box component="span" sx={s.codeBadge(color)}>
                      {child.userCode || 'CHƯA CÓ MÃ'}
                    </Box>
                    <Chip
                      size="small"
                      color={child.attendanceLast30Days.attendanceRate >= 80 ? 'success' : 'warning'}
                      label={`${formatPercent(child.attendanceLast30Days.attendanceRate)} chuyên cần`}
                    />
                  </Stack>

                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Box sx={s.iconBox(color)}>
                      <SchoolOutlined />
                    </Box>
                    <Box minWidth={0}>
                      <Typography variant="h6" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                        {child.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {child.grade ? `Lớp ${child.grade}` : 'Chưa cập nhật khối'} · {child.schoolName || 'Chưa cập nhật trường'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Sinh ngày {formatDate(child.dateOfBirth)}
                      </Typography>
                    </Box>
                  </Stack>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" gap={1}>
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>
                        Chuyên cần 30 ngày
                      </Typography>
                      <Typography variant="caption" fontWeight={950}>
                        {formatPercent(child.attendanceLast30Days.attendanceRate)}
                      </Typography>
                    </Stack>
                    <Box sx={s.progressTrack} mt={0.75}>
                      <Box sx={s.progressFill(child.attendanceLast30Days.attendanceRate, color)} />
                    </Box>
                  </Box>

                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip size="small" label={`${formatNumber(child.activeClassCount)} lớp`} />
                    <Chip size="small" label={`${formatNumber(child.attendanceLast30Days.present)} có mặt`} />
                    <Chip size="small" label={`${formatNumber(child.attendanceLast30Days.absent)} vắng`} />
                  </Stack>
                </Stack>
              </Paper>
            )
          })}
        </Box>
      ) : (
        <Paper elevation={0} sx={s.tablePaper}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Học sinh</TableCell>
                  <TableCell>Trường / Khối</TableCell>
                  <TableCell>Lớp đang học</TableCell>
                  <TableCell>Chuyên cần</TableCell>
                  <TableCell>Liên hệ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredChildren.map((child) => (
                  <TableRow key={child.id || child.fullName} hover sx={s.clickableRow} onClick={() => goDetail(child)}>
                    <TableCell>
                      <Typography fontWeight={950}>{child.fullName}</Typography>
                      <Box component="span" sx={s.codeBadge('#F97316')}>
                        {child.userCode || 'N/A'}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{child.schoolName || '-'}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {child.grade ? `Lớp ${child.grade}` : 'Chưa cập nhật khối'}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatNumber(child.activeClassCount)}</TableCell>
                    <TableCell>{formatPercent(child.attendanceLast30Days.attendanceRate)}</TableCell>
                    <TableCell>{child.phone || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Stack>
  )
}
