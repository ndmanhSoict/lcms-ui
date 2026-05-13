import { FormEvent, JSX, MouseEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
  Divider,
  IconButton,
  InputAdornment,
  Pagination,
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
import AddRounded from '@mui/icons-material/AddRounded'
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import PowerSettingsNewRounded from '@mui/icons-material/PowerSettingsNewRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import { AxiosError } from 'axios'
import {
  createBranch,
  getBranchById,
  getBranchOverview,
  getBranches,
  toggleBranchActive,
  updateBranch,
} from './admin-branches.api'
import { adminBranchesStyles as s } from './admin-branches.styles'
import type { Branch, BranchFormValues } from './types'

const EMPTY_FORM: BranchFormValues = {
  name: '',
  code: '',
  address: '',
  phone: '',
  email: '',
}
const EMPTY_BRANCHES: Branch[] = []

type ViewMode = 'list' | 'card'
type ModalMode = 'create' | 'view' | 'edit'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công. Vui lòng thử lại.'
  }

  if (error instanceof Error) return error.message

  return 'Thao tác chưa thành công. Vui lòng thử lại.'
}

function toFormValues(branch: Branch): BranchFormValues {
  return {
    name: branch.name,
    code: branch.code,
    address: branch.address,
    phone: branch.phone,
    email: branch.email,
  }
}

