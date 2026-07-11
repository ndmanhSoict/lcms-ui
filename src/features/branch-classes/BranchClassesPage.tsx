import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  InputAdornment,
  InputLabel,
  ListItemText,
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
import AddRounded from '@mui/icons-material/AddRounded'
import ArchiveOutlined from '@mui/icons-material/ArchiveOutlined'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import SchoolRounded from '@mui/icons-material/SchoolRounded'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { AppDialogActions, AppDialogHeader, dialogContentSx } from '@/components/dialog'
import { ManagementHero, ManagementMetricCard } from '@/components/management'
import { getClassroomOptions, type ClassroomItem } from '@/features/branch-classrooms'
import { createClass, getClasses, getStudents, getTeachers } from './branch-classes.api'
import { branchClassesStyles as s } from './branch-classes.styles'
import type { ClassFormValues, ClassItem, UserOption } from './types'

const EMPTY_FORM: ClassFormValues = {
  name: '',
  code: '',
  teacherId: '',
  roomId: '',
  subjectName: '',
  classType: 'ongoing',
  maxStudents: '',
  schedule: '',
  scheduleDays: [],
  startTime: '',
  endTime: '',
  startDate: '',
  endDate: '',
  tuitionFee: '',
  studentIds: [],
}
const EMPTY_CLASSES: ClassItem[] = []
const EMPTY_TEACHERS: UserOption[] = []
const EMPTY_STUDENTS: UserOption[] = []
const EMPTY_ROOMS: ClassroomItem[] = []

type ViewMode = 'list' | 'card'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const WEEKDAY_OPTIONS = [
  { value: 1, label: 'T2' },
  { value: 2, label: 'T3' },
  { value: 3, label: 'T4' },
  { value: 4, label: 'T5' },
  { value: 5, label: 'T6' },
  { value: 6, label: 'T7' },
  { value: 0, label: 'CN' },
]

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function statusChip(item: ClassItem) {
  const labelByStatus: Record<ClassItem['status'], string> = {
    active: 'Đang học',
    upcoming: 'Sắp mở',
    completed: 'Đã hoàn tất',
    cancelled: 'Đã hủy',
  }

  return (
    <Chip
      size="small"
      color={item.status === 'active' ? 'success' : 'default'}
      label={labelByStatus[item.status] ?? 'Đã đóng'}
    />
  )
}

