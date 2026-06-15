import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { BranchDashboardData, RevenueReportData } from './types'

interface BranchDashboardDto {
  branch_id?: string
  as_of?: string
  students?: {
    total_active?: number
    new_this_month?: number
    no_class?: number
  }
  classes?: {
    total_active?: number
    total_students_enrolled?: number
  }
  finance?: {
    revenue_this_month?: number
    revenue_last_month?: number
    unpaid_invoices?: number
    unpaid_amount?: number
    overdue_invoices?: number
  }
  attendance?: {
    this_week_sessions?: number
    avg_attendance_rate?: number
  }
}

interface RevenueReportDto {
  summary?: {
    total_revenue?: number
    total_invoices?: number
    paid_invoices?: number
    unpaid_invoices?: number
  }
  monthly?: {
    period?: string
    revenue?: number
    invoice_count?: number
    paid_count?: number
    unpaid_count?: number
  }[]
  by_subject?: {
    subject_name?: string
    revenue?: number
  }[]
}

function toNumber(value: number | undefined) {
  return Number(value ?? 0)
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeBranchDashboard(data: BranchDashboardDto | undefined): BranchDashboardData {
  return {
    branchId: data?.branch_id ?? '',
    asOf: data?.as_of,
    students: {
      totalActive: toNumber(data?.students?.total_active),
      newThisMonth: toNumber(data?.students?.new_this_month),
      noClass: toNumber(data?.students?.no_class),
    },
    classes: {
      totalActive: toNumber(data?.classes?.total_active),
      totalStudentsEnrolled: toNumber(data?.classes?.total_students_enrolled),
    },
    finance: {
      revenueThisMonth: toNumber(data?.finance?.revenue_this_month),
      revenueLastMonth: toNumber(data?.finance?.revenue_last_month),
      unpaidInvoices: toNumber(data?.finance?.unpaid_invoices),
      unpaidAmount: toNumber(data?.finance?.unpaid_amount),
      overdueInvoices: toNumber(data?.finance?.overdue_invoices),
    },
    attendance: {
      thisWeekSessions: toNumber(data?.attendance?.this_week_sessions),
      avgAttendanceRate: toNumber(data?.attendance?.avg_attendance_rate),
    },
  }
}

function normalizeRevenueReport(data: RevenueReportDto | undefined): RevenueReportData {
  return {
    summary: {
      totalRevenue: toNumber(data?.summary?.total_revenue),
      totalInvoices: toNumber(data?.summary?.total_invoices),
      paidInvoices: toNumber(data?.summary?.paid_invoices),
      unpaidInvoices: toNumber(data?.summary?.unpaid_invoices),
    },
    monthly:
      arrayValue(data?.monthly).map((item) => ({
        period: item.period ?? '',
        revenue: toNumber(item.revenue),
        invoiceCount: toNumber(item.invoice_count),
        paidCount: toNumber(item.paid_count),
        unpaidCount: toNumber(item.unpaid_count),
      })),
    bySubject:
      arrayValue(data?.by_subject).map((item) => ({
        subjectName: item.subject_name ?? 'Chưa phân môn',
        revenue: toNumber(item.revenue),
      })),
  }
}

export async function getBranchDashboard(branchId?: string | null) {
  const { data } = await api.get<ApiResponse<BranchDashboardDto>>('/reports/branch-dashboard', {
    params: branchId ? { branch_id: branchId } : undefined,
  })

  return normalizeBranchDashboard(data.data)
}

export async function getRevenueReport(params: {
  branchId?: string | null
  year: number
  fromMonth?: number
  toMonth?: number
}) {
  const { data } = await api.get<ApiResponse<RevenueReportDto>>('/reports/revenue', {
    params: {
      year: params.year,
      from_month: params.fromMonth ?? 1,
      to_month: params.toMonth ?? 12,
      ...(params.branchId ? { branch_id: params.branchId } : {}),
    },
  })

  return normalizeRevenueReport(data.data)
}