export function AdminBranchesPage() {
  const queryClient = useQueryClient()
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalMode, setModalMode] = useState<ModalMode>('view')
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<BranchFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const branchesQuery = useQuery({
    queryKey: ['branches', { page, search }],
    queryFn: () => getBranches({ page, limit: 10, search: search.trim() || undefined }),
  })

  const branchDetailQuery = useQuery({
    queryKey: ['branches', selectedBranchId],
    queryFn: () => getBranchById(selectedBranchId!),
    enabled: Boolean(selectedBranchId),
  })

  const branchOverviewQuery = useQuery({
    queryKey: ['branches', selectedBranchId, 'overview'],
    queryFn: () => getBranchOverview(selectedBranchId!),
    enabled: Boolean(selectedBranchId),
  })

  const branches = branchesQuery.data?.data ?? EMPTY_BRANCHES
  const meta = branchesQuery.data?.meta
  const selectedBranch =
    branchDetailQuery.data ?? branches.find((branch) => branch.id === selectedBranchId) ?? null
  const overview = branchOverviewQuery.data

  const summary = useMemo(
    () => ({
      total: meta?.totalItems ?? branches.length,
      active: branches.filter((branch) => branch.isActive).length,
      inactive: branches.filter((branch) => !branch.isActive).length,
    }),
    [branches, meta?.totalItems],
  )

  const createMutation = useMutation({
    mutationFn: createBranch,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branches'] })
      closeModal()
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Omit<BranchFormValues, 'code'> }) =>
      updateBranch(id, values),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['branches'] }),
        queryClient.invalidateQueries({ queryKey: ['branches', variables.id] }),
        queryClient.invalidateQueries({ queryKey: ['branches', variables.id, 'overview'] }),
      ])
      setModalMode('view')
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const toggleActiveMutation = useMutation({
    mutationFn: toggleBranchActive,
    onSuccess: async (_, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['branches'] }),
        queryClient.invalidateQueries({ queryKey: ['branches', id] }),
        queryClient.invalidateQueries({ queryKey: ['branches', id, 'overview'] }),
      ])
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const isSaving = createMutation.isPending || updateMutation.isPending
  const isModalOpen = modalMode === 'create' || Boolean(selectedBranchId)

  const openCreateModal = () => {
    setSelectedBranchId(null)
    setModalMode('create')
    setFormValues(EMPTY_FORM)
    setFormError(null)
  }

  const openDetailModal = (branch: Branch) => {
    setSelectedBranchId(branch.id)
    setModalMode('view')
    setFormError(null)
  }

  const openEditModal = (event: MouseEvent, branch: Branch) => {
    event.stopPropagation()
    setSelectedBranchId(branch.id)
    setFormValues(toFormValues(branch))
    setModalMode('edit')
    setFormError(null)
  }

  function closeModal() {
    setSelectedBranchId(null)
    setModalMode('view')
    setFormValues(EMPTY_FORM)
    setFormError(null)
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleFormChange = (field: keyof BranchFormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    const values = {
      name: formValues.name.trim(),
      code: formValues.code.trim(),
      address: formValues.address.trim(),
      phone: formValues.phone.trim(),
      email: formValues.email.trim(),
    }

    if (!values.name || (modalMode === 'create' && !values.code)) {
      setFormError('Vui lòng nhập tên cơ sở và mã cơ sở.')
      return
    }

    if (modalMode === 'create') {
      createMutation.mutate(values)
      return
    }

    if (!selectedBranchId) return

    updateMutation.mutate({
      id: selectedBranchId,
      values: {
        name: values.name,
        address: values.address,
        phone: values.phone,
        email: values.email,
      },
    })
  }

  const handleToggleActive = (event: MouseEvent, branch: Branch) => {
    event.stopPropagation()
    setFormError(null)
    toggleActiveMutation.mutate(branch.id)
  }

  const handleEditClick = () => {
    if (!selectedBranch) return
    setFormValues(toFormValues(selectedBranch))
    setFormError(null)
    setModalMode('edit')
  }

  const renderBranchStatus = (branch: Branch) => (
    <Chip
      size="small"
      color={branch.isActive ? 'success' : 'default'}
      label={branch.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
    />
  )

  const renderInfoLine = (icon: JSX.Element, text: string) => (
    <Box sx={s.infoLine}>
      {icon}
      <Typography variant="body2">{text || '-'}</Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <Box sx={s.header}>
        <Box sx={s.titleCopy}>
          <Typography variant="h4" fontWeight={900}>
            Quản lý cơ sở
          </Typography>
          <Typography variant="body2" sx={s.subtitle}>
            Theo dõi danh sách cơ sở, xem thông tin vận hành, cập nhật hồ sơ và
            kích hoạt hoặc tạm dừng cơ sở trong hệ thống.
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="large"
          startIcon={<AddRounded />}
          sx={s.primaryAction}
          onClick={openCreateModal}
        >
          Thêm cơ sở
        </Button>
      </Box>

      <Box sx={s.summaryGrid}>
        <Paper elevation={0} sx={s.summaryCard}>
          <Typography variant="body2" color="text.secondary">
            Tổng cơ sở
          </Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75}>
            {numberFormatter.format(summary.total)}
          </Typography>
        </Paper>
        <Paper elevation={0} sx={s.summaryCard}>
          <Typography variant="body2" color="text.secondary">
            Đang hoạt động
          </Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75} color="success.main">
            {numberFormatter.format(summary.active)}
          </Typography>
        </Paper>
        <Paper elevation={0} sx={s.summaryCard}>
          <Typography variant="body2" color="text.secondary">
            Tạm dừng
          </Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75} color="text.secondary">
            {numberFormatter.format(summary.inactive)}
          </Typography>
        </Paper>
      </Box>

      <Box sx={s.toolbar}>
        <TextField
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Tìm theo tên, mã, email..."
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
          sx={s.viewToggle}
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

        <Button
          variant="outlined"
          startIcon={<AddRounded />}
          onClick={openCreateModal}
          sx={{ display: { xs: 'inline-flex', lg: 'none' }, alignSelf: 'flex-start' }}
        >
          Thêm cơ sở
        </Button>
      </Box>

      {branchesQuery.isError && (
        <Alert severity="error">{getErrorMessage(branchesQuery.error)}</Alert>
      )}

      {branchesQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : branches.length === 0 ? (
        <Box sx={s.emptyState}>
          <ApartmentOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={800} mt={1}>
            Chưa có cơ sở phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi từ khóa tìm kiếm hoặc thêm cơ sở mới.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {branches.map((branch) => (
            <Paper
              key={branch.id}
              elevation={0}
              sx={s.branchCard}
              onClick={() => openDetailModal(branch)}
            >
              <Stack spacing={2}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                  <Box minWidth={0}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <Box component="span" sx={s.codeBadge}>
                        {branch.code || 'N/A'}
                      </Box>
                      {renderBranchStatus(branch)}
                    </Stack>
                    <Typography variant="h6" fontWeight={900} noWrap>
                      {branch.name}
                    </Typography>
                  </Box>

                  <Tooltip title={branch.isActive ? 'Tạm dừng cơ sở' : 'Kích hoạt cơ sở'}>
                    <IconButton
                      size="small"
                      onClick={(event) => handleToggleActive(event, branch)}
                      disabled={toggleActiveMutation.isPending}
                    >
                      <PowerSettingsNewRounded fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sửa cơ sở">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={(event) => openEditModal(event, branch)}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <Stack spacing={1}>
                  {renderInfoLine(<LocationOnOutlined />, branch.address)}
                  {renderInfoLine(<PhoneOutlined />, branch.phone)}
                  {renderInfoLine(<EmailOutlined />, branch.email)}
                </Stack>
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
                  <TableCell>Cơ sở</TableCell>
                  <TableCell>Liên hệ</TableCell>
                  <TableCell>Địa chỉ</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {branches.map((branch) => (
                  <TableRow
                    key={branch.id}
                    hover
                    sx={s.clickableRow}
                    onClick={() => openDetailModal(branch)}
                  >
                    <TableCell>
                      <Stack spacing={0.75}>
                        <Typography fontWeight={800}>{branch.name}</Typography>
                        <Box component="span" sx={s.codeBadge}>
                          {branch.code || 'N/A'}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Typography variant="body2">{branch.phone || '-'}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {branch.email || '-'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {branch.address || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>{renderBranchStatus(branch)}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Sửa cơ sở">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={(event) => openEditModal(event, branch)}
                          >
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={branch.isActive ? 'Tạm dừng cơ sở' : 'Kích hoạt cơ sở'}>
                          <IconButton
                            size="small"
                            onClick={(event) => handleToggleActive(event, branch)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            <PowerSettingsNewRounded fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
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
            {numberFormatter.format(meta.totalItems)} cơ sở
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
        open={isModalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: s.dialogPaper }}
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Box>
              <Typography variant="h6" fontWeight={900}>
                {modalMode === 'create'
                  ? 'Thêm cơ sở mới'
                  : modalMode === 'edit'
                    ? 'Chỉnh sửa cơ sở'
                    : selectedBranch?.name || 'Chi tiết cơ sở'}
              </Typography>
              {modalMode !== 'create' && selectedBranch && (
                <Typography variant="body2" color="text.secondary">
                  {selectedBranch.code || 'N/A'} · {selectedBranch.email || 'Chưa có email'}
                </Typography>
              )}
            </Box>
            {modalMode === 'view' && selectedBranch && (
              <Tooltip title="Sửa cơ sở">
                <IconButton color="primary" onClick={handleEditClick}>
                  <EditOutlined />
                </IconButton>
              </Tooltip>
            )}
            <IconButton onClick={closeModal}>
              <CloseRounded />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent dividers>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}

          {modalMode === 'create' || modalMode === 'edit' ? (
            <Box component="form" id="branch-form" onSubmit={handleSubmit}>
              <Box sx={s.formGrid}>
                <TextField
                  label="Tên cơ sở"
                  value={formValues.name}
                  onChange={(event) => handleFormChange('name', event.target.value)}
                  required
                  fullWidth
                />
                <TextField
                  label="Mã cơ sở"
                  value={formValues.code}
                  onChange={(event) => handleFormChange('code', event.target.value)}
                  required={modalMode === 'create'}
                  disabled={modalMode === 'edit'}
                  fullWidth
                />
                <TextField
                  label="Số điện thoại"
                  value={formValues.phone}
                  onChange={(event) => handleFormChange('phone', event.target.value)}
                  fullWidth
                />
                <TextField
                  label="Email"
                  type="email"
                  value={formValues.email}
                  onChange={(event) => handleFormChange('email', event.target.value)}
                  fullWidth
                />
                <TextField
                  label="Địa chỉ"
                  value={formValues.address}
                  onChange={(event) => handleFormChange('address', event.target.value)}
                  sx={s.fullRow}
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Box>
            </Box>
          ) : branchDetailQuery.isLoading ? (
            <Stack alignItems="center" py={6}>
              <CircularProgress />
            </Stack>
          ) : selectedBranch ? (
            <Stack spacing={2.5}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                {renderBranchStatus(selectedBranch)}
                <Typography variant="body2" color="text.secondary">
                  Tạo ngày {formatDate(selectedBranch.createdAt)} · Cập nhật {formatDate(selectedBranch.updatedAt)}
                </Typography>
              </Stack>

              <Box sx={s.detailGrid}>
                <Box sx={s.detailPanel}>
                  <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
                    Thông tin liên hệ
                  </Typography>
                  <Stack spacing={1}>
                    {renderInfoLine(<LocationOnOutlined />, selectedBranch.address)}
                    {renderInfoLine(<PhoneOutlined />, selectedBranch.phone)}
                    {renderInfoLine(<EmailOutlined />, selectedBranch.email)}
                  </Stack>
                </Box>

                <Box sx={s.detailPanel}>
                  <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
                    Chủ cơ sở
                  </Typography>
                  {branchOverviewQuery.isLoading ? (
                    <CircularProgress size={22} />
                  ) : overview?.owner ? (
                    <Stack spacing={0.75}>
                      <Typography fontWeight={800}>{overview.owner.fullName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {overview.owner.email}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {overview.owner.phone || '-'}
                      </Typography>
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Chưa gán chủ cơ sở.
                    </Typography>
                  )}
                </Box>
              </Box>

              <Divider />

              <Box sx={s.metricGrid}>
                <Box sx={s.metricBox}>
                  <Typography variant="caption" color="text.secondary">
                    Tài khoản active
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {numberFormatter.format(overview?.memberSummary.active ?? 0)}
                  </Typography>
                </Box>
                <Box sx={s.metricBox}>
                  <Typography variant="caption" color="text.secondary">
                    Lớp học
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {numberFormatter.format(overview?.classSummary.total ?? 0)}
                  </Typography>
                </Box>
                <Box sx={s.metricBox}>
                  <Typography variant="caption" color="text.secondary">
                    Doanh thu tháng
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {formatCurrency(overview?.financeSummary.revenueThisMonth ?? 0)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={s.detailPanel}>
                <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
                  Cấu hình vận hành
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    Múi giờ: {overview?.settings.timezone || '-'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Học phí mặc định: {formatCurrency(overview?.settings.defaultFeePerSession ?? 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Phòng học: {numberFormatter.format(overview?.settings.rooms.length ?? 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Ca học: {numberFormatter.format(overview?.settings.defaultSessionSlots.length ?? 0)}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          ) : (
            <Alert severity="warning">Không tìm thấy dữ liệu cơ sở.</Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          {modalMode === 'view' && selectedBranch ? (
            <>
              <Button
                color={selectedBranch.isActive ? 'warning' : 'success'}
                startIcon={<PowerSettingsNewRounded />}
                onClick={(event) => handleToggleActive(event, selectedBranch)}
                disabled={toggleActiveMutation.isPending}
              >
                {selectedBranch.isActive ? 'Tạm dừng' : 'Kích hoạt'}
              </Button>
              <Box flexGrow={1} />
              <Button onClick={closeModal}>Đóng</Button>
              <Button
                variant="contained"
                startIcon={<EditOutlined />}
                onClick={handleEditClick}
              >
                Sửa
              </Button>
            </>
          ) : (
            <>
              <Button onClick={modalMode === 'edit' ? () => setModalMode('view') : closeModal}>
                Hủy
              </Button>
              <Button type="submit" form="branch-form" variant="contained" disabled={isSaving}>
                {isSaving ? 'Đang lưu...' : modalMode === 'create' ? 'Tạo cơ sở' : 'Lưu thay đổi'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
