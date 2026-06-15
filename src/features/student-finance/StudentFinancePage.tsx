import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined'
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined'
import MonetizationOnOutlined from '@mui/icons-material/MonetizationOnOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { flushVnpayDebugLogs, logVnpayDebug, logVnpayUrlQueryParams } from '@/utils/vnpay-debug'
import { createVnpayPayment, getStudentInvoices, getStudentPaymentHistory } from './student-finance.api'
import { studentFinanceStyles as s } from './student-finance.styles'
import type { InvoiceStatus, InvoiceSummary, PaymentStatus, StudentInvoice, StudentPaymentHistory } from './types'

type FilterStatus = 'all' | 'unpaid' | 'overdue' | 'paid' | 'cancelled'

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

function getStatusLabel(status: InvoiceStatus) {
  return STATUS_LABEL[status] ?? status
}

function getStatusColor(status: InvoiceStatus) {
  if (status === 'paid') return '#10B981'
  if (status === 'overdue') return '#EF4444'
  if (status === 'partial') return '#4F8EF7'
  if (status === 'cancelled') return '#64748B'
  return '#F59E0B'
}

function getPaymentStatusColor(status: PaymentStatus) {
  if (status === 'success') return '#10B981'
  if (status === 'failed') return '#EF4444'
  if (status === 'refunded') return '#4F8EF7'
  return '#F59E0B'
}

function getVnpayResult() {
  flushVnpayDebugLogs('[FE][VNPay][student][stored debug logs]')

  const params = new URLSearchParams(window.location.search)
  const status = params.get('vnpay_status')
  if (!status) return null

  logVnpayDebug('[FE][VNPay][student][return query params]', Object.fromEntries(params.entries()))

  return {
    status,
    invoiceCode: params.get('invoice_code') ?? '',
    message: params.get('message') ?? '',
    responseCode: params.get('response_code') ?? '',
    transactionStatus: params.get('transaction_status') ?? '',
  }
}

function buildSummary(invoices: StudentInvoice[]): InvoiceSummary {
  return invoices.reduce(
    (summary, invoice) => {
      const amount = invoice.totalAmount
      const remainingAmount = invoice.remainingAmount || amount
      summary.totalInvoices += 1
      summary.totalAmount += amount

      if (invoice.status === 'paid') {
        summary.paidAmount += amount
        summary.paidCount += 1
      } else if (invoice.status === 'overdue') {
        summary.overdueAmount += remainingAmount
        summary.overdueCount += 1
      } else if (invoice.status === 'cancelled') {
        summary.cancelledCount += 1
      } else {
        summary.unpaidAmount += remainingAmount
        summary.unpaidCount += 1
      }

      return summary
    },
    {
      totalInvoices: 0,
      totalAmount: 0,
      paidAmount: 0,
      unpaidAmount: 0,
      overdueAmount: 0,
      paidCount: 0,
      unpaidCount: 0,
      overdueCount: 0,
      cancelledCount: 0,
    }
  )
}

