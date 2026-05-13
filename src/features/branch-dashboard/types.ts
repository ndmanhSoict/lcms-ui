export interface BranchDashboardData {
  branchId: string
  asOf?: string
  students: {
    totalActive: number
    newThisMonth: number
    noClass: number
  }
  classes: {
    totalActive: number
    totalStudentsEnrolled: number
  }
  finance: {
    revenueThisMonth: number
    revenueLastMonth: number
    unpaidInvoices: number
    unpaidAmount: number
    overdueInvoices: number
  }
  attendance: {
    thisWeekSessions: number
    avgAttendanceRate: number
  }
}

export interface RevenueReportData {
  summary: {
    totalRevenue: number
    totalInvoices: number
    paidInvoices: number
    unpaidInvoices: number
  }
  monthly: {
    period: string
    revenue: number
    invoiceCount: number
    paidCount: number
    unpaidCount: number
  }[]
  bySubject: {
    subjectName: string
    revenue: number
  }[]
}
