import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { BranchReportData, ReportMode } from './types'

type RawObject = Record<string, unknown>

function numberValue(value: unknown) {
  const parsed = Number(value ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

function stringValue(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function objectValue(value: unknown): RawObject {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as RawObject) : {}
}

function arrayValue(value: unknown): RawObject[] {
  return Array.isArray(value) ? value.map(objectValue) : []
}

function normalizeReport(raw: unknown): BranchReportData {
  const data = objectValue(raw)
  const period = objectValue(data.period)
  const summary = objectValue(data.summary)
  const distributions = objectValue(data.distributions)

  return {
    branchId: stringValue(data.branch_id),
    generatedAt: stringValue(data.generated_at),
    period: {
      mode: period.mode === 'year' ? 'year' : 'month',
      year: numberValue(period.year),
      month: period.month === null ? null : numberValue(period.month),
      start: stringValue(period.start),
      end: stringValue(period.end),
      label: stringValue(period.label),
    },
    summary: {
      revenue: numberValue(summary.revenue),
      invoicedAmount: numberValue(summary.invoiced_amount),
      outstandingAmount: numberValue(summary.outstanding_amount),
      collectionRate: numberValue(summary.collection_rate),
      totalInvoices: numberValue(summary.total_invoices),
      paidInvoices: numberValue(summary.paid_invoices),
      overdueInvoices: numberValue(summary.overdue_invoices),
      activeStudents: numberValue(summary.active_students),
      newStudents: numberValue(summary.new_students),
      leftStudents: numberValue(summary.left_students),
      activeTeachers: numberValue(summary.active_teachers),
      activeParents: numberValue(summary.active_parents),
      activeClasses: numberValue(summary.active_classes),
      upcomingClasses: numberValue(summary.upcoming_classes),
      activeRooms: numberValue(summary.active_rooms),
      totalSessions: numberValue(summary.total_sessions),
      attendanceRate: numberValue(summary.attendance_rate),
      absentCount: numberValue(summary.absent_count),
      averageScore: numberValue(summary.average_score),
      scoreRecords: numberValue(summary.score_records),
    },
    trends: arrayValue(data.trends).map((item) => ({
      key: stringValue(item.key),
      label: stringValue(item.label),
      revenue: numberValue(item.revenue),
      invoiced: numberValue(item.invoiced),
      present: numberValue(item.present),
      absent: numberValue(item.absent),
      attendanceRate: numberValue(item.attendance_rate),
      newStudents: numberValue(item.new_students),
      leftStudents: numberValue(item.left_students),
      sessions: numberValue(item.sessions),
    })),
    distributions: {
      invoiceStatus: arrayValue(distributions.invoice_status).map((item) => ({
        status: stringValue(item.status),
        count: numberValue(item.count),
        amount: numberValue(item.amount),
      })),
      classStatus: arrayValue(distributions.class_status).map((item) => ({
        status: stringValue(item.status),
        count: numberValue(item.count),
      })),
      sessionStatus: arrayValue(distributions.session_status).map((item) => ({
        status: stringValue(item.status),
        count: numberValue(item.count),
      })),
    },
    subjectPerformance: arrayValue(data.subject_performance).map((item) => ({
      subject: stringValue(item.subject),
      averageScore: numberValue(item.average_score),
      records: numberValue(item.records),
      students: numberValue(item.students),
    })),
    topClasses: arrayValue(data.top_classes).map((item) => ({
      classId: stringValue(item.class_id),
      name: stringValue(item.name),
      subject: stringValue(item.subject),
      teacher: stringValue(item.teacher),
      students: numberValue(item.students),
      capacity: numberValue(item.capacity),
      occupancyRate: numberValue(item.occupancy_rate),
    })),
    teacherWorkload: arrayValue(data.teacher_workload).map((item) => ({
      teacherId: stringValue(item.teacher_id),
      name: stringValue(item.name),
      sessions: numberValue(item.sessions),
      classes: numberValue(item.classes),
    })),
    roomUsage: arrayValue(data.room_usage).map((item) => ({
      room: stringValue(item.room),
      sessions: numberValue(item.sessions),
    })),
    attendanceRisk: arrayValue(data.attendance_risk).map((item) => ({
      studentId: stringValue(item.student_id),
      name: stringValue(item.name),
      code: stringValue(item.code),
      absent: numberValue(item.absent),
      total: numberValue(item.total),
      attendanceRate: numberValue(item.attendance_rate),
    })),
  }
}

export async function getBranchReport(params: { mode: ReportMode; year: number; month?: number }) {
  const { data } = await api.get<ApiResponse<unknown>>('/reports/branch-analytics', {
    params: {
      mode: params.mode,
      year: params.year,
      ...(params.mode === 'month' ? { month: params.month } : {}),
    },
  })

  return normalizeReport(data.data)
}
