import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import AddRounded from '@mui/icons-material/AddRounded'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { createClass, getClasses, getTeachers } from './branch-classes.api'
import { branchClassesStyles as s } from './branch-classes.styles'
import type { ClassFormValues, ClassItem, UserOption } from './types'

const EMPTY_FORM: ClassFormValues = {
  name: '',
  code: '',
  teacherId: '',
  subjectName: '',
  classType: 'ongoing',
  maxStudents: '',
  schedule: '',
  startDate: '',
  endDate: '',
  tuitionFee: '',
}
const EMPTY_CLASSES: ClassItem[] = []
const EMPTY_TEACHERS: UserOption[] = []

type ViewMode = 'list' | 'card'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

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
  return (
    <Chip
      size="small"
      color={item.status === 'active' ? 'success' : 'default'}
      label={item.status === 'active' ? 'Đang học' : 'Đã đóng'}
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
        limit: 10,
        search: search.trim() || undefined,
        status: status || undefined,
      }),
  })

  const teachersQuery = useQuery({
    queryKey: ['teachers', 'options'],
    queryFn: () => getTeachers(),
  })

  const classes = classesQuery.data?.data ?? EMPTY_CLASSES
  const meta = classesQuery.data?.meta
  const teachers = teachersQuery.data ?? EMPTY_TEACHERS

  const summary = useMemo(
    () => ({
      total: meta?.totalItems ?? classes.length,
      active: classes.filter((item) => item.status === 'active').length,
      closed: classes.filter((item) => item.status === 'closed').length,
    }),
    [classes, meta?.totalItems],
  )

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
      !formValues.subjectName.trim()
    ) {
      setFormError('Vui lòng nhập mã lớp, tên lớp, môn học và giáo viên.')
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
        Học phí: <strong>{formatCurrency(item.tuitionFee)}</strong>
      </Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <Box sx={s.header}>
        <Box>
          <Typography variant="h4" fontWeight={900}>
            Quản lý lớp học
          </Typography>
          <Typography variant="body2" sx={s.subtitle}>
            Theo dõi các lớp đang vận hành trong cơ sở, tạo lớp mới và mở chi tiết để quản lý
            giáo viên, học sinh, buổi học.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRounded />} sx={s.primaryAction} onClick={openCreate}>
          Thêm lớp học
        </Button>
      </Box>

      <Box sx={s.toolbar}>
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

      <Box sx={s.infoGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Tổng lớp</Typography>
          <Typography variant="h5" fontWeight={900}>{numberFormatter.format(summary.total)}</Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Đang học</Typography>
          <Typography variant="h5" fontWeight={900} color="success.main">{numberFormatter.format(summary.active)}</Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Đã đóng</Typography>
          <Typography variant="h5" fontWeight={900} color="text.secondary">{numberFormatter.format(summary.closed)}</Typography>
        </Paper>
      </Box>

      {classesQuery.isError && <Alert severity="error">{getErrorMessage(classesQuery.error)}</Alert>}

      {classesQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : classes.length === 0 ? (
        <Box sx={s.emptyState}>
          <MenuBookOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={800} mt={1}>Chưa có lớp học phù hợp</Typography>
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
                  <Box component="span" sx={s.codeBadge}>{item.code || 'N/A'}</Box>
                  {statusChip(item)}
                </Stack>
                <Box>
                  <Typography variant="h6" fontWeight={900}>{item.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{item.subjectName}</Typography>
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
                  <TableCell>Giáo viên</TableCell>
                  <TableCell>Học sinh</TableCell>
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
                          <Box component="span" sx={s.codeBadge}>{item.code || 'N/A'}</Box>
                          <Typography variant="body2" color="text.secondary">{item.subjectName}</Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell>{item.teacherName || item.teacherId || '-'}</TableCell>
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
          <Pagination page={meta.currentPage} count={meta.totalPages} color="primary" onChange={(_, value) => setPage(value)} />
        </Box>
      )}

      <Dialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} fullWidth maxWidth="md" PaperProps={{ sx: s.dialogPaper }}>
        <DialogTitle>
          <Typography variant="h6" fontWeight={900}>Thêm lớp học mới</Typography>
        </DialogTitle>
        <DialogContent dividers>
          {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
          <Box component="form" id="class-create-form" onSubmit={handleSubmit} sx={s.formGrid}>
            <TextField label="Mã lớp" value={formValues.code} onChange={(e) => handleFormChange('code', e.target.value)} required fullWidth />
            <TextField label="Tên lớp" value={formValues.name} onChange={(e) => handleFormChange('name', e.target.value)} required fullWidth />
            <TextField label="Môn học" value={formValues.subjectName} onChange={(e) => handleFormChange('subjectName', e.target.value)} required fullWidth />
            <TextField select label="Loại lớp" value={formValues.classType} onChange={(e) => handleFormChange('classType', e.target.value as ClassFormValues['classType'])} required fullWidth>
              <MenuItem value="ongoing">Lớp thường xuyên</MenuItem>
              <MenuItem value="course">Khóa học</MenuItem>
            </TextField>
            <TextField select label="Giáo viên" value={formValues.teacherId} onChange={(e) => handleFormChange('teacherId', e.target.value)} required fullWidth>
              {teachersQuery.isLoading && <MenuItem value="">Đang tải...</MenuItem>}
              {teachers.map((teacher) => (
                <MenuItem key={teacher.id} value={teacher.id}>{teacher.fullName}</MenuItem>
              ))}
            </TextField>
            <TextField label="Học phí" type="number" value={formValues.tuitionFee} onChange={(e) => handleFormChange('tuitionFee', e.target.value)} required fullWidth />
            <TextField label="Sĩ số tối đa" type="number" value={formValues.maxStudents} onChange={(e) => handleFormChange('maxStudents', e.target.value)} fullWidth />
            <TextField label="Lịch học" value={formValues.schedule} onChange={(e) => handleFormChange('schedule', e.target.value)} fullWidth />
            <TextField label="Ngày bắt đầu" type="date" value={formValues.startDate} onChange={(e) => handleFormChange('startDate', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
            <TextField label="Ngày kết thúc" type="date" value={formValues.endDate} onChange={(e) => handleFormChange('endDate', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIsCreateOpen(false)}>Hủy</Button>
          <Button type="submit" form="class-create-form" variant="contained" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo lớp'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
