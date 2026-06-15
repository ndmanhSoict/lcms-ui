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
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import ListRounded from '@mui/icons-material/ListRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { getParentClasses, type ParentClassView } from './parent-classes.utils'
import { parentClassesStyles as s } from './parent-classes.styles'

type ViewMode = 'card' | 'list'

const numberFormatter = new Intl.NumberFormat('vi-VN')

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function getStatusLabel(status: string) {
  if (status === 'active') return 'Đang học'
  if (status === 'upcoming') return 'Sắp mở'
  if (status === 'closed' || status === 'completed') return 'Đã kết thúc'
  return status || 'Đang học'
}

function getClassTypeLabel(classType: string) {
  return classType === 'course' ? 'Khóa học' : 'Lớp định kỳ'
}

function matchClass(classItem: ParentClassView, search: string, childId: string, status: string) {
  const keyword = search.trim().toLowerCase()
  const matchesKeyword =
    !keyword ||
    [
      classItem.name,
      classItem.code,
      classItem.subjectName,
      classItem.teacherName,
      classItem.schedule,
      ...classItem.children.map((child) => child.fullName),
    ].some((value) => value.toLowerCase().includes(keyword))

  const matchesChild = !childId || classItem.children.some((child) => child.id === childId)
  const matchesStatus = !status || classItem.status === status

  return matchesKeyword && matchesChild && matchesStatus
}

export function ParentClassesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [childId, setChildId] = useState('')
  const [status, setStatus] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('card')

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const classes = useMemo(() => getParentClasses(children), [children])
  const filteredClasses = useMemo(
    () => classes.filter((classItem) => matchClass(classItem, search, childId, status)),
    [childId, classes, search, status],
  )

  const summary = useMemo(
    () => ({
      total: classes.length,
      active: classes.filter((item) => item.status === 'active').length,
      students: new Set(classes.flatMap((item) => item.children.map((child) => child.id))).size,
      sessions: (overviewQuery.data?.schedule.todaySessions.length ?? 0) +
        (overviewQuery.data?.schedule.upcomingSessions.length ?? 0),
    }),
    [classes, overviewQuery.data],
  )

  const metrics = [
    { label: 'Lớp của con', value: summary.total, icon: MenuBookOutlined, color: '#4F8EF7' },
    { label: 'Đang học', value: summary.active, icon: AutoStoriesOutlined, color: '#10B981' },
    { label: 'Học sinh liên quan', value: summary.students, icon: ChildCareOutlined, color: '#F97316' },
    { label: 'Lịch sắp tới', value: summary.sessions, icon: CalendarMonthOutlined, color: '#7C3AED' },
  ]

  const goDetail = (classItem: ParentClassView) => {
    navigate({ to: '/parent/classes/$classId', params: { classId: classItem.id } })
  }

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <MenuBookOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Lớp học của con
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Các lớp học phụ huynh đang theo dõi
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Gom lớp từ hồ sơ từng học sinh để phụ huynh xem môn học, giáo viên, lịch học và mở chi tiết nhanh.
              </Typography>
            </Box>
          </Stack>
          <Chip icon={<GroupsOutlined />} label={`${formatNumber(children.length)} hồ sơ con`} sx={s.heroChip} />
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
                  <Typography variant="h5" fontWeight={950}>
                    {formatNumber(metric.value)}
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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm theo lớp, môn học, giáo viên, tên con..."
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
          <FormControl size="small" sx={{ minWidth: 170 }}>
            <InputLabel>Học sinh</InputLabel>
            <Select value={childId} label="Học sinh" onChange={(event) => setChildId(event.target.value)}>
              <MenuItem value="">Tất cả</MenuItem>
              {children.map((child) => (
                <MenuItem key={child.id} value={child.id}>
                  {child.fullName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select value={status} label="Trạng thái" onChange={(event) => setStatus(event.target.value)}>
              <MenuItem value="">Tất cả</MenuItem>
              <MenuItem value="active">Đang học</MenuItem>
              <MenuItem value="upcoming">Sắp mở</MenuItem>
              <MenuItem value="completed">Đã kết thúc</MenuItem>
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

      {overviewQuery.isError && <Alert severity="error">Chưa tải được danh sách lớp học.</Alert>}

      {overviewQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : filteredClasses.length === 0 ? (
        <Box sx={s.emptyState}>
          <MenuBookOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={950} mt={1}>
            Chưa có lớp học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi bộ lọc hoặc kiểm tra hồ sơ lớp đang học của con.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {filteredClasses.map((classItem, index) => {
            const color = ['#4F8EF7', '#10B981', '#F97316', '#7C3AED'][index % 4]
            return (
              <Paper key={classItem.id} elevation={0} sx={s.classCard(color)} onClick={() => goDetail(classItem)}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" gap={1} alignItems="center">
                    <Box component="span" sx={s.codeBadge(color)}>
                      {classItem.code || 'N/A'}
                    </Box>
                    <Chip size="small" color={classItem.status === 'active' ? 'success' : 'default'} label={getStatusLabel(classItem.status)} />
                  </Stack>

                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Box sx={s.iconBox(color)}>
                      <SchoolOutlined />
                    </Box>
                    <Box minWidth={0}>
                      <Typography variant="h6" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                        {classItem.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {classItem.subjectName} · {classItem.teacherName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getClassTypeLabel(classItem.classType)}
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography variant="body2" color="text.secondary" sx={{ minHeight: 42 }}>
                    {classItem.schedule}
                  </Typography>

                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {classItem.children.map((child) => (
                      <Chip key={child.id} size="small" icon={<ChildCareOutlined />} label={child.fullName} />
                    ))}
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
                  <TableCell>Lớp học</TableCell>
                  <TableCell>Môn / Giáo viên</TableCell>
                  <TableCell>Học sinh</TableCell>
                  <TableCell>Lịch học</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredClasses.map((classItem) => (
                  <TableRow key={classItem.id} hover sx={s.clickableRow} onClick={() => goDetail(classItem)}>
                    <TableCell>
                      <Typography fontWeight={950}>{classItem.name}</Typography>
                      <Box component="span" sx={s.codeBadge('#4F8EF7')}>
                        {classItem.code || 'N/A'}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{classItem.subjectName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {classItem.teacherName}
                      </Typography>
                    </TableCell>
                    <TableCell>{classItem.children.map((child) => child.fullName).join(', ')}</TableCell>
                    <TableCell>{classItem.schedule}</TableCell>
                    <TableCell>
                      <Chip size="small" color={classItem.status === 'active' ? 'success' : 'default'} label={getStatusLabel(classItem.status)} />
                    </TableCell>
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
