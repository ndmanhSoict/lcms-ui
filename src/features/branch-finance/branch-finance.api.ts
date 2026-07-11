import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  BranchInvoice,
  FinanceClassOption,
  FinanceUserOption,
  InvoiceListResult,
  MonthlyTuitionFormValues,
  MonthlyTuitionGenerationResult,
  TuitionCalculation,
  TuitionFormValues,
} from './types'

type RawRecord = Record<string, unknown>

interface BackendMeta {
  totalItems?: number
  totalPages?: number
  currentPage?: number
  total?: number
  total_pages?: number
  page?: number
  limit?: number
  total_amount?: number
  totalAmount?: number
}

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: BackendMeta
}

interface InvoiceDto {
  _id?: string
  id?: string
  invoice_code?: string
  invoiceCode?: string
  student?: RawRecord
  student_snapshot?: RawRecord
  studentSnapshot?: RawRecord
  studentId?: RawRecord | string
  student_id?: RawRecord | string
  class?: RawRecord
  class_snapshot?: RawRecord
  classSnapshot?: RawRecord
  classId?: RawRecord | string
  class_id?: RawRecord | string
  invoice_type?: string
  invoiceType?: string
  billing_period?: string
  billingPeriod?: string
  sessions_attended?: number
  sessionsAttended?: number
  sessions_total?: number
  sessionsTotal?: number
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
  due_date?: string
  dueDate?: string
  paid_at?: string
  paidAt?: string
  payment_method?: string
  paymentMethod?: string
  created_at?: string
  createdAt?: string
}

interface UserDto {
  _id?: string
  id?: string
  fullName?: string
  full_name?: string
  userCode?: string
  user_code?: string
  email?: string
  studentInfo?: {
    activeClassIds?: unknown[]
    active_class_ids?: unknown[]
  }
  student_info?: {
    activeClassIds?: unknown[]
    active_class_ids?: unknown[]
  }
}

interface ClassDto {
  _id?: string
  id?: string
  name?: string
  subject?: RawRecord
  subjectName?: string
  subject_name?: string
  classType?: string
  class_type?: string
  ongoingInfo?: RawRecord
  ongoing_info?: RawRecord
  courseInfo?: RawRecord
  course_info?: RawRecord
}

interface CalculationDto {
  student_id?: string
  class_id?: string
  invoice_type?: string
  billing_period?: string
  sessions_attended?: number
  sessions_total?: number
  fee_per_session?: number
  course_fee?: number
  subtotal?: number
  discount_amount?: number
  total_amount?: number
  due_date?: string
}

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function record(value: unknown): RawRecord {
  return isRecord(value) ? value : {}
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) return Number(value) || 0
  return 0
}

function objectId(value: unknown) {
  if (typeof value === 'string') return value
  const item = record(value)
  return firstText(item._id, item.id)
}

function optionalNumber(value: string) {
  const normalized = value.trim()
  return normalized ? Number(normalized) : undefined
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number) {
  return {
    totalItems: meta?.totalItems ?? meta?.total ?? 0,
    totalPages: meta?.totalPages ?? meta?.total_pages ?? 1,
    currentPage: meta?.currentPage ?? meta?.page ?? page,
    limit: meta?.limit ?? limit,
    totalAmount: numberValue(meta?.total_amount ?? meta?.totalAmount),
  }
}

function normalizeInvoice(item: InvoiceDto): BranchInvoice {
  const student = record(item.student ?? item.studentId ?? item.student_id)
  const cls = record(item.class ?? item.classId ?? item.class_id)
  const studentSnapshot = record(item.student_snapshot ?? item.studentSnapshot)
  const classSnapshot = record(item.class_snapshot ?? item.classSnapshot)
  const totalAmount = numberValue(item.total_amount ?? item.totalAmount)
  const paidAmount = numberValue(item.paid_amount ?? item.paidAmount)

  return {
    id: firstText(item._id, item.id),
    invoiceCode: firstText(item.invoice_code, item.invoiceCode) || 'Chưa có mã',
    studentId: firstText(student._id, student.id, item.studentId, item.student_id),
    studentName: firstText(student.full_name, student.fullName, studentSnapshot.fullName, studentSnapshot.full_name) || 'Học sinh',
    studentCode: firstText(student.user_code, student.userCode, studentSnapshot.studentCode, studentSnapshot.student_code),
    classId: firstText(cls._id, cls.id, item.classId, item.class_id),
    className: firstText(cls.name, classSnapshot.name) || 'Lớp học',
    classType: firstText(cls.class_type, cls.classType) || (firstText(item.invoice_type, item.invoiceType) === 'course' ? 'course' : 'ongoing'),
    invoiceType: firstText(item.invoice_type, item.invoiceType) || 'monthly',
    billingPeriod: firstText(item.billing_period, item.billingPeriod),
    sessionsAttended: numberValue(item.sessions_attended ?? item.sessionsAttended),
    sessionsTotal: numberValue(item.sessions_total ?? item.sessionsTotal),
    feePerSession: numberValue(item.fee_per_session ?? item.feePerSession),
    courseFee: numberValue(item.course_fee ?? item.courseFee),
    subtotal: numberValue(item.subtotal),
    discountAmount: numberValue(item.discount_amount ?? item.discountAmount),
    totalAmount,
    paidAmount,
    remainingAmount: numberValue(item.remaining_amount ?? item.remainingAmount) || Math.max(0, totalAmount - paidAmount),
    status: firstText(item.status) || 'unpaid',
    dueDate: firstText(item.due_date, item.dueDate),
    paidAt: firstText(item.paid_at, item.paidAt),
    paymentMethod: firstText(item.payment_method, item.paymentMethod),
    createdAt: firstText(item.created_at, item.createdAt),
  }
}

