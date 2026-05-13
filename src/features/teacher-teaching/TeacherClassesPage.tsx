import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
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
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import ListRounded from '@mui/icons-material/ListRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import TimelapseOutlined from '@mui/icons-material/TimelapseOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { getTeacherClasses } from './teacher-teaching.api'
import { teacherTeachingStyles as s } from './teacher-teaching.styles'
import type { ClassItem } from '@/features/branch-classes/types'

type ViewMode = 'list' | 'card'

const EMPTY_CLASSES: ClassItem[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function statusChip(item: ClassItem) {
  return (
    <Chip
      size="small"
      color={item.status === 'active' ? 'success' : 'default'}
      label={item.status === 'active' ? 'Đang học' : 'Đã đóng'}
    />
  )
}

export function TeacherClassesPage() {
  const navigate = useNavigate()
  const teacherId = useAuthStore((state) => state.user?.id)
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const classesQuery = useQuery({
    queryKey: ['teacher', 'classes', { teacherId, page, search, status }],
    enabled: Boolean(teacherId),
    queryFn: () =>
      getTeacherClasses({
        teacherId: teacherId ?? '',
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: status || undefined,
      }),
  })

  const classes = classesQuery.data?.data ?? EMPTY_CLASSES
  const meta = classesQuery.data?.meta

  const summary = useMemo(
    () => ({
      total: meta?.totalItems ?? classes.length,
      active: classes.filter((item) => item.status === 'active').length,
      closed: classes.filter((item) => item.status === 'closed').length,
      students: classes.reduce((sum, item) => sum + item.studentCount, 0),
    }),
    [classes, meta?.totalItems],
  )

  const goDetail = (item: ClassItem) => {
    navigate({ to: '/teacher/my-classes/$classId', params: { classId: item.id } })
  }

  const metrics = [
    { label: 'Tổng lớp', value: summary.total, icon: ClassOutlined, color: '#10B981' },
    { label: 'Đang học', value: summary.active, icon: AutoStoriesOutlined, color: '#4F8EF7' },
    { label: 'Đã đóng', value: summary.closed, icon: TimelapseOutlined, color: '#64748B' },
    { label: 'Học sinh', value: summary.students, icon: GroupsOutlined, color: '#F59E0B' },
  ]

  const renderClassMeta = (item: ClassItem) => (
    <Box sx={s.infoGrid}>
      <Typography variant="body2" color="text.secondary">
        Môn học: <strong>{item.subjectName || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Học sinh: <strong>{numberFormatter.format(item.studentCount)}</strong>
        {item.maxStudents ? ` / ${numberFormatter.format(item.maxStudents)}` : ''}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Lịch: <strong>{item.schedule || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Loại lớp: <strong>{item.classType === 'course' ? 'Khóa học' : 'Thường xuyên'}</strong>
      </Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#10B981')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <MenuBookOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Giảng dạy
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Lớp học của tôi
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Theo dõi các lớp bạn đang phụ trách, xem nhanh sĩ số, lịch học và mở chi tiết để tạo buổi học mới.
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
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={800}>
                    {metric.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={950}>
                    {numberFormatter.format(metric.value)}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.toolbar}>
        <Box sx={s.toolbarLeft}>
          <TextField
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Tìm theo tên lớp, mã lớp, môn học..."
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
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={status}
              label="Trạng thái"
              onChange={(event) => {
                setStatus(event.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">Tất cả</MenuItem>
              <MenuItem value="active">Đang học</MenuItem>
              <MenuItem value="closed">Đã đóng</MenuItem>
            </Select>
          </FormControl>
        </Box>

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

      {classesQuery.isError && <Alert severity="error">{getErrorMessage(classesQuery.error)}</Alert>}

      {classesQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : classes.length === 0 ? (
        <Box sx={s.emptyState}>
          <MenuBookOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={900} mt={1}>
            Chưa có lớp học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi bộ lọc hoặc kiểm tra lại lớp được phân công.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {classes.map((item) => (
            <Paper key={item.id} elevation={0} sx={s.itemCard('#10B981')} onClick={() => goDetail(item)}>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Box component="span" sx={s.codeBadge('#10B981')}>
                    {item.code || 'N/A'}
                  </Box>
                  {statusChip(item)}
                </Stack>
                <Box>
                  <Typography variant="h6" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {item.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.subjectName || 'Chưa cập nhật môn học'}
                  </Typography>
                </Box>
                {renderClassMeta(item)}
              </Stack>
            </Paper>
          ))}
        </Box>
      ) : (
        <Paper elevation={0} sx={s.tablePaper}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Lớp học</TableCell>
                  <TableCell>Môn học</TableCell>
                  <TableCell>Học sinh</TableCell>
                  <TableCell>Lịch học</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {classes.map((item) => (
                  <TableRow key={item.id} hover sx={s.clickableRow} onClick={() => goDetail(item)}>
                    <TableCell>
                      <Typography fontWeight={900}>{item.name}</Typography>
                      <Box component="span" sx={s.codeBadge('#10B981')}>
                        {item.code || 'N/A'}
                      </Box>
                    </TableCell>
                    <TableCell>{item.subjectName || '-'}</TableCell>
                    <TableCell>
                      {numberFormatter.format(item.studentCount)}
                      {item.maxStudents ? ` / ${numberFormatter.format(item.maxStudents)}` : ''}
                    </TableCell>
                    <TableCell>{item.schedule || '-'}</TableCell>
                    <TableCell>{statusChip(item)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {meta && meta.totalPages > 1 && (
        <Box sx={s.pagination}>
          <Typography variant="body2" color="text.secondary">
            {numberFormatter.format(meta.totalItems)} lớp học
          </Typography>
          <Pagination
            page={meta.currentPage}
            count={meta.totalPages}
            color="primary"
            onChange={(_, value) => setPage(value)}
          />
        </Box>
      )}
    </Stack>
  )
}
