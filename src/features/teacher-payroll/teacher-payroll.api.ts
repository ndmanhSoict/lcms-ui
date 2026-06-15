import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { PayrollSession, PayrollTeacher, TeacherSalaryOverview, TeacherSalaryResult } from './types'

type RawRecord = Record<string, unknown>

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: Record<string, unknown>
}

interface TeacherDto {
  _id?: string
  id?: string
  fullName?: string
  full_name?: string
  userCode?: string
  user_code?: string
  email?: string
}

interface SalaryDto {
  teacher?: TeacherDto
  billing_period?: string
  rate_per_session?: number
  session_count?: number
  base_amount?: number
  bonus_amount?: number
  deduction_amount?: number
  total_amount?: number
  class_summary?: RawRecord[]
  sessions?: RawRecord[]
  generated_at?: string
}

interface SalaryOverviewDto {
  teacher?: TeacherDto
  billing_period?: string
  period_start?: string
  period_end?: string
  default_rate_per_session?: number
  scheduled_session_count?: number
  payable_session_count?: number
  completed_session_count?: number
  attendance_submitted_count?: number
  pending_attendance_count?: number
  pending_salary_session_count?: number
  estimated_base_amount?: number
  class_count?: number
  class_summary?: RawRecord[]
  latest_session?: RawRecord | null
  generated_at?: string
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeTeacher(item: TeacherDto): PayrollTeacher {
  return {
    id: firstText(item._id, item.id),
    fullName: firstText(item.fullName, item.full_name) || 'Giáo viên',
    userCode: firstText(item.userCode, item.user_code),
    email: firstText(item.email),
  }
}

function normalizeClassSummary(rows: RawRecord[] | undefined) {
  return arrayValue(rows).map((row) => ({
    classId: firstText(row.class_id),
    className: firstText(row.class_name) || 'Lớp học',
    subjectName: firstText(row.subject_name),
    sessions: numberValue(row.sessions),
    amount: numberValue(row.amount),
  }))
}

function normalizeSession(row: RawRecord): PayrollSession {
  return {
    id: firstText(row._id, row.session_id),
    classId: firstText(row.class_id),
    className: firstText(row.class_name) || 'Lớp học',
    classCode: firstText(row.class_code),
    subjectName: firstText(row.subject_name),
    sessionDate: firstText(row.session_date),
    startTime: firstText(row.start_time),
    endTime: firstText(row.end_time),
    status: firstText(row.status),
    attendanceStatus: firstText(row.attendance_status),
  }
}

function normalizeSalary(item: SalaryDto): TeacherSalaryResult {
  return {
    teacher: normalizeTeacher(item.teacher ?? {}),
    billingPeriod: firstText(item.billing_period),
    ratePerSession: numberValue(item.rate_per_session),
    sessionCount: numberValue(item.session_count),
    baseAmount: numberValue(item.base_amount),
    bonusAmount: numberValue(item.bonus_amount),
    deductionAmount: numberValue(item.deduction_amount),
    totalAmount: numberValue(item.total_amount),
    classSummary: normalizeClassSummary(item.class_summary),
    sessions: arrayValue(item.sessions).map(normalizeSession),
    generatedAt: firstText(item.generated_at),
  }
}

function normalizeOverview(item: SalaryOverviewDto): TeacherSalaryOverview {
  const latestSession = item.latest_session ? normalizeSession(item.latest_session) : null

  return {
    teacher: normalizeTeacher(item.teacher ?? {}),
    billingPeriod: firstText(item.billing_period),
    periodStart: firstText(item.period_start),
    periodEnd: firstText(item.period_end),
    defaultRatePerSession: numberValue(item.default_rate_per_session),
    scheduledSessionCount: numberValue(item.scheduled_session_count),
    payableSessionCount: numberValue(item.payable_session_count),
    completedSessionCount: numberValue(item.completed_session_count),
    attendanceSubmittedCount: numberValue(item.attendance_submitted_count),
    pendingAttendanceCount: numberValue(item.pending_attendance_count),
    pendingSalarySessionCount: numberValue(item.pending_salary_session_count),
    estimatedBaseAmount: numberValue(item.estimated_base_amount),
    classCount: numberValue(item.class_count),
    classSummary: normalizeClassSummary(item.class_summary),
    latestSession,
    generatedAt: firstText(item.generated_at),
  }
}

export async function getPayrollTeachers() {
  const { data } = await api.get<ListResponse<TeacherDto>>('/teachers', {
    params: { page: 1, limit: 100, isActive: 'true' },
  })
  return (data.data ?? []).map(normalizeTeacher)
}

export async function calculateTeacherSalary(params: {
  teacherId?: string
  billingPeriod: string
  ratePerSession: number
  bonusAmount: number
  deductionAmount: number
  self?: boolean
}) {
  const { data } = await api.get<ApiResponse<SalaryDto>>(
    params.self ? '/teachers/my-salary' : '/teachers/salary/calculate',
    {
      params: {
        teacher_id: params.self ? undefined : params.teacherId,
        billing_period: params.billingPeriod,
        rate_per_session: params.ratePerSession,
        bonus_amount: params.bonusAmount,
        deduction_amount: params.deductionAmount,
      },
    }
  )
  if (!data.data) throw new Error(data.message || 'Không tính được lương giáo viên')
  return normalizeSalary(data.data)
}

export async function getTeacherSalaryOverview(params: {
  teacherId?: string
  billingPeriod: string
  self?: boolean
}) {
  const { data } = await api.get<ApiResponse<SalaryOverviewDto>>(
    params.self ? '/teachers/my-salary/overview' : '/teachers/salary/overview',
    {
      params: {
        teacher_id: params.self ? undefined : params.teacherId,
        billing_period: params.billingPeriod,
      },
    },
  )
  if (!data.data) throw new Error(data.message || 'Không lấy được tổng quan kỳ lương')
  return normalizeOverview(data.data)
}
