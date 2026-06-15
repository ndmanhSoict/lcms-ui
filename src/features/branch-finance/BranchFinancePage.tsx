import { useMemo, useState } from 'react'
import type { ElementType } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import AddCardOutlined from '@mui/icons-material/AddCardOutlined'
import CalculateOutlined from '@mui/icons-material/CalculateOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import PaidOutlined from '@mui/icons-material/PaidOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import { AppDialogActions, AppDialogHeader, appDialogPaperSx, dialogContentSx } from '@/components/dialog'
import {
  calculateTuition,
  createTuitionInvoice,
  deleteTuitionInvoice,
  generateMonthlyTuition,
  getBranchInvoices,
  getFinanceClasses,
  getFinanceStudents,
  payInvoiceCash,
} from './branch-finance.api'
import type { BranchInvoice, MonthlyTuitionFormValues, TuitionCalculation, TuitionFormValues } from './types'

type StatusFilter = 'all' | 'unpaid' | 'partial' | 'overdue' | 'paid' | 'cancelled'
type ClassTypeFilter = 'all' | 'ongoing' | 'course'

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})
const numberFormatter = new Intl.NumberFormat('vi-VN')

const STATUS_LABEL: Record<string, string> = {
  unpaid: 'Chưa thanh toán',
  partial: 'Thanh toán một phần',
  paid: 'Đã thanh toán',
  overdue: 'Quá hạn',
  cancelled: 'Đã hủy',
}

