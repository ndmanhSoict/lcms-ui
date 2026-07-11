import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import { getUrlQueryParams, logVnpayDebug, logVnpayUrlQueryParams } from '@/utils/vnpay-debug'
import type { ParentInvoice, ParentPaymentHistory, VnpayPaymentInfo } from './types'

type RawRecord = Record<string, unknown>

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: {
    totalItems?: number
    total?: number
    totalPages?: number
    currentPage?: number
    page?: number
    limit?: number
  }
}

interface InvoiceDto {
  _id?: string
  id?: string
  invoice_code?: string
  invoiceCode?: string
  student?: RawRecord
  student_id?: string | RawRecord
  studentId?: string | RawRecord
  student_snapshot?: RawRecord
  studentSnapshot?: RawRecord
  class?: RawRecord
  class_id?: string | RawRecord
  classId?: string | RawRecord
  class_snapshot?: RawRecord
  classSnapshot?: RawRecord
  billing_period?: string
  billingPeriod?: string
  sessions_attended?: number
  sessionsAttended?: number
  sessions_total?: number | null
  sessionsTotal?: number | null
  fee_per_session?: number
  feePerSession?: number
  course_fee?: number
  courseFee?: number
  subtotal?: number
  discount_amount?: number
  discountAmount?: number
  total_amount?: number
  totalAmount?: number
  paid_amount?: number
  paidAmount?: number
  remaining_amount?: number
  remainingAmount?: number
  status?: string
  due_date?: string | null
  dueDate?: string | null
  paid_at?: string | null
  paidAt?: string | null
  payment_method?: string | null
  paymentMethod?: string | null
  created_at?: string
  createdAt?: string
}

interface PaymentDto {
  payment_url?: string
  paymentUrl?: string
  invoice_code?: string
  invoiceCode?: string
  invoice_codes?: string[]
  invoiceCodes?: string[]
  txn_ref?: string
  txnRef?: string
  amount?: number
  expired_at?: string
  expiredAt?: string
}