function normalizeUser(item: UserDto): FinanceUserOption {
  const studentInfo = item.studentInfo ?? item.student_info
  const activeClassIds = studentInfo?.activeClassIds ?? studentInfo?.active_class_ids ?? []

  return {
    id: firstText(item._id, item.id),
    fullName: firstText(item.fullName, item.full_name) || 'Học sinh',
    userCode: firstText(item.userCode, item.user_code),
    email: firstText(item.email),
    activeClassIds: activeClassIds.map(objectId).filter(Boolean),
  }
}

function normalizeClass(item: ClassDto): FinanceClassOption {
  const ongoingInfo = record(item.ongoingInfo ?? item.ongoing_info)
  const courseInfo = record(item.courseInfo ?? item.course_info)
  const subject = record(item.subject)

  return {
    id: firstText(item._id, item.id),
    name: firstText(item.name) || 'Lớp học',
    subjectName: firstText(subject.name, item.subjectName, item.subject_name),
    classType: firstText(item.classType, item.class_type) || 'ongoing',
    feePerSession: numberValue(ongoingInfo.feePerSession ?? ongoingInfo.fee_per_session),
    courseFee: numberValue(courseInfo.feePerCourse ?? courseInfo.fee_per_course),
  }
}

function normalizeCalculation(item: CalculationDto): TuitionCalculation {
  return {
    studentId: firstText(item.student_id),
    classId: firstText(item.class_id),
    invoiceType: firstText(item.invoice_type) || 'monthly',
    billingPeriod: firstText(item.billing_period),
    sessionsAttended: numberValue(item.sessions_attended),
    sessionsTotal: numberValue(item.sessions_total),
    feePerSession: numberValue(item.fee_per_session),
    courseFee: numberValue(item.course_fee),
    subtotal: numberValue(item.subtotal),
    discountAmount: numberValue(item.discount_amount),
    totalAmount: numberValue(item.total_amount),
    dueDate: firstText(item.due_date),
  }
}

function dueDateToIso(value: string) {
  return value ? new Date(`${value}T23:59:59`).toISOString() : undefined
}

function invoicePayload(values: TuitionFormValues) {
  return {
    student_id: values.studentId,
    class_id: values.classId,
    invoice_type: values.invoiceType,
    billing_period: values.billingPeriod,
    sessions_attended: optionalNumber(values.sessionsAttended),
    sessions_total: optionalNumber(values.sessionsTotal),
    fee_per_session: optionalNumber(values.feePerSession),
    course_fee: optionalNumber(values.courseFee),
    discount_amount: Number(values.discountAmount || 0),
    discount_note: values.discountNote.trim() || undefined,
    due_date: dueDateToIso(values.dueDate),
    note: values.note.trim() || undefined,
  }
}

export async function getBranchInvoices(params: {
  page?: number
  limit?: number
  status?: string
  billingPeriod?: string
  classType?: string
}): Promise<InvoiceListResult> {
  const page = params.page ?? 1
  const limit = params.limit ?? 50
  const { data } = await api.get<ListResponse<InvoiceDto>>('/invoices', {
    params: {
      page,
      limit,
      status: params.status || undefined,
      billing_period: params.billingPeriod || undefined,
      class_type: params.classType || undefined,
    },
  })

  return {
    data: (data.data ?? []).map(normalizeInvoice),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function getFinanceStudents(search?: string) {
  const { data } = await api.get<ListResponse<UserDto>>('/student/all', {
    params: { page: 1, limit: 100, search: search || undefined },
  })
  return (data.data ?? []).map(normalizeUser)
}

export async function getFinanceClasses(search?: string) {
  const { data } = await api.get<ListResponse<ClassDto>>('/class/all', {
    params: { page: 1, limit: 100, search: search || undefined, status: 'active' },
  })
  return (data.data ?? []).map(normalizeClass)
}

export async function calculateTuition(values: TuitionFormValues) {
  const { data } = await api.post<ApiResponse<CalculationDto>>('/invoices/calculate', invoicePayload(values))
  if (!data.data) throw new Error(data.message || 'Không tính được học phí')
  return normalizeCalculation(data.data)
}

export async function createTuitionInvoice(values: TuitionFormValues) {
  const { data } = await api.post<ApiResponse<InvoiceDto>>('/invoices', invoicePayload(values))
  if (!data.data) throw new Error(data.message || 'Không tạo được phiếu học phí')
  return normalizeInvoice(data.data)
}

export async function generateMonthlyTuition(values: MonthlyTuitionFormValues) {
  const { data } = await api.post<ApiResponse<MonthlyTuitionGenerationResult>>('/invoices/batch-generate', {
    class_id: values.classId,
    billing_period: values.billingPeriod,
    due_date: dueDateToIso(values.dueDate),
  })
  if (!data.data) throw new Error(data.message || 'Không tạo được phiếu học phí tháng')
  return data.data
}

export async function payInvoiceCash(invoiceId: string, amount: number, note?: string) {
  await api.post<ApiResponse>(`/invoices/${invoiceId}/pay-cash`, {
    amount,
    note: note?.trim() || undefined,
  })
}

export async function deleteTuitionInvoice(invoiceId: string) {
  await api.delete<ApiResponse>(`/invoices/${invoiceId}`)
}