function InvoiceList({
  invoices,
  isCreatingPayment,
  onPayOnline,
}: {
  invoices: StudentInvoice[]
  isCreatingPayment: boolean
  onPayOnline: (invoice: StudentInvoice) => void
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
            Hãy đổi trạng thái lọc hoặc quay lại khi trung tâm phát sinh học phí mới.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack sx={s.invoiceList}>
      {invoices.map((invoice) => {
        const color = getStatusColor(invoice.status)
        const canPayOnline = ['unpaid', 'partial', 'overdue'].includes(invoice.status)

        return (
          <Box key={invoice.id || invoice.invoiceCode} sx={s.invoiceCard(color)}>
            <Box minWidth={0}>
              <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} justifyContent="space-between">
                <Box minWidth={0}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={950}
                    sx={{ overflowWrap: 'anywhere' }}
                  >
                    {invoice.invoiceCode}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {invoice.subjectName} · {formatBillingPeriod(invoice.billingPeriod)}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={getStatusLabel(invoice.status)}
                  sx={s.statusChip(color)}
                />
              </Stack>

              <Box sx={s.invoiceMetaGrid}>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Số tiền
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950}>
                    {formatCurrency(invoice.remainingAmount || invoice.totalAmount)}
                  </Typography>
                </Box>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Lớp học
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950} noWrap>
                    {invoice.className || invoice.classId || 'Chưa cập nhật'}
                  </Typography>
                </Box>
                <Box sx={s.metaItem}>
                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                    Thanh toán
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={950} noWrap>
                    {invoice.paidAt
                      ? `${PAYMENT_METHOD_LABEL[invoice.paymentMethod] ?? (invoice.paymentMethod || 'Đã thu')}`
                      : 'Chưa thanh toán'}
                  </Typography>
                </Box>
              </Box>

              <Typography variant="caption" color="text.secondary" display="block" mt={1.25}>
                Tạo lúc: {formatDateTime(invoice.createdAt)}
                {invoice.paidAt ? ` · Đã thanh toán: ${formatDateTime(invoice.paidAt)}` : ''}
              </Typography>
            </Box>

            <Stack
              spacing={1}
              alignItems={{ xs: 'stretch', lg: 'flex-end' }}
              justifyContent="center"
            >
              <Typography
                variant="h6"
                fontWeight={950}
                color={color}
                textAlign={{ xs: 'left', lg: 'right' }}
              >
                {formatCurrency(invoice.remainingAmount || invoice.totalAmount)}
              </Typography>
              <Button
                variant={canPayOnline ? 'contained' : 'outlined'}
                color={canPayOnline ? 'warning' : 'inherit'}
                startIcon={canPayOnline ? <CreditCardOutlined /> : <ReceiptLongOutlined />}
                disabled={!canPayOnline || isCreatingPayment}
                onClick={() => onPayOnline(invoice)}
              >
                {canPayOnline ? 'Thanh toán VNPay' : getStatusLabel(invoice.status)}
              </Button>
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

function PaymentHistoryList({ payments }: { payments: StudentPaymentHistory[] }) {
  if (!payments.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1.25}>
          <ReceiptLongOutlined color="disabled" />
          <Typography variant="subtitle2" fontWeight={900}>
            Chưa có giao dịch
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Các lần thanh toán VNPay hoặc tiền mặt sẽ được ghi nhận tại đây.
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
                  {payment.invoiceCode}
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

export function StudentFinancePage() {
  const user = useAuthStore((state) => state.user)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const vnpayResult = useMemo(() => getVnpayResult(), [])

  const invoicesQuery = useQuery({
    queryKey: ['students', user?.id, 'invoices'],
    queryFn: () => {
      if (!user?.id) throw new Error('Thiếu thông tin học sinh.')
      return getStudentInvoices({ studentId: user.id, page: 1, limit: 100 })
    },
    enabled: Boolean(user?.id),
  })

  const paymentsQuery = useQuery({
    queryKey: ['students', user?.id, 'payments'],
    queryFn: () => {
      if (!user?.id) throw new Error('Thiếu thông tin học sinh.')
      return getStudentPaymentHistory({ studentId: user.id, page: 1, limit: 50 })
    },
    enabled: Boolean(user?.id),
  })

  const paymentMutation = useMutation({
    mutationFn: (invoice: StudentInvoice) =>
      createVnpayPayment(invoice.id, `${window.location.origin}/student/finance`),
    onSuccess: (paymentUrl) => {
      if (!paymentUrl) return

      logVnpayUrlQueryParams('[FE][VNPay][student][before redirect query params]', paymentUrl)
      window.setTimeout(() => {
        window.location.href = paymentUrl
      }, 800)
    },
  })

  const invoices = useMemo(() => invoicesQuery.data?.data ?? [], [invoicesQuery.data?.data])
  const payments = useMemo(() => paymentsQuery.data?.data ?? [], [paymentsQuery.data?.data])
  const summary = useMemo(() => buildSummary(invoices), [invoices])
  const filteredInvoices = useMemo(
    () =>
      filterStatus === 'all'
        ? invoices
        : invoices.filter((invoice) => invoice.status === filterStatus),
    [filterStatus, invoices]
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
      label: 'Cần thanh toán',
      value: formatCurrency(summary.unpaidAmount),
      helper: `${formatNumber(summary.unpaidCount)} hóa đơn chưa thanh toán`,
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
      <WelcomeBanner user={user} />

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <ReceiptLongOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              Học phí của tôi
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Theo dõi học phí của {user?.fullName ?? 'học sinh'}
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            Xem nhanh hóa đơn theo kỳ học phí, trạng thái thanh toán và tạo link VNPay cho các khoản
            chưa thanh toán hoặc quá hạn.
          </Typography>

          <Box sx={s.heroPills}>
            <Chip
              icon={<PaymentsOutlined />}
              label={`${formatCurrency(summary.unpaidAmount + summary.overdueAmount)} cần xử lý`}
              sx={s.heroPill}
            />
            <Chip
              icon={<CheckCircleOutlineOutlined />}
              label={`${formatNumber(summary.paidCount)} hóa đơn đã thanh toán`}
              sx={s.heroPill}
            />
            <Chip
              icon={<CalendarMonthOutlined />}
              label={`${formatNumber(summary.totalInvoices)} kỳ học phí`}
              sx={s.heroPill}
            />
          </Box>
        </Box>

        <Stack sx={s.heroPanel} spacing={2.25}>
          <Box sx={s.heroBadge}>
            <AccountBalanceWalletOutlined />
          </Box>
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}
            >
              Tỉ lệ đã thanh toán
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {Math.round(settledPercent)}%
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
            {summary.unpaidCount + summary.overdueCount > 0
              ? 'Bạn còn hóa đơn cần xử lý. Kiểm tra danh sách bên dưới để thanh toán đúng kỳ.'
              : 'Các hóa đơn hiện tại đang ở trạng thái gọn gàng.'}
          </Typography>
        </Stack>
      </Paper>

      {!user?.id && (
        <Alert severity="warning">
          Không xác định được mã học sinh đăng nhập, chưa thể tải học phí.
        </Alert>
      )}

      {invoicesQuery.isError && (
        <Alert severity="error">
          Chưa tải được danh sách học phí. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
        </Alert>
      )}

      {paymentMutation.isError && (
        <Alert severity="error">
          Chưa tạo được link thanh toán VNPay. Vui lòng thử lại sau hoặc liên hệ trung tâm.
        </Alert>
      )}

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
              <Typography variant="h5" fontWeight={950} sx={{ mt: 1.25, lineHeight: 1.1 }}>
                {metric.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {metric.helper}
              </Typography>
            </Paper>
          )
        })}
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
            <Tabs
              value={filterStatus}
              onChange={(_, value: FilterStatus) => setFilterStatus(value)}
              variant="scrollable"
              scrollButtons="auto"
              sx={s.filterTabs}
            >
              <Tab value="all" label="Tất cả" />
              <Tab value="unpaid" label="Chưa thanh toán" />
              <Tab value="overdue" label="Quá hạn" />
              <Tab value="paid" label="Đã thanh toán" />
              <Tab value="cancelled" label="Đã hủy" />
            </Tabs>
          </Box>

          {invoicesQuery.isLoading ? (
            <Stack alignItems="center" py={8}>
              <CircularProgress />
            </Stack>
          ) : (
            <InvoiceList
              invoices={filteredInvoices}
              isCreatingPayment={paymentMutation.isPending}
              onPayOnline={(invoice) => {
                logVnpayDebug('[FE][VNPay][student][click pay button]', {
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
                  hóa đơn được ghi nhận trong hệ thống
                </Typography>
              </Box>

              <Box sx={s.sideCard('#EF4444')}>
                <ErrorOutlineOutlined color="error" />
                <Typography variant="h6" fontWeight={950} mt={1}>
                  {formatCurrency(summary.unpaidAmount + summary.overdueAmount)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  tổng số tiền chưa hoàn tất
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
        </Stack>
      </Box>
    </Stack>
  )
}
