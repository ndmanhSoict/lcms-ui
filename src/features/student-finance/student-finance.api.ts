import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { StudentInvoice } from './types'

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
  classId?: string | RawRecord
  class_id?: string | RawRecord
  billingPeriod?: string
  billing_period?: string
  totalAmount?: number
  total_amount?: number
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
  const classInfo = record(item.classId ?? item.class_id)
  const classSnapshot = record(item.classSnapshot ?? item.class_snapshot)
  const student = record(item.studentId ?? item.student_id)

  return {
    id: firstText(item.id, item._id),
    invoiceCode: firstText(item.invoiceCode, item.invoice_code) || 'Chưa có mã',
    branchId: firstText(item.branchId, item.branch_id),
    studentId: firstText(item.studentId, item.student_id, student.id, student._id),
    classId: firstText(item.classId, item.class_id, classInfo.id, classInfo._id),
    className: firstText(classInfo.name, classInfo.code, classSnapshot.className, classSnapshot.class_name),
    subjectName:
      firstText(
        classSnapshot.subjectName,
        classSnapshot.subject_name,
        classInfo.subjectName,
        classInfo.subject_name,
      ) || 'Học phí lớp học',
    billingPeriod: firstText(item.billingPeriod, item.billing_period),
    totalAmount: numberValue(item.totalAmount ?? item.total_amount),
    tuitionFee: numberValue(classSnapshot.tuitionFee ?? classSnapshot.tuition_fee),
    status: firstText(item.status) || 'unpaid',
    paidAt: firstText(item.paidAt, item.paid_at),
    paymentMethod: firstText(item.paymentMethod, item.payment_method),
    vnpayTransactionRef: firstText(item.vnpayTransactionRef, item.vnpay_transaction_ref),
    createdAt: firstText(item.createdAt, item.created_at),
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

export async function createVnpayPayment(invoiceId: string, returnUrl: string) {
  const { data } = await api.post<ApiResponse<PaymentLinkDto>>(
    `/invoices/${invoiceId}/vnpay/create-payment`,
    {
      return_url: returnUrl,
    },
  )

  return firstText(data.data?.payment_url, data.data?.paymentUrl)
}
