import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { SystemDashboardBranch, SystemDashboardData } from './types'

interface SwaggerSystemDashboardItem {
  branch?: {
    _id?: string
    name?: string
    email?: string
    is_active?: boolean
    isActive?: boolean
  }
  stats?: {
    students_active?: number
    parents_active?: number
    teachers_active?: number
  }
}

interface BackendSystemDashboardBranch {
  branch_id?: string
  branch_name?: string
  contact_email?: string
  students_active?: number
  parents_active?: number
  teachers_active?: number
  is_active?: boolean
}

interface BackendSystemDashboardData {
  branches?: BackendSystemDashboardBranch[]
  total_students?: number
  total_parents?: number
  total_teachers?: number
  total_active_branches?: number
  total_paused_branches?: number
}

function toNumber(value: number | undefined) {
  return Number(value ?? 0)
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeSwaggerItem(item: SwaggerSystemDashboardItem): SystemDashboardBranch {
  return {
    id: item.branch?._id ?? '',
    name: item.branch?.name ?? 'Cơ sở chưa đặt tên',
    contactEmail: item.branch?.email ?? '',
    studentsActive: toNumber(item.stats?.students_active),
    parentsActive: toNumber(item.stats?.parents_active),
    teachersActive: toNumber(item.stats?.teachers_active),
    isActive: Boolean(item.branch?.is_active ?? item.branch?.isActive),
  }
}

function normalizeBackendBranch(item: BackendSystemDashboardBranch): SystemDashboardBranch {
  return {
    id: item.branch_id ?? '',
    name: item.branch_name ?? 'Cơ sở chưa đặt tên',
    contactEmail: item.contact_email ?? '',
    studentsActive: toNumber(item.students_active),
    parentsActive: toNumber(item.parents_active),
    teachersActive: toNumber(item.teachers_active),
    isActive: Boolean(item.is_active),
  }
}

function buildSummary(branches: SystemDashboardBranch[]): SystemDashboardData['summary'] {
  return branches.reduce(
    (summary, branch) => ({
      totalBranches: summary.totalBranches + 1,
      totalStudents: summary.totalStudents + branch.studentsActive,
      totalParents: summary.totalParents + branch.parentsActive,
      totalTeachers: summary.totalTeachers + branch.teachersActive,
      totalActiveBranches: summary.totalActiveBranches + (branch.isActive ? 1 : 0),
      totalPausedBranches: summary.totalPausedBranches + (branch.isActive ? 0 : 1),
    }),
    {
      totalBranches: 0,
      totalStudents: 0,
      totalParents: 0,
      totalTeachers: 0,
      totalActiveBranches: 0,
      totalPausedBranches: 0,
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

  const branches = arrayValue(data?.branches).map(normalizeBackendBranch)
  const fallbackSummary = buildSummary(branches)

  return {
    branches,
    summary: {
      totalBranches: branches.length,
      totalStudents: data?.total_students ?? fallbackSummary.totalStudents,
      totalParents: data?.total_parents ?? fallbackSummary.totalParents,
      totalTeachers: data?.total_teachers ?? fallbackSummary.totalTeachers,
      totalActiveBranches:
        data?.total_active_branches ?? fallbackSummary.totalActiveBranches,
      totalPausedBranches:
        data?.total_paused_branches ?? fallbackSummary.totalPausedBranches,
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
