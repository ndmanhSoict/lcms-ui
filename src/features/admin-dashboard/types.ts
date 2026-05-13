export interface SystemDashboardBranch {
  id: string
  name: string
  code?: string
  studentsActive: number
  revenueThisMonth: number
  unpaidCount: number
  unpaidAmount: number
}

export interface SystemDashboardSummary {
  totalBranches: number
  totalStudents: number
  totalRevenueThisMonth: number
  totalUnpaid: number
  totalUnpaidAmount: number
}

export interface SystemDashboardData {
  branches: SystemDashboardBranch[]
  summary: SystemDashboardSummary
}