interface PaymentHistoryDto {
  _id?: string
  id?: string
  invoice_id?: string
  invoiceId?: string
  invoice_code?: string
  invoiceCode?: string
  billing_period?: string
  billingPeriod?: string
  student?: RawRecord
  payment_method?: string
  paymentMethod?: string
  amount?: number
  status?: string
  received_at?: string | null
  receivedAt?: string | null
  created_at?: string
  createdAt?: string
  vnpay_ref?: string | null
  vnpayRef?: string | null
  vnpay_transaction_no?: string | null
  vnpayTransactionNo?: string | null
  vnpay_response_code?: string | null
  vnpayResponseCode?: string | null
  vnpay_response_message?: string | null
  vnpayResponseMessage?: string | null
  vnpay_transaction_status?: string | null
  vnpayTransactionStatus?: string | null
  vnpay_transaction_message?: string | null
  vnpayTransactionMessage?: string | null
  failure_message?: string | null
  failureMessage?: string | null
}

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function record(value: unknown): RawRecord {
  return isRecord(value) ? value : {}
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function nullableNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function normalizeInvoice(item: InvoiceDto): ParentInvoice {
  const student = record(item.student ?? item.studentId ?? item.student_id)
  const studentSnapshot = record(item.studentSnapshot ?? item.student_snapshot)
  const classInfo = record(item.class ?? item.classId ?? item.class_id)
  const classSnapshot = record(item.classSnapshot ?? item.class_snapshot)
  const totalAmount = numberValue(item.totalAmount ?? item.total_amount)
  const paidAmount = numberValue(item.paidAmount ?? item.paid_amount)
  const remainingAmount =
    numberValue(item.remainingAmount ?? item.remaining_amount) || Math.max(0, totalAmount - paidAmount)

  return {
    id: firstText(item.id, item._id),
    invoiceCode: firstText(item.invoiceCode, item.invoice_code) || 'Chưa có mã',
    studentId: firstText(student.id, student._id, item.studentId, item.student_id),
    studentName:
      firstText(student.fullName, student.full_name, studentSnapshot.fullName, studentSnapshot.full_name) ||
      'Học sinh',
    studentCode:
      firstText(student.userCode, student.user_code, studentSnapshot.studentCode, studentSnapshot.student_code),
    classId: firstText(classInfo.id, classInfo._id, item.classId, item.class_id),
    className:
      firstText(
        classInfo.name,
        classInfo.className,
        classInfo.class_name,
        classInfo.code,
        classInfo.classCode,
        classInfo.class_code,
        classSnapshot.name,
        classSnapshot.className,
        classSnapshot.class_name,
        classSnapshot.code,
        classSnapshot.classCode,
        classSnapshot.class_code,
      ) || 'Lớp học',
    subjectName:
      firstText(classInfo.subjectName, classInfo.subject_name, classSnapshot.subjectName, classSnapshot.subject_name) ||
      'Học phí lớp học',
    billingPeriod: firstText(item.billingPeriod, item.billing_period),
    sessionsAttended: numberValue(item.sessionsAttended ?? item.sessions_attended),
    sessionsTotal: nullableNumber(item.sessionsTotal ?? item.sessions_total),
    feePerSession: numberValue(item.feePerSession ?? item.fee_per_session),
    courseFee: numberValue(item.courseFee ?? item.course_fee),
    subtotal: numberValue(item.subtotal),
    discountAmount: numberValue(item.discountAmount ?? item.discount_amount),
    totalAmount,
    paidAmount,
    remainingAmount,
    status: firstText(item.status) || 'unpaid',
    dueDate: firstText(item.dueDate, item.due_date),
    paidAt: firstText(item.paidAt, item.paid_at),
    paymentMethod: firstText(item.paymentMethod, item.payment_method),
    createdAt: firstText(item.createdAt, item.created_at),
  }
}

function normalizePayment(data: PaymentDto | undefined): VnpayPaymentInfo {
  return {
    paymentUrl: firstText(data?.payment_url, data?.paymentUrl),
    invoiceCode: firstText(data?.invoice_code, data?.invoiceCode),
    txnRef: firstText(data?.txn_ref, data?.txnRef),
    amount: numberValue(data?.amount),
    expiredAt: firstText(data?.expired_at, data?.expiredAt),
  }
}

function normalizePaymentHistory(item: PaymentHistoryDto): ParentPaymentHistory {
  const student = record(item.student)

  return {
    id: firstText(item.id, item._id),
    invoiceId: firstText(item.invoiceId, item.invoice_id),
    invoiceCode: firstText(item.invoiceCode, item.invoice_code) || 'Chưa có mã',
    billingPeriod: firstText(item.billingPeriod, item.billing_period),
    studentName: firstText(student.fullName, student.full_name) || 'Học sinh',
    studentCode: firstText(student.userCode, student.user_code),
    paymentMethod: firstText(item.paymentMethod, item.payment_method),
    amount: numberValue(item.amount),
    status: firstText(item.status) || 'pending',
    receivedAt: firstText(item.receivedAt, item.received_at),
    createdAt: firstText(item.createdAt, item.created_at),
    vnpayRef: firstText(item.vnpayRef, item.vnpay_ref),
    vnpayTransactionNo: firstText(item.vnpayTransactionNo, item.vnpay_transaction_no),
    vnpayResponseCode: firstText(item.vnpayResponseCode, item.vnpay_response_code),
    vnpayResponseMessage: firstText(item.vnpayResponseMessage, item.vnpay_response_message),
    vnpayTransactionStatus: firstText(item.vnpayTransactionStatus, item.vnpay_transaction_status),
    vnpayTransactionMessage: firstText(item.vnpayTransactionMessage, item.vnpay_transaction_message),
    failureMessage: firstText(item.failureMessage, item.failure_message),
  }
}

export async function getParentInvoices(params: {
  page?: number
  limit?: number
  status?: string
  studentId?: string
  billingPeriod?: string
}) {
  const page = params.page ?? 1
  const limit = params.limit ?? 100
  const { data } = await api.get<ListResponse<InvoiceDto>>('/invoices', {
    params: {
      page,
      limit,
      status: params.status || undefined,
      student_id: params.studentId || undefined,
      billing_period: params.billingPeriod || undefined,
    },
  })

  return {
    data: (data.data ?? [])
      .map(normalizeInvoice)
      .sort((a, b) => `${b.billingPeriod} ${b.createdAt}`.localeCompare(`${a.billingPeriod} ${a.createdAt}`)),
    meta: data.meta,
  }
}

export async function getParentPaymentHistory(params: {
  page?: number
  limit?: number
  studentId?: string
}) {
  const page = params.page ?? 1
  const limit = params.limit ?? 50
  const { data } = await api.get<ListResponse<PaymentHistoryDto>>('/payments', {
    params: {
      page,
      limit,
      student_id: params.studentId || undefined,
    },
  })

  return {
    data: (data.data ?? []).map(normalizePaymentHistory),
    meta: data.meta,
  }
}

export async function createParentVnpayPayment(invoiceId: string, returnUrl: string) {
  const requestBody = { return_url: returnUrl }

  logVnpayDebug('[FE][VNPay][parent][create-payment request]', {
    invoice_id: invoiceId,
    body: requestBody,
    return_url_query_params: getUrlQueryParams(returnUrl),
  })

  const { data } = await api.post<ApiResponse<PaymentDto>>(
    `/invoices/${invoiceId}/vnpay/create-payment`,
    requestBody,
  )

  const payment = normalizePayment(data.data)

  logVnpayDebug('[FE][VNPay][parent][create-payment response]', {
    invoice_id: invoiceId,
    response_data: data.data,
  })
  if (payment.paymentUrl) {
    logVnpayUrlQueryParams('[FE][VNPay][parent][payment-url query params]', payment.paymentUrl)
  }

  return payment
}

export async function createParentBulkVnpayPayment(invoiceIds: string[], returnUrl: string) {
  const requestBody = {
    invoice_ids: invoiceIds,
    return_url: returnUrl,
  }

  logVnpayDebug('[FE][VNPay][parent][create-bulk-payment request]', {
    invoice_ids: invoiceIds,
    body: requestBody,
    return_url_query_params: getUrlQueryParams(returnUrl),
  })

  const { data } = await api.post<ApiResponse<PaymentDto>>(
    '/invoices/vnpay/create-bulk-payment',
    requestBody,
  )

  const payment = normalizePayment(data.data)

  logVnpayDebug('[FE][VNPay][parent][create-bulk-payment response]', {
    invoice_ids: invoiceIds,
    response_data: data.data,
  })
  if (payment.paymentUrl) {
    logVnpayUrlQueryParams('[FE][VNPay][parent][bulk-payment-url query params]', payment.paymentUrl)
  }

  return payment
}