const STATUS_COLOR: Record<string, string> = {
  unpaid: '#F59E0B',
  partial: '#4F8EF7',
  paid: '#10B981',
  overdue: '#EF4444',
  cancelled: '#64748B',
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function currentBillingPeriod() {
  return new Date().toISOString().slice(0, 7)
}

function defaultDueDate() {
  const date = new Date()
  date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}

function defaultForm(): TuitionFormValues {
  return {
    studentId: '',
    classId: '',
    invoiceType: 'monthly',
    billingPeriod: currentBillingPeriod(),
    sessionsAttended: '',
    sessionsTotal: '',
    feePerSession: '',
    courseFee: '',
    discountAmount: '0',
    discountNote: '',
    dueDate: defaultDueDate(),
    note: '',
  }
}

function formatBillingPeriod(value: string) {
  const [year, month] = value.split('-')
  return year && month ? `Tháng ${Number(month)}/${year}` : value || 'Chưa có kỳ'
}

function formatDate(value: string) {
  if (!value) return 'Chưa đặt'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa đặt'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function canPayCash(invoice: BranchInvoice) {
  return ['unpaid', 'partial', 'overdue'].includes(invoice.status) && invoice.remainingAmount > 0
}

function canDeleteInvoice(invoice: BranchInvoice) {
  return invoice.status === 'unpaid' && invoice.paidAmount <= 0
}

function getClassTypeLabel(value: string) {
  return value === 'course' ? 'Theo khóa học' : 'Thường xuyên'
}

function buildSummary(invoices: BranchInvoice[]) {
  return invoices.reduce(
    (summary, invoice) => {
      summary.totalInvoices += 1
      summary.totalAmount += invoice.totalAmount
      summary.paidAmount += invoice.paidAmount

      if (invoice.status === 'paid') summary.paidCount += 1
      if (invoice.status === 'overdue') summary.overdueCount += 1
      if (canPayCash(invoice)) {
        summary.unpaidCount += 1
        summary.remainingAmount += invoice.remainingAmount
      }
      return summary
    },
    {
      totalInvoices: 0,
      totalAmount: 0,
      paidAmount: 0,
      remainingAmount: 0,
      paidCount: 0,
      unpaidCount: 0,
      overdueCount: 0,
    },
  )
}

function MetricCard({
  label,
  value,
  helper,
  color,
  icon: Icon,
}: {
  label: string
  value: string
  helper: string
  color: string
  icon: ElementType
}) {
  return (
    <Paper elevation={0} sx={{ p: 2.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1.25}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 1.5,
            bgcolor: `${color}18`,
            color,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Icon fontSize="small" />
        </Box>
        <Typography variant="body2" color="text.secondary" fontWeight={850}>
          {label}
        </Typography>
      </Stack>
      <Typography variant="h5" fontWeight={950} mt={1.25}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Paper>
  )
}

function CalculationBox({ calculation }: { calculation: TuitionCalculation | null }) {
  if (!calculation) {
    return (
      <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Chọn học sinh, lớp và kỳ học phí rồi bấm tính thử để xem số buổi, đơn giá và tổng tiền.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'primary.light', borderRadius: 2, bgcolor: '#EEF5FF' }}>
      <Typography variant="subtitle2" fontWeight={950} mb={1}>
        Kết quả tính học phí
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
        <Typography variant="body2">Số buổi: {formatNumber(calculation.sessionsAttended)}</Typography>
        <Typography variant="body2">Đơn giá: {formatCurrency(calculation.feePerSession)}</Typography>
        <Typography variant="body2">Tạm tính: {formatCurrency(calculation.subtotal)}</Typography>
        <Typography variant="body2">Giảm trừ: {formatCurrency(calculation.discountAmount)}</Typography>
      </Box>
      <Divider sx={{ my: 1.5 }} />
      <Typography variant="h5" fontWeight={950} color="primary.main">
        {formatCurrency(calculation.totalAmount)}
      </Typography>
    </Box>
  )
}

export function BranchFinancePage() {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<StatusFilter>('all')
  const [classTypeFilter, setClassTypeFilter] = useState<ClassTypeFilter>('all')
  const [billingPeriod, setBillingPeriod] = useState(currentBillingPeriod())
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false)
  const [monthlyDialogOpen, setMonthlyDialogOpen] = useState(false)
  const [cashInvoice, setCashInvoice] = useState<BranchInvoice | null>(null)
  const [deletingInvoice, setDeletingInvoice] = useState<BranchInvoice | null>(null)
  const [cashAmount, setCashAmount] = useState('')
  const [cashNote, setCashNote] = useState('')
  const [form, setForm] = useState<TuitionFormValues>(() => defaultForm())
  const [monthlyForm, setMonthlyForm] = useState<MonthlyTuitionFormValues>(() => ({
    classId: '',
    billingPeriod: currentBillingPeriod(),
    dueDate: defaultDueDate(),
  }))
  const [calculation, setCalculation] = useState<TuitionCalculation | null>(null)
  const [monthlyMessage, setMonthlyMessage] = useState<string | null>(null)

  const invoicesQuery = useQuery({
    queryKey: ['branch-finance', 'invoices', status, classTypeFilter, billingPeriod],
    queryFn: () =>
      getBranchInvoices({
        page: 1,
        limit: 100,
        status: status === 'all' ? undefined : status,
        classType: classTypeFilter === 'all' ? undefined : classTypeFilter,
        billingPeriod: classTypeFilter === 'ongoing' ? billingPeriod || undefined : undefined,
      }),
  })

  const studentsQuery = useQuery({
    queryKey: ['branch-finance', 'students'],
    queryFn: () => getFinanceStudents(),
  })

  const classesQuery = useQuery({
    queryKey: ['branch-finance', 'classes'],
    queryFn: () => getFinanceClasses(),
  })

  const calculateMutation = useMutation({
    mutationFn: calculateTuition,
    onSuccess: setCalculation,
  })

  const createMutation = useMutation({
    mutationFn: createTuitionInvoice,
    onSuccess: async () => {
      setInvoiceDialogOpen(false)
      setForm(defaultForm())
      setCalculation(null)
      await queryClient.invalidateQueries({ queryKey: ['branch-finance', 'invoices'] })
    },
  })

  const monthlyMutation = useMutation({
    mutationFn: generateMonthlyTuition,
    onSuccess: async (result) => {
      setMonthlyMessage(result.message)
      await queryClient.invalidateQueries({ queryKey: ['branch-finance', 'invoices'] })
    },
  })

  const payCashMutation = useMutation({
    mutationFn: () => {
      if (!cashInvoice) throw new Error('Thiếu hóa đơn cần thu tiền')
      return payInvoiceCash(cashInvoice.id, Number(cashAmount || 0), cashNote)
    },
    onSuccess: async () => {
      setCashInvoice(null)
      setCashAmount('')
      setCashNote('')
      await queryClient.invalidateQueries({ queryKey: ['branch-finance', 'invoices'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!deletingInvoice) throw new Error('Thiếu phiếu học phí cần xóa')
      return deleteTuitionInvoice(deletingInvoice.id)
    },
    onSuccess: async () => {
      setDeletingInvoice(null)
      await queryClient.invalidateQueries({ queryKey: ['branch-finance', 'invoices'] })
    },
  })

  const invoices = useMemo(() => invoicesQuery.data?.data ?? [], [invoicesQuery.data?.data])
  const summary = useMemo(() => buildSummary(invoices), [invoices])
  const selectedStudent = studentsQuery.data?.find((student) => student.id === form.studentId) ?? null
  const studentClasses = useMemo(() => {
    if (!selectedStudent) return []
    const activeClassIds = new Set(selectedStudent.activeClassIds)
    return (classesQuery.data ?? []).filter((cls) => activeClassIds.has(cls.id))
  }, [classesQuery.data, selectedStudent])
  const selectedClass = studentClasses.find((cls) => cls.id === form.classId) ?? null
  const ongoingClasses = useMemo(
    () => (classesQuery.data ?? []).filter((cls) => cls.classType === 'ongoing' || cls.classType === 'monthly'),
    [classesQuery.data],
  )
  const selectedMonthlyClass = ongoingClasses.find((cls) => cls.id === monthlyForm.classId) ?? null

  const metrics = [
    {
      label: 'Tổng hóa đơn',
      value: formatCurrency(summary.totalAmount),
      helper: `${formatNumber(summary.totalInvoices)} phiếu học phí`,
      icon: ReceiptLongOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Còn phải thu',
      value: formatCurrency(summary.remainingAmount),
      helper: `${formatNumber(summary.unpaidCount)} phiếu chưa xong`,
      icon: AccountBalanceWalletOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Đã thu',
      value: formatCurrency(summary.paidAmount),
      helper: `${formatNumber(summary.paidCount)} phiếu hoàn tất`,
      icon: CheckCircleOutlineOutlined,
      color: '#10B981',
    },
    {
      label: 'Quá hạn',
      value: formatNumber(summary.overdueCount),
      helper: 'phiếu cần nhắc thanh toán',
      icon: WarningAmberOutlined,
      color: '#EF4444',
    },
  ]

  const updateForm = (patch: Partial<TuitionFormValues>) => {
    setForm((current) => ({ ...current, ...patch }))
    setCalculation(null)
  }

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          borderRadius: 2,
          bgcolor: '#102A43',
          color: 'white',
          overflow: 'hidden',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2}>
          <Box>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}>
              Quản lý học phí
            </Typography>
            <Typography variant="h4" fontWeight={950} mt={0.5}>
              Tính học phí và thanh toán
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)', maxWidth: 720, mt: 1 }}>
              Lập phiếu học phí từ số buổi điểm danh, gửi thông báo realtime cho học sinh/phụ huynh và xác nhận các khoản thu tiền mặt.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="warning"
            startIcon={<CalculateOutlined />}
            onClick={() => setInvoiceDialogOpen(true)}
            sx={{ alignSelf: { xs: 'stretch', md: 'center' }, fontWeight: 900 }}
          >
            Tính học phí
          </Button>
        </Stack>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </Box>

      {(invoicesQuery.isError || calculateMutation.isError || createMutation.isError || monthlyMutation.isError || payCashMutation.isError || deleteMutation.isError) && (
        <Alert severity="error">
          Chưa xử lý được thao tác học phí. Kiểm tra dữ liệu nhập hoặc quyền truy cập rồi thử lại.
        </Alert>
      )}
      {monthlyMessage && <Alert severity="success" onClose={() => setMonthlyMessage(null)}>{monthlyMessage}</Alert>}

      <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              select
              size="small"
              label="Loại lớp"
              value={classTypeFilter}
              onChange={(event) => setClassTypeFilter(event.target.value as ClassTypeFilter)}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value="all">Tất cả loại lớp</MenuItem>
              <MenuItem value="ongoing">Lớp thường xuyên</MenuItem>
              <MenuItem value="course">Lớp theo khóa học</MenuItem>
            </TextField>
            <TextField
              select
              size="small"
              label="Trạng thái"
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="unpaid">Chưa thanh toán</MenuItem>
              <MenuItem value="partial">Thanh toán một phần</MenuItem>
              <MenuItem value="overdue">Quá hạn</MenuItem>
              <MenuItem value="paid">Đã thanh toán</MenuItem>
              <MenuItem value="cancelled">Đã hủy</MenuItem>
            </TextField>
            {classTypeFilter === 'ongoing' && (
              <TextField
                size="small"
                label="Tháng học phí"
                type="month"
                value={billingPeriod}
                onChange={(event) => setBillingPeriod(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            )}
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button
              variant="contained"
              color="warning"
              startIcon={<CalculateOutlined />}
              onClick={() => {
                setMonthlyForm({ classId: '', billingPeriod, dueDate: defaultDueDate() })
                setMonthlyMessage(null)
                setMonthlyDialogOpen(true)
              }}
            >
              Tính học phí tháng
            </Button>
            <Button
              variant="outlined"
              startIcon={<ReceiptLongOutlined />}
              onClick={() => invoicesQuery.refetch()}
            >
              Tải lại
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle1" fontWeight={950}>
            Danh sách phiếu học phí
          </Typography>
          <Chip label={`${formatNumber(invoices.length)} phiếu`} />
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Mã phiếu</TableCell>
                <TableCell>Học sinh</TableCell>
                <TableCell>Lớp</TableCell>
                <TableCell>Loại lớp</TableCell>
                <TableCell>Kỳ</TableCell>
                <TableCell align="right">Tổng tiền</TableCell>
                <TableCell align="right">Còn lại</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell>Hạn đóng</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoicesQuery.isLoading ? (
                <TableRow>
                  <TableCell colSpan={10}>
                    <Stack alignItems="center" py={5}>
                      <CircularProgress />
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : invoices.length ? (
                invoices.map((invoice) => {
                  const color = STATUS_COLOR[invoice.status] ?? '#64748B'

                  return (
                    <TableRow key={invoice.id || invoice.invoiceCode} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={900}>
                          {invoice.invoiceCode}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={850}>
                          {invoice.studentName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {invoice.studentCode || invoice.studentId}
                        </Typography>
                      </TableCell>
                      <TableCell>{invoice.className}</TableCell>
                      <TableCell>{getClassTypeLabel(invoice.classType)}</TableCell>
                      <TableCell>{formatBillingPeriod(invoice.billingPeriod)}</TableCell>
                      <TableCell align="right">{formatCurrency(invoice.totalAmount)}</TableCell>
                      <TableCell align="right">{formatCurrency(invoice.remainingAmount)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={STATUS_LABEL[invoice.status] ?? invoice.status}
                          sx={{ bgcolor: `${color}18`, color, fontWeight: 850 }}
                        />
                      </TableCell>
                      <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PaidOutlined />}
                            disabled={!canPayCash(invoice)}
                            onClick={() => {
                              setCashInvoice(invoice)
                              setCashAmount(String(invoice.remainingAmount))
                              setCashNote('')
                            }}
                          >
                            Thu tiền
                          </Button>
                          <Tooltip title={canDeleteInvoice(invoice) ? 'Xóa phiếu học phí' : 'Không thể xóa phiếu đã phát sinh khoản thu'}>
                            <span>
                              <Button
                                size="small"
                                color="error"
                                variant="outlined"
                                startIcon={<DeleteOutlineOutlined />}
                                disabled={!canDeleteInvoice(invoice)}
                                onClick={() => setDeletingInvoice(invoice)}
                              >
                                Xóa
                              </Button>
                            </span>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10}>
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <ReceiptLongOutlined color="disabled" />
                      <Typography variant="subtitle2" fontWeight={900} mt={1}>
                        Chưa có phiếu học phí trong bộ lọc này
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>

      <Dialog
        open={invoiceDialogOpen}
        onClose={() => setInvoiceDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<CalculateOutlined />}
          title="Tính học phí và tạo phiếu"
          helper="Chọn học sinh, lớp học và kỳ thu phí. Có thể tính thử trước khi lập phiếu chính thức."
          chipLabel="Học phí"
          tooltip="Phiếu tạo xong sẽ xuất hiện trong danh sách học phí của cơ sở."
          onClose={() => setInvoiceDialogOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
              <Autocomplete
                options={studentsQuery.data ?? []}
                value={selectedStudent}
                loading={studentsQuery.isLoading}
                getOptionLabel={(option) =>
                  `${option.fullName}${option.userCode ? ` - ${option.userCode}` : ''}`
                }
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, value) =>
                  updateForm({
                    studentId: value?.id ?? '',
                    classId: '',
                    invoiceType: 'monthly',
                    feePerSession: '',
                    courseFee: '',
                  })
                }
                renderInput={(params) => <TextField {...params} label="Học sinh" required helperText="Chọn học sinh cần lập phiếu học phí." />}
              />
              <Autocomplete
                options={studentClasses}
                value={selectedClass}
                loading={classesQuery.isLoading}
                disabled={!selectedStudent}
                getOptionLabel={(option) =>
                  `${option.name}${option.subjectName ? ` - ${option.subjectName}` : ''}`
                }
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, value) =>
                  updateForm({
                    classId: value?.id ?? '',
                    invoiceType: value?.classType === 'course' ? 'course' : 'monthly',
                    feePerSession: value?.feePerSession ? String(value.feePerSession) : form.feePerSession,
                    courseFee: value?.courseFee ? String(value.courseFee) : form.courseFee,
                  })
                }
                noOptionsText="Học sinh chưa được xếp vào lớp đang hoạt động"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Lớp học"
                    required
                    helperText={
                      selectedStudent
                        ? 'Chỉ hiển thị các lớp học sinh đang theo học.'
                        : 'Chọn học sinh trước để xem danh sách lớp.'
                    }
                  />
                )}
              />
              <TextField
                select
                label="Loại phiếu"
                value={form.invoiceType}
                onChange={(event) => updateForm({ invoiceType: event.target.value as 'monthly' | 'course' })}
                helperText="Chọn cách tính theo tháng/số buổi hoặc theo khóa học."
              >
                <MenuItem value="monthly">Theo tháng / số buổi</MenuItem>
                <MenuItem value="course">Theo khóa học</MenuItem>
              </TextField>
              <TextField
                label="Kỳ học phí"
                type="month"
                value={form.billingPeriod}
                onChange={(event) => updateForm({ billingPeriod: event.target.value })}
                InputLabelProps={{ shrink: true }}
                required
                helperText="Kỳ học phí dùng để lọc và đối soát phiếu."
              />
              <TextField
                label="Số buổi đã học"
                type="number"
                value={form.sessionsAttended}
                onChange={(event) => updateForm({ sessionsAttended: event.target.value })}
                helperText="Để trống để hệ thống tự đếm từ điểm danh"
              />
              <TextField
                label="Đơn giá/buổi"
                type="number"
                value={form.feePerSession}
                onChange={(event) => updateForm({ feePerSession: event.target.value })}
                helperText="Áp dụng khi tính theo tháng/số buổi."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PaymentsOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Tổng số buổi khóa"
                type="number"
                value={form.sessionsTotal}
                onChange={(event) => updateForm({ sessionsTotal: event.target.value })}
                helperText="Áp dụng cho khóa học nếu cần ghi nhận tổng số buổi."
              />
              <TextField
                label="Học phí trọn khóa"
                type="number"
                value={form.courseFee}
                onChange={(event) => updateForm({ courseFee: event.target.value })}
                helperText="Áp dụng khi loại phiếu là theo khóa học."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PaymentsOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Giảm trừ"
                type="number"
                value={form.discountAmount}
                onChange={(event) => updateForm({ discountAmount: event.target.value })}
                helperText="Nhập 0 nếu không có giảm trừ."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PaidOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Hạn thanh toán"
                type="date"
                value={form.dueDate}
                onChange={(event) => updateForm({ dueDate: event.target.value })}
                InputLabelProps={{ shrink: true }}
                helperText="Ngày cần hoàn tất thanh toán."
              />
            </Box>
            <TextField
              label="Lý do giảm trừ"
              value={form.discountNote}
              onChange={(event) => updateForm({ discountNote: event.target.value })}
              fullWidth
              helperText="Ghi rõ lý do để kế toán và phụ huynh dễ đối chiếu."
            />
            <TextField
              label="Ghi chú"
              value={form.note}
              onChange={(event) => updateForm({ note: event.target.value })}
              fullWidth
              multiline
              minRows={2}
              helperText="Ghi chú nội bộ hoặc lời nhắn đi kèm phiếu."
            />
            <CalculationBox calculation={calculation} />
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setInvoiceDialogOpen(false)}>Đóng</Button>
          <Tooltip title="Xem kết quả học phí trước khi tạo phiếu">
            <span>
              <Button
                variant="outlined"
                startIcon={<CalculateOutlined />}
                disabled={!form.studentId || !form.classId || !form.billingPeriod || calculateMutation.isPending}
                onClick={() => calculateMutation.mutate(form)}
              >
                Tính thử
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Tạo phiếu học phí chính thức">
            <span>
              <Button
                variant="contained"
                startIcon={<AddCardOutlined />}
                disabled={!form.studentId || !form.classId || !form.billingPeriod || createMutation.isPending}
                onClick={() => createMutation.mutate(form)}
              >
                Tạo phiếu
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={monthlyDialogOpen}
        onClose={() => setMonthlyDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<CalculateOutlined />}
          title="Tự động tính học phí tháng"
          helper="Chọn lớp thường xuyên và tháng cần tính. Hệ thống sẽ tạo phiếu cho các học sinh có buổi điểm danh đi học trong tháng."
          chipLabel="Theo tháng"
          tooltip="Các học sinh đã có phiếu trong tháng này hoặc chưa có buổi đi học sẽ được bỏ qua."
          onClose={() => setMonthlyDialogOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            {monthlyMessage && <Alert severity="success">{monthlyMessage}</Alert>}
            <Autocomplete
              options={ongoingClasses}
              value={selectedMonthlyClass}
              loading={classesQuery.isLoading}
              getOptionLabel={(option) =>
                `${option.name}${option.subjectName ? ` - ${option.subjectName}` : ''}`
              }
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(_, value) => {
                setMonthlyForm((current) => ({ ...current, classId: value?.id ?? '' }))
                setMonthlyMessage(null)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Lớp thường xuyên"
                  required
                  helperText="Chỉ lớp thường xuyên được tính học phí theo tháng."
                />
              )}
            />
            <TextField
              label="Tháng học phí"
              type="month"
              value={monthlyForm.billingPeriod}
              onChange={(event) => {
                setMonthlyForm((current) => ({ ...current, billingPeriod: event.target.value }))
                setMonthlyMessage(null)
              }}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
            />
            <TextField
              label="Hạn thanh toán"
              type="date"
              value={monthlyForm.dueDate}
              onChange={(event) => setMonthlyForm((current) => ({ ...current, dueDate: event.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setMonthlyDialogOpen(false)}>Đóng</Button>
          <Tooltip title="Tạo phiếu học phí cho tất cả học sinh có buổi đi học trong tháng">
            <span>
              <Button
                variant="contained"
                startIcon={<CalculateOutlined />}
                disabled={!monthlyForm.classId || !monthlyForm.billingPeriod || monthlyMutation.isPending}
                onClick={() => monthlyMutation.mutate(monthlyForm)}
              >
                {monthlyMutation.isPending ? 'Đang tính...' : 'Tạo phiếu tháng'}
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(cashInvoice)}
        onClose={() => setCashInvoice(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<PaymentsOutlined />}
          title="Xác nhận thu tiền mặt"
          helper="Kiểm tra mã phiếu, học sinh và số tiền trước khi ghi nhận khoản thu."
          chipLabel="Thu tiền"
          tone="success"
          tooltip="Khoản thu sẽ cập nhật trạng thái còn lại của phiếu học phí."
          onClose={() => setCashInvoice(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Typography variant="subtitle2" fontWeight={950}>
                {cashInvoice?.invoiceCode}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {cashInvoice?.studentName} · còn lại {formatCurrency(cashInvoice?.remainingAmount ?? 0)}
              </Typography>
            </Box>
            <TextField
              label="Số tiền thu"
              type="number"
              value={cashAmount}
              onChange={(event) => setCashAmount(event.target.value)}
              required
              fullWidth
              helperText="Số tiền phải lớn hơn 0 và không nên vượt quá số còn lại."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PaidOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Ghi chú"
              value={cashNote}
              onChange={(event) => setCashNote(event.target.value)}
              multiline
              minRows={2}
              fullWidth
              helperText="Ghi người thu, biên nhận hoặc thông tin đối soát nếu có."
            />
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setCashInvoice(null)}>Đóng</Button>
          <Tooltip title="Ghi nhận khoản thu tiền mặt">
            <span>
              <Button
                variant="contained"
                startIcon={<PaymentsOutlined />}
                disabled={!cashAmount || Number(cashAmount) <= 0 || payCashMutation.isPending}
                onClick={() => payCashMutation.mutate()}
              >
                Xác nhận
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deletingInvoice)}
        onClose={() => setDeletingInvoice(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<DeleteOutlineOutlined />}
          title="Xóa phiếu học phí"
          helper="Phiếu sẽ được ẩn khỏi hệ thống nhưng lịch sử thao tác vẫn được lưu để đối soát."
          chipLabel="Xác nhận"
          tone="error"
          tooltip="Chỉ phiếu chưa phát sinh khoản thu mới có thể xóa."
          onClose={() => setDeletingInvoice(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Alert severity="warning">
            Xóa phiếu <strong>{deletingInvoice?.invoiceCode}</strong> của {deletingInvoice?.studentName}?
          </Alert>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setDeletingInvoice(null)}>Hủy</Button>
          <Button
            color="error"
            variant="contained"
            startIcon={<DeleteOutlineOutlined />}
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
          >
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa phiếu'}
          </Button>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
