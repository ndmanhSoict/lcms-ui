import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import QRCode from 'qrcode'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined'
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined'
import MonetizationOnOutlined from '@mui/icons-material/MonetizationOnOutlined'
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import QrCode2Outlined from '@mui/icons-material/QrCode2Outlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import { AppDialogActions, AppDialogHeader, appDialogPaperSx, dialogContentSx } from '@/components/dialog'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { flushVnpayDebugLogs, logVnpayDebug, logVnpayUrlQueryParams } from '@/utils/vnpay-debug'
import {
  createParentBulkVnpayPayment,
  createParentVnpayPayment,
  getParentInvoices,
  getParentPaymentHistory,
} from './parent-finance.api'
import { parentFinanceStyles as s } from './parent-finance.styles'
import type {
  ParentInvoice,
  ParentInvoiceStatus,
  ParentInvoiceSummary,
  ParentPaymentHistory,
  ParentPaymentStatus,
  VnpayPaymentInfo,
} from './types'

type FilterStatus = 'all' | 'unpaid' | 'partial' | 'overdue' | 'paid' | 'cancelled'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const STATUS_LABEL: Record<string, string> = {
  unpaid: 'Chưa thanh toán',
  partial: 'Thanh toán một phần',
  paid: 'Đã thanh toán',
  overdue: 'Quá hạn',
  cancelled: 'Đã hủy',
}

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  cash: 'Tiền mặt',
  vnpay: 'VNPay',
}

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending: 'Đang chờ',
  success: 'Thành công',
  failed: 'Thất bại',
  refunded: 'Đã hoàn tiền',
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function formatDateTime(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function formatBillingPeriod(value: string) {
  const [year, month] = value.split('-')
  if (!year || !month) return value || 'Chưa có kỳ'
  return `Tháng ${Number(month)}/${year}`
}

function getStatusLabel(status: ParentInvoiceStatus) {
  return STATUS_LABEL[status] ?? status
}

function getStatusColor(status: ParentInvoiceStatus) {
  if (status === 'paid') return '#10B981'
  if (status === 'overdue') return '#EF4444'
  if (status === 'partial') return '#4F8EF7'
  if (status === 'cancelled') return '#64748B'
  return '#F59E0B'
}

function getPaymentStatusColor(status: ParentPaymentStatus) {
  if (status === 'success') return '#10B981'
  if (status === 'failed') return '#EF4444'
  if (status === 'refunded') return '#4F8EF7'
  return '#F59E0B'
}

function canPayInvoice(invoice: ParentInvoice) {
  return ['unpaid', 'partial', 'overdue'].includes(invoice.status) && invoice.remainingAmount > 0
}

function getPaymentMethodLabel(method: string) {
  if (PAYMENT_METHOD_LABEL[method]) return PAYMENT_METHOD_LABEL[method]
  return method || 'Đã thanh toán'
}

function getVnpayResult() {
  flushVnpayDebugLogs('[FE][VNPay][parent][stored debug logs]')

  const params = new URLSearchParams(window.location.search)
  const status = params.get('vnpay_status')
  if (!status) return null

  logVnpayDebug('[FE][VNPay][parent][return query params]', Object.fromEntries(params.entries()))

  return {
    status,
    invoiceCode: params.get('invoice_code') ?? '',
    message: params.get('message') ?? '',
    responseCode: params.get('response_code') ?? '',
    transactionStatus: params.get('transaction_status') ?? '',
  }
}

function buildSummary(invoices: ParentInvoice[]): ParentInvoiceSummary {
  return invoices.reduce(
    (summary, invoice) => {
      summary.totalInvoices += 1
      summary.totalAmount += invoice.totalAmount

      if (invoice.status === 'paid') {
        summary.paidAmount += invoice.totalAmount
        summary.paidCount += 1
      } else if (invoice.status === 'overdue') {
        summary.overdueAmount += invoice.remainingAmount
        summary.overdueCount += 1
        summary.payableAmount += invoice.remainingAmount
        summary.payableCount += 1
      } else if (invoice.status !== 'cancelled') {
        summary.payableAmount += invoice.remainingAmount
        summary.payableCount += 1
      }

      return summary
    },
    {
      totalInvoices: 0,
      totalAmount: 0,
      paidAmount: 0,
      payableAmount: 0,
      overdueAmount: 0,
      paidCount: 0,
      payableCount: 0,
      overdueCount: 0,
    },
  )
}

function InvoiceList({
  invoices,
  isCreatingPayment,
  onCreatePayment,
}: {
  invoices: ParentInvoice[]
  isCreatingPayment: boolean
  onCreatePayment: (invoice: ParentInvoice) => void
}) {
  if (!invoices.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1.25}>
          <CheckCircleOutlineOutlined color="success" />
          <Typography variant="subtitle2" fontWeight={900}>
            Không có hóa đơn trong bộ lọc này
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Thử đổi học sinh, kỳ học phí hoặc trạng thái thanh toán.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack sx={s.invoiceList}>
      {invoices.map((invoice) => {
        const color = getStatusColor(invoice.status)
        const canPay = canPayInvoice(invoice)

        return (
          <Box key={invoice.id || invoice.invoiceCode} sx={s.invoiceCard(color)}>
            <Box minWidth={0}>
              <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} justifyContent="space-between">
                <Box minWidth={0}>
                  <Typography variant="subtitle1" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {invoice.invoiceCode}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {invoice.studentName} · {invoice.subjectName} · {formatBillingPeriod(invoice.billingPeriod)}
                  </Typography>
                </Box>
                <Chip size="small" label={getStatusLabel(invoice.status)} sx={s.statusChip(color)} />
              </Stack>

              <Box sx={s.invoiceMetaGrid}>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Còn phải nộp
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950}>
                    {formatCurrency(invoice.remainingAmount)}
                  </Typography>
                </Box>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Lớp học
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950} noWrap>
                    {invoice.className}
                  </Typography>
                </Box>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Hạn nộp
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950} noWrap>
                    {formatDate(invoice.dueDate)}
                  </Typography>
                </Box>
              </Box>

              <Typography variant="caption" color="text.secondary" display="block" mt={1.25}>
                Tổng: {formatCurrency(invoice.totalAmount)} · Đã nộp: {formatCurrency(invoice.paidAmount)}
                {invoice.paidAt
                  ? ` · ${getPaymentMethodLabel(invoice.paymentMethod)} lúc ${formatDateTime(invoice.paidAt)}`
                  : ''}
              </Typography>
            </Box>

            <Stack spacing={1} alignItems={{ xs: 'stretch', lg: 'flex-end' }} justifyContent="center">
              <Typography variant="h6" fontWeight={950} color={color} textAlign={{ xs: 'left', lg: 'right' }}>
                {formatCurrency(invoice.remainingAmount || invoice.totalAmount)}
              </Typography>
              <Button
                variant={canPay ? 'contained' : 'outlined'}
                color={canPay ? 'warning' : 'inherit'}
                startIcon={canPay ? <QrCode2Outlined /> : <ReceiptLongOutlined />}
                disabled={!canPay || isCreatingPayment}
                onClick={() => onCreatePayment(invoice)}
              >
                {canPay ? 'Tạo QR VNPay' : getStatusLabel(invoice.status)}
              </Button>
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

function VnpayQrDialog({
  invoice,
  payment,
  qrDataUrl,
  open,
  onClose,
}: {
  invoice: ParentInvoice | null
  payment: VnpayPaymentInfo | null
  qrDataUrl: string
  open: boolean
  onClose: () => void
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: appDialogPaperSx }}>
      <AppDialogHeader
        icon={<QrCode2Outlined />}
        title="Thanh toán VNPay sandbox"
        helper="Quét QR bằng ứng dụng ngân hàng hoặc mở cổng thanh toán trong tab mới."
        chipLabel="VNPay"
        tone="warning"
        tooltip="Link thanh toán có thời hạn ngắn theo cấu hình VNPay."
        onClose={onClose}
      />
      <DialogContent dividers sx={dialogContentSx}>
        <Stack spacing={2.25}>
          {invoice ? (
            <Box sx={s.sideCard('#F59E0B')}>
              <Typography variant="subtitle2" fontWeight={950}>
                {invoice.invoiceCode} · {invoice.studentName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {invoice.className} · {formatBillingPeriod(invoice.billingPeriod)}
              </Typography>
              <Typography variant="h5" fontWeight={950} mt={1}>
                {formatCurrency(payment?.amount ?? invoice.remainingAmount)}
              </Typography>
            </Box>
          ) : payment ? (
            <Box sx={s.sideCard('#F59E0B')}>
              <Typography variant="subtitle2" fontWeight={950}>
                Thanh toán toàn bộ học phí
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tổng các phiếu phụ huynh đã chọn
              </Typography>
              <Typography variant="h5" fontWeight={950} mt={1}>
                {formatCurrency(payment.amount)}
              </Typography>
            </Box>
          ) : null}

          <Box sx={s.qrBox}>
            {qrDataUrl ? (
              <Box
                component="img"
                src={qrDataUrl}
                alt="QR thanh toán VNPay sandbox"
                sx={{ width: 260, maxWidth: '100%', borderRadius: 2 }}
              />
            ) : (
              <Stack alignItems="center" py={4}>
                <CircularProgress />
              </Stack>
            )}
          </Box>

          <Alert severity="info">
            Quét QR bằng ứng dụng ngân hàng hỗ trợ VNPay hoặc mở cổng thanh toán sandbox trên trình duyệt.
            Link có thời hạn ngắn theo cấu hình VNPay.
          </Alert>

          {payment?.expiredAt && (
            <Typography variant="body2" color="text.secondary">
              Hết hạn: {formatDateTime(payment.expiredAt)} · Mã giao dịch: {payment.txnRef || 'Đang cập nhật'}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <AppDialogActions>
        <Button onClick={onClose}>Đóng</Button>
        <Tooltip title="Mở cổng thanh toán VNPay trong tab mới">
          <span>
            <Button
              variant="contained"
              startIcon={<OpenInNewRounded />}
              disabled={!payment?.paymentUrl}
              onClick={() => payment?.paymentUrl && window.open(payment.paymentUrl, '_blank', 'noopener,noreferrer')}
            >
              Mở VNPay
            </Button>
          </span>
        </Tooltip>
      </AppDialogActions>
    </Dialog>
  )
}

function PaymentHistoryList({ payments }: { payments: ParentPaymentHistory[] }) {
  if (!payments.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1.25}>
          <ReceiptLongOutlined color="disabled" />
          <Typography variant="subtitle2" fontWeight={900}>
            Chưa có giao dịch
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Các lần thanh toán của các con sẽ được ghi nhận tại đây.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack spacing={1.25}>
      {payments.map((payment) => {
        const color = getPaymentStatusColor(payment.status)
        const message =
          payment.failureMessage ||
          payment.vnpayResponseMessage ||
          payment.vnpayTransactionMessage ||
          (payment.status === 'success' ? 'Giao dịch đã được ghi nhận' : 'Đang chờ kết quả')

        return (
          <Box key={payment.id || `${payment.invoiceCode}-${payment.createdAt}`} sx={s.sideCard(color)}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1.5}>
              <Box minWidth={0}>
                <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                  {payment.invoiceCode} · {payment.studentName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(PAYMENT_METHOD_LABEL[payment.paymentMethod] ?? payment.paymentMethod) || 'Thanh toán'} ·{' '}
                  {formatDateTime(payment.receivedAt || payment.createdAt)}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={PAYMENT_STATUS_LABEL[payment.status] ?? payment.status}
                sx={s.statusChip(color)}
              />
            </Stack>
            <Typography variant="h6" fontWeight={950} color={color} mt={1}>
              {formatCurrency(payment.amount)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
              {message}
              {payment.vnpayResponseCode ? ` · Mã VNPay: ${payment.vnpayResponseCode}` : ''}
            </Typography>
          </Box>
        )
      })}
    </Stack>
  )
}

export function ParentFinancePage() {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [studentId, setStudentId] = useState('')
  const [billingPeriod, setBillingPeriod] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState<ParentInvoice | null>(null)
  const [paymentInfo, setPaymentInfo] = useState<VnpayPaymentInfo | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const vnpayResult = useMemo(() => getVnpayResult(), [])

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const invoicesQuery = useQuery({
    queryKey: ['parents', 'invoices', { filterStatus, studentId, billingPeriod }],
    queryFn: () =>
      getParentInvoices({
        page: 1,
        limit: 100,
        status: filterStatus === 'all' ? undefined : filterStatus,
        studentId,
        billingPeriod,
      }),
  })

  const paymentsQuery = useQuery({
    queryKey: ['parents', 'payments', { studentId }],
    queryFn: () => getParentPaymentHistory({ page: 1, limit: 50, studentId }),
  })

  const paymentMutation = useMutation({
    mutationFn: (invoice: ParentInvoice) =>
      createParentVnpayPayment(invoice.id, `${window.location.origin}/parent/invoices`),
    onSuccess: (payment, invoice) => {
      if (!payment.paymentUrl) return

      setSelectedInvoice(invoice)
      setPaymentInfo(payment)
      logVnpayUrlQueryParams('[FE][VNPay][parent][before redirect query params]', payment.paymentUrl)
      window.setTimeout(() => {
        window.location.href = payment.paymentUrl
      }, 800)
    },
  })

  const bulkPaymentMutation = useMutation({
    mutationFn: (invoiceIds: string[]) =>
      createParentBulkVnpayPayment(invoiceIds, `${window.location.origin}/parent/invoices`),
    onSuccess: (payment) => {
      if (!payment.paymentUrl) return

      setSelectedInvoice(null)
      setPaymentInfo(payment)
      logVnpayUrlQueryParams('[FE][VNPay][parent][before bulk redirect query params]', payment.paymentUrl)
      window.setTimeout(() => {
        window.location.href = payment.paymentUrl
      }, 800)
    },
  })

  useEffect(() => {
    let cancelled = false

    if (!paymentInfo?.paymentUrl) return

    QRCode.toDataURL(paymentInfo.paymentUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    }).then((dataUrl) => {
      if (!cancelled) setQrDataUrl(dataUrl)
    })

    return () => {
      cancelled = true
    }
  }, [paymentInfo?.paymentUrl])

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const invoices = useMemo(() => invoicesQuery.data?.data ?? [], [invoicesQuery.data?.data])
  const payments = useMemo(() => paymentsQuery.data?.data ?? [], [paymentsQuery.data?.data])
  const summary = useMemo(() => buildSummary(invoices), [invoices])
  const billingPeriods = useMemo(
    () => [...new Set(invoices.map((invoice) => invoice.billingPeriod).filter(Boolean))],
    [invoices],
  )
  const settledPercent = summary.totalAmount ? (summary.paidAmount / summary.totalAmount) * 100 : 0

  const metrics = [
    {
      label: 'Tổng học phí',
      value: formatCurrency(summary.totalAmount),
      helper: `${formatNumber(summary.totalInvoices)} hóa đơn`,
      icon: MonetizationOnOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Đã thanh toán',
      value: formatCurrency(summary.paidAmount),
      helper: `${formatNumber(summary.paidCount)} hóa đơn hoàn tất`,
      icon: CheckCircleOutlineOutlined,
      color: '#10B981',
    },
    {
      label: 'Cần nộp',
      value: formatCurrency(summary.payableAmount),
      helper: `${formatNumber(summary.payableCount)} hóa đơn có thể thanh toán`,
      icon: AccountBalanceWalletOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Quá hạn',
      value: formatCurrency(summary.overdueAmount),
      helper: `${formatNumber(summary.overdueCount)} hóa đơn cần ưu tiên`,
      icon: WarningAmberOutlined,
      color: '#EF4444',
    },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <ReceiptLongOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              Học phí phụ huynh
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Học phí của các con
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            Theo dõi hóa đơn theo từng học sinh, kiểm tra hạn nộp và tạo QR thanh toán VNPay sandbox ngay trên trang.
          </Typography>

          <Box sx={s.heroPills}>
            <Chip icon={<PaymentsOutlined />} label={`${formatCurrency(summary.payableAmount)} cần nộp`} sx={s.heroPill} />
            <Chip icon={<ChildCareOutlined />} label={`${formatNumber(children.length)} hồ sơ con`} sx={s.heroPill} />
            <Chip icon={<QrCode2Outlined />} label="QR VNPay sandbox" sx={s.heroPill} />
          </Box>
        </Box>

        <Stack sx={s.heroPanel} spacing={2.25}>
          <Box sx={s.heroBadge}>
            <QrCode2Outlined />
          </Box>
          <Box>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}>
              Đã hoàn tất
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {Math.round(settledPercent)}%
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
            {summary.payableCount > 0
              ? 'Có hóa đơn có thể thanh toán. Tạo QR VNPay để nộp nhanh bằng điện thoại.'
              : 'Các hóa đơn hiện tại đang gọn gàng.'}
          </Typography>
        </Stack>
      </Paper>

      {vnpayResult && (
        <Alert severity={vnpayResult.status === 'success' ? 'success' : 'warning'}>
          {vnpayResult.message ||
            (vnpayResult.status === 'success'
              ? 'Thanh toán VNPay thành công.'
              : 'Thanh toán VNPay chưa thành công.')}
          {vnpayResult.invoiceCode ? ` Mã phiếu: ${vnpayResult.invoiceCode}.` : ''}
          {vnpayResult.responseCode ? ` Mã VNPay: ${vnpayResult.responseCode}.` : ''}
        </Alert>
      )}

      {(overviewQuery.isError || invoicesQuery.isError || paymentsQuery.isError) && (
        <Alert severity="error">
          Chưa tải được học phí phụ huynh. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
        </Alert>
      )}

      {paymentMutation.isError && (
        <Alert severity="error">
          Chưa tạo được QR VNPay. Vui lòng thử lại hoặc liên hệ trung tâm.
        </Alert>
      )}

      {bulkPaymentMutation.isError && (
        <Alert severity="error">
          Chưa tạo được link thanh toán toàn bộ. Vui lòng thử lại hoặc liên hệ trung tâm.
        </Alert>
      )}

      <Box sx={s.metricGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box sx={s.metricIcon(metric.color)}>
                  <Icon />
                </Box>
                <Typography variant="body2" color="text.secondary" fontWeight={850}>
                  {metric.label}
                </Typography>
              </Stack>
              <Typography variant="h5" fontWeight={950} sx={{ mt: 1.25, lineHeight: 1.1, overflowWrap: 'anywhere' }}>
                {metric.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {metric.helper}
              </Typography>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.toolbar}>
        <FormControl size="small">
          <InputLabel>Học sinh</InputLabel>
          <Select value={studentId} label="Học sinh" onChange={(event) => setStudentId(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {children.map((child) => (
              <MenuItem key={child.id} value={child.id}>
                {child.fullName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel>Trạng thái</InputLabel>
          <Select value={filterStatus} label="Trạng thái" onChange={(event) => setFilterStatus(event.target.value as FilterStatus)}>
            <MenuItem value="all">Tất cả</MenuItem>
            <MenuItem value="unpaid">Chưa thanh toán</MenuItem>
            <MenuItem value="partial">Thanh toán một phần</MenuItem>
            <MenuItem value="overdue">Quá hạn</MenuItem>
            <MenuItem value="paid">Đã thanh toán</MenuItem>
            <MenuItem value="cancelled">Đã hủy</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel>Kỳ học phí</InputLabel>
          <Select value={billingPeriod} label="Kỳ học phí" onChange={(event) => setBillingPeriod(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {billingPeriods.map((period) => (
              <MenuItem key={period} value={period}>
                {formatBillingPeriod(period)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          color="warning"
          startIcon={<QrCode2Outlined />}
          disabled={invoicesQuery.isLoading || paymentMutation.isPending || bulkPaymentMutation.isPending}
          onClick={() => {
            logVnpayDebug('[FE][VNPay][parent][click pay all button]', {
              scope: 'all_payable_invoices',
            })
            bulkPaymentMutation.mutate([])
          }}
        >
          Thanh toán toàn bộ
        </Button>
      </Box>

      <Box sx={s.contentGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Box sx={s.panelTitle}>
            <Box sx={s.titleWithIcon}>
              <ReceiptLongOutlined color="primary" />
              <Typography variant="subtitle1" fontWeight={950}>
                Danh sách hóa đơn
              </Typography>
            </Box>
            <Chip size="small" label={`${formatNumber(invoices.length)} hóa đơn`} />
          </Box>

          {invoicesQuery.isLoading || overviewQuery.isLoading ? (
            <Stack alignItems="center" py={8}>
              <CircularProgress />
            </Stack>
          ) : (
            <InvoiceList
              invoices={invoices}
              isCreatingPayment={paymentMutation.isPending || bulkPaymentMutation.isPending}
              onCreatePayment={(invoice) => {
                logVnpayDebug('[FE][VNPay][parent][click pay button]', {
                  invoice_id: invoice.id,
                  invoice_code: invoice.invoiceCode,
                  amount: invoice.remainingAmount || invoice.totalAmount,
                })
                paymentMutation.mutate(invoice)
              }}
            />
          )}
        </Paper>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <TrendingUpOutlined color="success" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Tiến độ thanh toán
                </Typography>
              </Box>
            </Box>

            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between" gap={1}>
                  <Typography variant="body2" color="text.secondary" fontWeight={850}>
                    Đã hoàn tất
                  </Typography>
                  <Typography variant="body2" fontWeight={950}>
                    {Math.round(settledPercent)}%
                  </Typography>
                </Stack>
                <Box sx={s.progressTrack} mt={1}>
                  <Box sx={s.progressFill(settledPercent, '#10B981')} />
                </Box>
              </Box>

              <Box sx={s.sideCard('#4F8EF7')}>
                <SchoolOutlined color="primary" />
                <Typography variant="h6" fontWeight={950} mt={1}>
                  {formatNumber(summary.totalInvoices)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  hóa đơn học phí của các con
                </Typography>
              </Box>

              <Box sx={s.sideCard('#EF4444')}>
                <ErrorOutlineOutlined color="error" />
                <Typography variant="h6" fontWeight={950} mt={1}>
                  {formatCurrency(summary.payableAmount)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  tổng số tiền còn cần nộp
                </Typography>
              </Box>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <CreditCardOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Lịch sử giao dịch
                </Typography>
              </Box>
            </Box>

            {paymentsQuery.isLoading ? (
              <Stack alignItems="center" py={4}>
                <CircularProgress />
              </Stack>
            ) : (
              <PaymentHistoryList payments={payments} />
            )}
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <CalendarMonthOutlined color="secondary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Kỳ học phí gần đây
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.5}>
              {billingPeriods.slice(0, 5).map((period) => (
                <Box key={period} sx={s.sideCard('#7C3AED')}>
                  <Typography variant="subtitle2" fontWeight={950}>
                    {formatBillingPeriod(period)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatNumber(invoices.filter((invoice) => invoice.billingPeriod === period).length)} hóa đơn
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Stack>
      </Box>

      <VnpayQrDialog
        open={Boolean(paymentInfo)}
        invoice={selectedInvoice}
        payment={paymentInfo}
        qrDataUrl={qrDataUrl}
        onClose={() => {
          setPaymentInfo(null)
          setSelectedInvoice(null)
          setQrDataUrl('')
        }}
      />
    </Stack>
  )
}
