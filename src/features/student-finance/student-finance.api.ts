import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import { getUrlQueryParams, logVnpayDebug, logVnpayUrlQueryParams } from '@/utils/vnpay-debug'
import type { StudentInvoice, StudentPaymentHistory } from './types'

type RawRecord = Record<string, unknown>

interface BackendMeta {
  totalItems?: number
  totalPages?: number
  currentPage?: number
  total?: number
  total_pages?: number
  page?: number
  limit?: number
}

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: BackendMeta
}

interface InvoiceDto {
  _id?: string
  id?: string
  invoiceCode?: string
  invoice_code?: string
  branchId?: string
  branch_id?: string
  studentId?: string | RawRecord
  student_id?: string | RawRecord
  class?: RawRecord
  classId?: string | RawRecord
  class_id?: string | RawRecord
  billingPeriod?: string
  billing_period?: string
  totalAmount?: number
  total_amount?: number
  paidAmount?: number
  paid_amount?: number
  remainingAmount?: number
  remaining_amount?: number
  status?: string
  paidAt?: string | null
  paid_at?: string | null
  paymentMethod?: string | null
  payment_method?: string | null
  vnpayTransactionRef?: string | null
  vnpay_transaction_ref?: string | null
  classSnapshot?: RawRecord
  class_snapshot?: RawRecord
  createdAt?: string
  created_at?: string
}

interface PaymentLinkDto {
  payment_url?: string
  paymentUrl?: string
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

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number) {
  return {
    totalItems: meta?.totalItems ?? meta?.total ?? 0,
    totalPages: meta?.totalPages ?? meta?.total_pages ?? 1,
    currentPage: meta?.currentPage ?? meta?.page ?? page,
    limit: meta?.limit ?? limit,
  }
}

function normalizeInvoice(item: InvoiceDto): StudentInvoice {
  const classInfo = record(item.class ?? item.classId ?? item.class_id)
  const classSnapshot = record(item.classSnapshot ?? item.class_snapshot)
  const student = record(item.studentId ?? item.student_id)
  const totalAmount = numberValue(item.totalAmount ?? item.total_amount)
  const paidAmount = numberValue(item.paidAmount ?? item.paid_amount)

  return {
    id: firstText(item.id, item._id),
    invoiceCode: firstText(item.invoiceCode, item.invoice_code) || 'Chưa có mã',
    branchId: firstText(item.branchId, item.branch_id),
    studentId: firstText(item.studentId, item.student_id, student.id, student._id),
    classId: firstText(item.classId, item.class_id, classInfo.id, classInfo._id),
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
      firstText(
        classSnapshot.subjectName,
        classSnapshot.subject_name,
        classInfo.subjectName,
        classInfo.subject_name,
      ) || 'Học phí lớp học',
    billingPeriod: firstText(item.billingPeriod, item.billing_period),
    totalAmount,
    paidAmount,
    remainingAmount:
      numberValue(item.remainingAmount ?? item.remaining_amount) || Math.max(0, totalAmount - paidAmount),
    tuitionFee: numberValue(classSnapshot.tuitionFee ?? classSnapshot.tuition_fee),
    status: firstText(item.status) || 'unpaid',
    paidAt: firstText(item.paidAt, item.paid_at),
    paymentMethod: firstText(item.paymentMethod, item.payment_method),
    vnpayTransactionRef: firstText(item.vnpayTransactionRef, item.vnpay_transaction_ref),
    createdAt: firstText(item.createdAt, item.created_at),
  }
}

function normalizePaymentHistory(item: PaymentHistoryDto): StudentPaymentHistory {
  return {
    id: firstText(item.id, item._id),
    invoiceId: firstText(item.invoiceId, item.invoice_id),
    invoiceCode: firstText(item.invoiceCode, item.invoice_code) || 'Chưa có mã',
    billingPeriod: firstText(item.billingPeriod, item.billing_period),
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

export async function getStudentInvoices(params: {
  studentId: string
  page?: number
  limit?: number
  status?: string
  billingPeriod?: string
}) {
  const page = params.page ?? 1
  const limit = params.limit ?? 100
  const { data } = await api.get<ListResponse<InvoiceDto>>('/invoices', {
    params: {
      page,
      limit,
      student_id: params.studentId,
      status: params.status || undefined,
      billing_period: params.billingPeriod || undefined,
    },
  })

  return {
    data: (data.data ?? [])
      .map(normalizeInvoice)
      .sort((a, b) => `${b.billingPeriod} ${b.createdAt}`.localeCompare(`${a.billingPeriod} ${a.createdAt}`)),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function getStudentPaymentHistory(params: {
  studentId: string
  page?: number
  limit?: number
}) {
  const page = params.page ?? 1
  const limit = params.limit ?? 50
  const { data } = await api.get<ListResponse<PaymentHistoryDto>>('/payments', {
    params: {
      page,
      limit,
      student_id: params.studentId,
    },
  })

  return {
    data: (data.data ?? []).map(normalizePaymentHistory),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function createVnpayPayment(invoiceId: string, returnUrl: string) {
  const requestBody = {
    return_url: returnUrl,
  }

  logVnpayDebug('[FE][VNPay][student][create-payment request]', {
    invoice_id: invoiceId,
    body: requestBody,
    return_url_query_params: getUrlQueryParams(returnUrl),
  })

  const { data } = await api.post<ApiResponse<PaymentLinkDto>>(
    `/invoices/${invoiceId}/vnpay/create-payment`,
    requestBody,
  )

  const paymentUrl = firstText(data.data?.payment_url, data.data?.paymentUrl)

  logVnpayDebug('[FE][VNPay][student][create-payment response]', {
    invoice_id: invoiceId,
    response_data: data.data,
  })
  if (paymentUrl) {
    logVnpayUrlQueryParams('[FE][VNPay][student][payment-url query params]', paymentUrl)
  }

  return paymentUrl
}
