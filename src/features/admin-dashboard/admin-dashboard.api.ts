import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { SystemDashboardBranch, SystemDashboardData } from './types'

interface SwaggerSystemDashboardItem {
  branch?: {
    _id?: string
    name?: string
    code?: string
  }
  stats?: {
    students_active?: number
    revenue_this_month?: number
    unpaid_count?: number
    unpaid_amount?: number
  }
}

interface BackendSystemDashboardBranch {
  branch_id?: string
  branch_name?: string
  branch_code?: string
  students_active?: number
  revenue_this_month?: number
  unpaid_count?: number
  unpaid_amount?: number
}

interface BackendSystemDashboardData {
  branches?: BackendSystemDashboardBranch[]
  total_students?: number
  total_revenue_this_month?: number
  total_unpaid?: number
  total_unpaid_amount?: number
}

function toNumber(value: number | undefined) {
  return Number(value ?? 0)
}

function normalizeSwaggerItem(item: SwaggerSystemDashboardItem): SystemDashboardBranch {
  return {
    id: item.branch?._id ?? '',
    name: item.branch?.name ?? 'Cơ sở chưa đặt tên',
    code: item.branch?.code,
    studentsActive: toNumber(item.stats?.students_active),
    revenueThisMonth: toNumber(item.stats?.revenue_this_month),
    unpaidCount: toNumber(item.stats?.unpaid_count),
    unpaidAmount: toNumber(item.stats?.unpaid_amount),
  }
}

function normalizeBackendBranch(item: BackendSystemDashboardBranch): SystemDashboardBranch {
  return {
    id: item.branch_id ?? '',
    name: item.branch_name ?? 'Cơ sở chưa đặt tên',
    code: item.branch_code,
    studentsActive: toNumber(item.students_active),
    revenueThisMonth: toNumber(item.revenue_this_month),
    unpaidCount: toNumber(item.unpaid_count),
    unpaidAmount: toNumber(item.unpaid_amount),
  }
}

function buildSummary(branches: SystemDashboardBranch[]): SystemDashboardData['summary'] {
  return branches.reduce(
    (summary, branch) => ({
      totalBranches: summary.totalBranches + 1,
      totalStudents: summary.totalStudents + branch.studentsActive,
      totalRevenueThisMonth: summary.totalRevenueThisMonth + branch.revenueThisMonth,
      totalUnpaid: summary.totalUnpaid + branch.unpaidCount,
      totalUnpaidAmount: summary.totalUnpaidAmount + branch.unpaidAmount,
    }),
    {
      totalBranches: 0,
      totalStudents: 0,
      totalRevenueThisMonth: 0,
      totalUnpaid: 0,
      totalUnpaidAmount: 0,
    },
  )
}

function normalizeDashboardData(data: BackendSystemDashboardData | SwaggerSystemDashboardItem[] | undefined): SystemDashboardData {
  if (Array.isArray(data)) {
    const branches = data.map(normalizeSwaggerItem)
    return {
      branches,
      summary: buildSummary(branches),
    }
  }

  const branches = data?.branches?.map(normalizeBackendBranch) ?? []

  return {
    branches,
    summary: {
      totalBranches: branches.length,
      totalStudents: toNumber(data?.total_students),
      totalRevenueThisMonth: toNumber(data?.total_revenue_this_month),
      totalUnpaid: toNumber(data?.total_unpaid),
      totalUnpaidAmount: toNumber(data?.total_unpaid_amount),
    },
  }
}

export async function getSystemDashboard() {
  const { data } =
    await api.get<ApiResponse<BackendSystemDashboardData | SwaggerSystemDashboardItem[]>>(
      '/reports/system-dashboard',
    )

  return normalizeDashboardData(data.data)
}
