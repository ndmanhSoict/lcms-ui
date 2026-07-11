import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  IconButton,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import ChairAltRounded from '@mui/icons-material/ChairAltRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import PauseCircleOutlineRounded from '@mui/icons-material/PauseCircleOutlineRounded'
import PeopleAltOutlined from '@mui/icons-material/PeopleAltOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import {
  AppDialogActions,
  AppDialogHeader,
  appDialogPaperSx,
  dialogContentSx,
} from '@/components/dialog'
import { ManagementHero, ManagementMetricCard } from '@/components/management'
import {
  createClassroom,
  deleteClassroom,
  getClassrooms,
  updateClassroom,
} from './branch-classrooms.api'
import { branchClassroomsStyles as s } from './branch-classrooms.styles'
import type { ClassroomFormValues, ClassroomItem } from './types'

type ModalMode = 'create' | 'edit'

const EMPTY_FORM: ClassroomFormValues = {
  code: '',
  capacity: '',
  detail: '',
  isActive: true,
}
const EMPTY_CLASSROOMS: ClassroomItem[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function toForm(item: ClassroomItem): ClassroomFormValues {
  return {
    code: item.code,
    capacity: String(item.capacity || ''),
    detail: item.detail,
    isActive: item.isActive,
  }
}

function statusChip(item: ClassroomItem) {
  return (
    <Chip
      size="small"
      color={item.isActive ? 'success' : 'default'}
      label={item.isActive ? 'Đang dùng' : 'Tạm dừng'}
    />
  )
}

export function BranchClassroomsPage() {
  const queryClient = useQueryClient()
  const branchId = useAuthStore((state) => state.user?.branchId)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState('')
  const [modalMode, setModalMode] = useState<ModalMode>('create')
  const [selected, setSelected] = useState<ClassroomItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formValues, setFormValues] = useState<ClassroomFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classroomsQuery = useQuery({
    queryKey: ['classrooms', { page, search, isActive }],
    queryFn: () =>
      getClassrooms({
        page,
        limit: 50,
        search: search.trim() || undefined,
        isActive: isActive || undefined,
      }),
  })

  const activeClassroomsSummaryQuery = useQuery({
    queryKey: ['classrooms', 'summary', 'active', { search }],
    queryFn: () =>
      getClassrooms({
        page: 1,
        limit: 1,
        search: search.trim() || undefined,
        isActive: 'true',
      }),
    enabled: isActive === '',
  })

  const classrooms = classroomsQuery.data?.data ?? EMPTY_CLASSROOMS
  const meta = classroomsQuery.data?.meta

  const summary = useMemo(() => {
    const total = meta?.totalItems ?? classrooms.length
    const active =
      isActive === 'true'
        ? total
        : isActive === 'false'
          ? 0
          : activeClassroomsSummaryQuery.data?.meta.totalItems ??
            classrooms.filter((item) => item.isActive).length

    return {
      total,
      active,
      seats: classrooms.reduce((sum, item) => sum + item.capacity, 0),
    }
  }, [
    activeClassroomsSummaryQuery.data?.meta.totalItems,
    classrooms,
    isActive,
    meta?.totalItems,
  ])

  const createMutation = useMutation({
    mutationFn: () => createClassroom(formValues, branchId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['classrooms'] })
      setIsDialogOpen(false)
      setFormValues(EMPTY_FORM)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!selected) throw new Error('Không xác định được phòng học cần cập nhật.')
      return updateClassroom(selected.id, formValues)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['classrooms'] })
      setIsDialogOpen(false)
      setSelected(null)
      setFormValues(EMPTY_FORM)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteClassroom(id),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['classrooms'] }),
  })

  const openCreate = () => {
    setModalMode('create')
    setSelected(null)
    setFormValues(EMPTY_FORM)
    setFormError(null)
    setIsDialogOpen(true)
  }

  const openEdit = (item: ClassroomItem) => {
    setModalMode('edit')
    setSelected(item)
    setFormValues(toForm(item))
    setFormError(null)
    setIsDialogOpen(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    if (!formValues.code.trim() || !formValues.capacity || Number(formValues.capacity) <= 0) {
      setFormError('Vui lòng nhập mã phòng và sức chứa hợp lệ.')
      return
    }
    if (modalMode === 'edit') updateMutation.mutate()
    else createMutation.mutate()
  }

  const handleDelete = (item: ClassroomItem) => {
    if (!window.confirm(`Xóa phòng ${item.code}? Phòng đang được dùng sẽ không thể xóa.`)) return
    deleteMutation.mutate(item.id)
  }

  return (
    <Stack sx={s.page}>
      <ManagementHero
        eyebrow="Không gian vận hành"
        title="Phòng học"
        helper="Quản lý mã phòng, sức chứa, trạng thái và ghi chú thiết bị để xếp lớp, khóa học và buổi học hợp lý hơn."
        icon={<MeetingRoomOutlined />}
        colors={['#0284C7', '#0F766E']}
        badges={['Sức chứa rõ ràng', 'Trạng thái tức thời', 'Sẵn sàng xếp lịch']}
        action={
          <Tooltip title="Tạo phòng mới cho cơ sở">
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              sx={s.heroAction}
              onClick={openCreate}
            >
              Thêm phòng học
            </Button>
          </Tooltip>
        }
      />

      <Box sx={s.metricGrid}>
        <ManagementMetricCard
          label="Tổng phòng"
          value={numberFormatter.format(summary.total)}
          helper="Tổng số phòng phù hợp với bộ lọc hiện tại."
          icon={<GridViewRounded />}
          color="#0284C7"
        />
        <ManagementMetricCard
          label="Đang sử dụng"
          value={numberFormatter.format(summary.active)}
          helper="Phòng đang sẵn sàng để xếp lịch học mới."
          icon={<CheckCircleRounded />}
          color="#10B981"
        />
        <ManagementMetricCard
          label="Tổng sức chứa"
          value={numberFormatter.format(summary.seats)}
          helper="Tổng số chỗ của các phòng đang hiển thị trên trang."
          icon={<ChairAltRounded />}
          color="#F59E0B"
        />
      </Box>

      <Paper elevation={0} sx={s.toolbar}>
        <Box>
          <Typography variant="subtitle1" fontWeight={900}>
            Danh mục phòng học
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Tìm nhanh theo mã phòng hoặc lọc theo khả năng sử dụng.
          </Typography>
        </Box>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <TextField
            size="small"
            placeholder="Tìm theo mã phòng..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            sx={{ width: { xs: '100%', md: 300 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 170 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={isActive}
              label="Trạng thái"
              onChange={(event) => {
                setIsActive(event.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">Tất cả</MenuItem>
              <MenuItem value="true">Đang dùng</MenuItem>
              <MenuItem value="false">Tạm dừng</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {classroomsQuery.isError && (
        <Alert severity="error">{getErrorMessage(classroomsQuery.error)}</Alert>
      )}
      {deleteMutation.isError && (
        <Alert severity="error">{getErrorMessage(deleteMutation.error)}</Alert>
      )}

      {classroomsQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : classrooms.length === 0 ? (
        <Box sx={s.emptyState}>
          <MeetingRoomOutlined color="primary" sx={{ fontSize: 44 }} />
          <Typography variant="subtitle1" fontWeight={900} mt={1}>
            Chưa có phòng học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thêm phòng học để bắt đầu xếp lớp và buổi học.
          </Typography>
        </Box>
      ) : (
        <Box sx={s.roomGrid}>
          {classrooms.map((item) => (
            <Paper key={item.id} elevation={0} sx={s.roomCard(item.isActive)}>
              <Stack spacing={2.25}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  gap={2}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box sx={s.roomIcon(item.isActive)}>
                      <MeetingRoomOutlined />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={800}>
                        PHÒNG HỌC
                      </Typography>
                      <Typography variant="h5" fontWeight={950}>
                        {item.code}
                      </Typography>
                    </Box>
                  </Stack>
                  {statusChip(item)}
                </Stack>

                <Box sx={s.capacityBox}>
                  <PeopleAltOutlined />
                  <Box>
                    <Typography variant="h6" fontWeight={950}>
                      {numberFormatter.format(item.capacity)} chỗ
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Sức chứa tham khảo khi xếp lớp
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={s.detailText}>
                  {item.detail || 'Chưa có ghi chú về thiết bị hoặc vị trí phòng.'}
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    {item.isActive ? (
                      <CheckCircleRounded color="success" fontSize="small" />
                    ) : (
                      <PauseCircleOutlineRounded color="disabled" fontSize="small" />
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {item.isActive ? 'Sẵn sàng xếp lịch' : 'Không dùng cho lịch mới'}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Sửa thông tin phòng">
                      <IconButton color="primary" size="small" onClick={() => openEdit(item)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa phòng nếu chưa được sử dụng">
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleDelete(item)}
                        disabled={deleteMutation.isPending}
                      >
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Box>
      )}

      {meta && meta.totalPages > 1 && (
        <Box sx={s.pagination}>
          <Typography variant="body2" color="text.secondary">
            {numberFormatter.format(meta.totalItems)} phòng học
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
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<MeetingRoomOutlined />}
          title={modalMode === 'edit' ? 'Cập nhật phòng học' : 'Thêm phòng học'}
          helper="Khai báo mã phòng, sức chứa và ghi chú để hệ thống gắn phòng vào lớp, khóa học và buổi học."
          chipLabel={modalMode === 'edit' ? 'Chỉnh sửa' : 'Phòng mới'}
          tooltip="Phòng đang tạm dừng sẽ không nên dùng cho lịch học mới."
          onClose={() => setIsDialogOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}
          <Box
            component="form"
            id="classroom-form"
            onSubmit={handleSubmit}
            sx={{ display: 'grid', gap: 2, pt: 0.5 }}
          >
            <TextField
              label="Mã phòng"
              value={formValues.code}
              onChange={(event) =>
                setFormValues((current) => ({ ...current, code: event.target.value }))
              }
              required
              fullWidth
              helperText="Ví dụ: A101, LAB-02, P.Thảo luận 3."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MeetingRoomOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Sức chứa"
              type="number"
              value={formValues.capacity}
              onChange={(event) =>
                setFormValues((current) => ({ ...current, capacity: event.target.value }))
              }
              required
              fullWidth
              inputProps={{ min: 1 }}
              helperText="Chỉ dùng để tham khảo khi xếp lịch, không chặn sĩ số."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PeopleAltOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Thông tin chi tiết"
              value={formValues.detail}
              onChange={(event) =>
                setFormValues((current) => ({ ...current, detail: event.target.value }))
              }
              multiline
              minRows={3}
              fullWidth
              helperText="Ghi chú thiết bị, tầng, khu vực hoặc lưu ý sử dụng phòng."
            />
            <TextField
              select
              label="Trạng thái"
              value={formValues.isActive ? 'true' : 'false'}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  isActive: event.target.value === 'true',
                }))
              }
              fullWidth
              helperText="Chọn tạm dừng nếu phòng đang bảo trì hoặc chưa sẵn sàng."
            >
              <MenuItem value="true">Đang dùng</MenuItem>
              <MenuItem value="false">Tạm dừng</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setIsDialogOpen(false)}>Hủy</Button>
          <Tooltip
            title={modalMode === 'edit' ? 'Lưu thông tin phòng học' : 'Tạo phòng học cho cơ sở'}
          >
            <span>
              <Button
                type="submit"
                form="classroom-form"
                variant="contained"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? 'Đang lưu...'
                  : modalMode === 'edit'
                    ? 'Lưu thay đổi'
                    : 'Tạo phòng'}
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
