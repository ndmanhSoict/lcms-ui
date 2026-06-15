export interface SystemDashboardBranch {
  id: string
  name: string
  contactEmail: string
  studentsActive: number
  parentsActive: number
  teachersActive: number
  isActive: boolean
}

export interface SystemDashboardSummary {
  totalBranches: number
  totalStudents: number
  totalParents: number
  totalTeachers: number
  totalActiveBranches: number
  totalPausedBranches: number
}

export interface SystemDashboardData {
  branches: SystemDashboardBranch[]
  summary: SystemDashboardSummary
}