export function BranchClassesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const branchId = useAuthStore((state) => state.user?.branchId)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [formValues, setFormValues] = useState<ClassFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classesQuery = useQuery({
    queryKey: ['classes', { page, search, status }],
    queryFn: () =>
      getClasses({
        page,
        limit: 50,
        search: search.trim() || undefined,
        status: status || undefined,
      }),
  })

  const activeClassesSummaryQuery = useQuery({
    queryKey: ['classes', 'summary', 'active', { search }],
    queryFn: () =>
      getClasses({
        page: 1,
        limit: 1,
        search: search.trim() || undefined,
        status: 'active',
      }),
    enabled: status === '',
  })

  const completedClassesSummaryQuery = useQuery({
    queryKey: ['classes', 'summary', 'completed', { search }],
    queryFn: () =>
      getClasses({
        page: 1,
        limit: 1,
        search: search.trim() || undefined,
        status: 'completed',
      }),
    enabled: status === '',
  })

  const teachersQuery = useQuery({
    queryKey: ['teachers', 'options'],
    queryFn: () => getTeachers(),
  })

  const roomsQuery = useQuery({
    queryKey: ['classrooms', 'options'],
    queryFn: () => getClassroomOptions(),
  })

  const studentsQuery = useQuery({
    queryKey: ['students', 'options', 'class-create'],
    queryFn: () => getStudents(),
  })

  const classes = classesQuery.data?.data ?? EMPTY_CLASSES
  const meta = classesQuery.data?.meta
  const teachers = teachersQuery.data ?? EMPTY_TEACHERS
  const students = studentsQuery.data ?? EMPTY_STUDENTS
  const rooms = roomsQuery.data ?? EMPTY_ROOMS

  const summary = useMemo(() => {
    const total = meta?.totalItems ?? classes.length
    if (status === 'active') return { total, active: total, closed: 0 }
    if (status === 'completed') return { total, active: 0, closed: total }

    return {
      total,
      active:
        activeClassesSummaryQuery.data?.meta.totalItems ??
        classes.filter((item) => item.status === 'active').length,
      closed:
        completedClassesSummaryQuery.data?.meta.totalItems ??
        classes.filter((item) => item.status === 'completed').length,
    }
  }, [
    activeClassesSummaryQuery.data?.meta.totalItems,
    classes,
    completedClassesSummaryQuery.data?.meta.totalItems,
    meta?.totalItems,
    status,
  ])

  const createMutation = useMutation({
    mutationFn: (values: ClassFormValues) => {
      if (!branchId) {
        throw new Error('Không xác định được cơ sở của tài khoản hiện tại.')
      }
      return createClass(values, branchId)
    },
    onSuccess: async (item) => {
      await queryClient.invalidateQueries({ queryKey: ['classes'] })
      setIsCreateOpen(false)
      setFormValues(EMPTY_FORM)
      navigate({ to: '/branch/classes/$classId', params: { classId: item.id } })
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const handleFormChange = (field: keyof ClassFormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  const handleScheduleDaysChange = (_: unknown, value: number[]) => {
    setFormValues((current) => ({ ...current, scheduleDays: value }))
  }

  const handleStudentIdsChange = (value: string | string[]) => {
    setFormValues((current) => ({
      ...current,
      studentIds: Array.isArray(value) ? value : value.split(',').filter(Boolean),
    }))
  }

  const openCreate = () => {
    setFormValues(EMPTY_FORM)
    setFormError(null)
    setIsCreateOpen(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    if (
      !formValues.name.trim() ||
      !formValues.code.trim() ||
      !formValues.teacherId ||
      !formValues.roomId ||
      !formValues.subjectName.trim() ||
      formValues.scheduleDays.length === 0 ||
      !formValues.startTime ||
      !formValues.endTime ||
      !formValues.startDate ||
      !formValues.endDate
    ) {
      setFormError(
        'Vui lòng nhập đầy đủ lớp học, giáo viên, phòng học, lịch học và khoảng ngày học.'
      )
      return
    }

    if (formValues.endTime <= formValues.startTime) {
      setFormError('Giờ kết thúc phải sau giờ bắt đầu.')
      return
    }

    if (formValues.endDate < formValues.startDate) {
      setFormError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.')
      return
    }

    createMutation.mutate(formValues)
  }

  const goDetail = (item: ClassItem) => {
    navigate({ to: '/branch/classes/$classId', params: { classId: item.id } })
  }

  const renderClassMeta = (item: ClassItem) => (
    <Box sx={s.infoGrid}>
      <Typography variant="body2" color="text.secondary">
        Giáo viên: <strong>{item.teacherName || item.teacherId || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Học sinh: <strong>{numberFormatter.format(item.studentCount)}</strong>
        {item.maxStudents ? ` / ${numberFormatter.format(item.maxStudents)}` : ''}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Lịch: <strong>{item.schedule || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Phòng: <strong>{item.roomCode || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Học phí: <strong>{formatCurrency(item.tuitionFee)}</strong>
      </Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <ManagementHero
        eyebrow="Không gian giảng dạy"
        title="Quản lý lớp học"
        helper="Theo dõi lớp đang vận hành, lịch học, giáo viên, phòng và sĩ số trong một góc nhìn rõ ràng. Mở từng lớp để quản lý học sinh và các buổi học."
        icon={<MenuBookOutlined />}
        colors={['#4F46E5', '#7C3AED']}
        badges={['Lịch học trực quan', 'Theo dõi sĩ số', 'Quản lý theo lớp']}
        action={
          <Tooltip title="Khai báo lớp, lịch và tự động tạo các buổi học">
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              sx={s.heroAction}
              onClick={openCreate}
            >
              Thêm lớp học
            </Button>
          </Tooltip>
        }
      />

      <Box sx={s.metricGrid}>
        <ManagementMetricCard
          label="Tổng lớp"
          value={numberFormatter.format(summary.total)}
          helper="Tổng số lớp phù hợp với bộ lọc hiện tại."
          icon={<SchoolRounded />}
          color="#4F8EF7"
        />
        <ManagementMetricCard
          label="Đang học"
          value={numberFormatter.format(summary.active)}
          helper="Các lớp đang diễn ra và có thể phát sinh buổi học."
          icon={<CheckCircleRounded />}
          color="#10B981"
        />
        <ManagementMetricCard
          label="Đã đóng"
          value={numberFormatter.format(summary.closed)}
          helper="Các lớp đã kết thúc hoặc ngừng vận hành."
          icon={<ArchiveOutlined />}
          color="#94A3B8"
        />
      </Box>

      <Box sx={s.toolbar}>
        <Box sx={s.toolbarHeading}>
          <Typography variant="subtitle1" fontWeight={900}>
            Danh sách lớp học
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Tìm theo tên, mã hoặc môn và chọn kiểu hiển thị dễ theo dõi nhất.
          </Typography>
        </Box>
        <Box sx={s.toolbarLeft}>
          <TextField
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Tìm theo tên, mã, môn học..."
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
              <MenuItem value="completed">Đã đóng</MenuItem>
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

      {classesQuery.isError && (
        <Alert severity="error">{getErrorMessage(classesQuery.error)}</Alert>
      )}

      {classesQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : classes.length === 0 ? (
        <Box sx={s.emptyState}>
          <MenuBookOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={800} mt={1}>
            Chưa có lớp học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi bộ lọc hoặc thêm lớp học mới.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {classes.map((item) => (
            <Paper key={item.id} elevation={0} sx={s.classCard} onClick={() => goDetail(item)}>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Box component="span" sx={s.codeBadge}>
                    {item.code || 'N/A'}
                  </Box>
                  {statusChip(item)}
                </Stack>
                <Box>
                  <Typography variant="h6" fontWeight={900}>
                    {item.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.subjectName}
                  </Typography>
                </Box>
                {renderClassMeta(item)}
                {item.maxStudents > 0 && (
                  <Tooltip
                    title={`${numberFormatter.format(item.studentCount)} / ${numberFormatter.format(item.maxStudents)} học sinh`}
                    arrow
                  >
                    <Box>
                      <Stack direction="row" justifyContent="space-between" mb={0.75}>
                        <Typography variant="caption" color="text.secondary">
                          Mức lấp đầy
                        </Typography>
                        <Typography variant="caption" fontWeight={900}>
                          {Math.min(100, Math.round((item.studentCount / item.maxStudents) * 100))}%
                        </Typography>
                      </Stack>
                      <Box sx={s.capacityTrack}>
                        <Box
                          sx={s.capacityFill(
                            Math.min(100, (item.studentCount / item.maxStudents) * 100)
                          )}
                        />
                      </Box>
                    </Box>
                  </Tooltip>
                )}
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
                  <TableCell>Giáo viên</TableCell>
                  <TableCell>Học sinh</TableCell>
                  <TableCell>Phòng</TableCell>
                  <TableCell>Lịch học</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {classes.map((item) => (
                  <TableRow key={item.id} hover sx={s.clickableRow} onClick={() => goDetail(item)}>
                    <TableCell>
                      <Stack spacing={0.75}>
                        <Typography fontWeight={800}>{item.name}</Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box component="span" sx={s.codeBadge}>
                            {item.code || 'N/A'}
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {item.subjectName}
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell>{item.teacherName || item.teacherId || '-'}</TableCell>
                    <TableCell>
                      {numberFormatter.format(item.studentCount)}
                      {item.maxStudents ? ` / ${numberFormatter.format(item.maxStudents)}` : ''}
                    </TableCell>
                    <TableCell>{item.roomCode || '-'}</TableCell>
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

      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: s.dialogPaper }}
      >
        <AppDialogHeader
          icon={<MenuBookOutlined />}
          title="Thêm lớp học mới"
          helper="Nhập lịch học, khoảng ngày và phòng học. Sau khi tạo lớp/khóa học, hệ thống tự sinh các buổi học tương ứng."
          chipLabel="Lớp mới"
          tooltip="Nếu phòng bị trùng lịch trong khoảng ngày đã chọn, hệ thống sẽ không tạo lớp/khóa học."
          onClose={() => setIsCreateOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}
          <Box component="form" id="class-create-form" onSubmit={handleSubmit} sx={s.formGrid}>
            <TextField
              label="Mã lớp"
              value={formValues.code}
              onChange={(e) => handleFormChange('code', e.target.value)}
              required
              fullWidth
              helperText="Mã ngắn để tìm kiếm nhanh, ví dụ: MATH-6A."
            />
            <TextField
              label="Tên lớp"
              value={formValues.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              required
              fullWidth
              helperText="Tên hiển thị cho nhân viên, giáo viên và phụ huynh."
            />
            <TextField
              label="Môn học"
              value={formValues.subjectName}
              onChange={(e) => handleFormChange('subjectName', e.target.value)}
              required
              fullWidth
              helperText="Ví dụ: Toán, Tiếng Anh, IELTS."
            />
            <TextField
              select
              label="Loại lớp"
              value={formValues.classType}
              onChange={(e) =>
                handleFormChange('classType', e.target.value as ClassFormValues['classType'])
              }
              required
              fullWidth
            >
              <MenuItem value="ongoing">Lớp thường xuyên</MenuItem>
              <MenuItem value="course">Khóa học</MenuItem>
            </TextField>
            <TextField
              select
              label="Giáo viên"
              value={formValues.teacherId}
              onChange={(e) => handleFormChange('teacherId', e.target.value)}
              required
              fullWidth
              helperText="Người phụ trách lớp/khóa học."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            >
              {teachersQuery.isLoading && <MenuItem value="">Đang tải...</MenuItem>}
              {teachers.map((teacher) => (
                <MenuItem key={teacher.id} value={teacher.id}>
                  {teacher.fullName}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Phòng học"
              value={formValues.roomId}
              onChange={(e) => handleFormChange('roomId', e.target.value)}
              required
              fullWidth
              helperText="Thông tin phòng sẽ đi kèm lớp học/khóa học."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MeetingRoomOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            >
              {roomsQuery.isLoading && <MenuItem value="">Đang tải...</MenuItem>}
              {rooms.map((room) => (
                <MenuItem key={room.id} value={room.id}>
                  {room.code} · {numberFormatter.format(room.capacity)} chỗ
                </MenuItem>
              ))}
            </TextField>
            <FormControl fullWidth sx={s.fullRow}>
              <InputLabel>Học sinh thêm vào lớp</InputLabel>
              <Select
                multiple
                value={formValues.studentIds}
                label="Học sinh thêm vào lớp"
                onChange={(event) => handleStudentIdsChange(event.target.value)}
                renderValue={(selected) =>
                  selected
                    .map((id) => students.find((student) => student.id === id)?.fullName || id)
                    .join(', ')
                }
              >
                {studentsQuery.isLoading && <MenuItem value="">Đang tải...</MenuItem>}
                {students.map((student) => (
                  <MenuItem key={student.id} value={student.id}>
                    <Checkbox checked={formValues.studentIds.includes(student.id)} />
                    <ListItemText
                      primary={student.fullName}
                      secondary={student.userCode || student.email || student.phone}
                    />
                  </MenuItem>
                ))}
              </Select>
              <Typography variant="caption" color="text.secondary" mt={0.75}>
                Với khóa học, hệ thống sẽ tự tạo phiếu học phí cho các học sinh được chọn ngay sau khi tạo lớp.
              </Typography>
            </FormControl>
            <TextField
              label="Học phí"
              type="number"
              value={formValues.tuitionFee}
              onChange={(e) => handleFormChange('tuitionFee', e.target.value)}
              required
              fullWidth
              helperText="Mức học phí dự kiến cho lớp/khóa học."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PaymentsOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Sĩ số tối đa"
              type="number"
              value={formValues.maxStudents}
              onChange={(e) => handleFormChange('maxStudents', e.target.value)}
              fullWidth
              helperText="Thông tin tham khảo, không kiểm tra với sức chứa phòng."
            />
            <Box sx={{ gridColumn: '1 / -1' }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <EventAvailableOutlined color="primary" fontSize="small" />
                <Typography variant="subtitle2" fontWeight={900}>
                  Lịch học trong tuần
                </Typography>
              </Stack>
              <ToggleButtonGroup
                value={formValues.scheduleDays}
                onChange={handleScheduleDaysChange}
                size="small"
                sx={{
                  flexWrap: 'wrap',
                  gap: 1,
                  '& .MuiToggleButtonGroup-grouped': {
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                  },
                }}
              >
                {WEEKDAY_OPTIONS.map((day) => (
                  <ToggleButton
                    key={day.value}
                    value={day.value}
                    aria-label={day.label}
                    sx={{ minWidth: 48, fontWeight: 900 }}
                  >
                    {day.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Typography variant="caption" color="text.secondary" display="block" mt={0.75}>
                Hệ thống sẽ tự tạo buổi học cho từng ngày khớp với các thứ đã chọn trong khoảng ngày
                bắt đầu-kết thúc.
              </Typography>
            </Box>
            <TextField
              label="Giờ bắt đầu"
              type="time"
              value={formValues.startTime}
              onChange={(e) => handleFormChange('startTime', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
              helperText="Khung giờ này sẽ dùng để kiểm tra trùng phòng."
            />
            <TextField
              label="Giờ kết thúc"
              type="time"
              value={formValues.endTime}
              onChange={(e) => handleFormChange('endTime', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
              helperText="Phải sau giờ bắt đầu."
            />
            <TextField
              label="Ngày bắt đầu"
              type="date"
              value={formValues.startDate}
              onChange={(e) => handleFormChange('startDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
              helperText="Ngày bắt đầu áp dụng lịch học."
            />
            <TextField
              label="Ngày kết thúc"
              type="date"
              value={formValues.endDate}
              onChange={(e) => handleFormChange('endDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
              helperText="Hệ thống chỉ kiểm tra trùng phòng trong khoảng ngày này."
            />
          </Box>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setIsCreateOpen(false)}>Hủy</Button>
          <Tooltip title="Tạo lớp và mở trang chi tiết để tiếp tục quản lý">
            <span>
              <Button
                type="submit"
                form="class-create-form"
                variant="contained"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Đang tạo...' : 'Tạo lớp và buổi học'}
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
