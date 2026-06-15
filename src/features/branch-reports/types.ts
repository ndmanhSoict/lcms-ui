export type ReportMode = 'month' | 'year'

export interface BranchReportPeriod {
  mode: ReportMode
  year: number
  month: number | null
  start: string
  end: string
  label: string
}

export interface BranchReportSummary {
  revenue: number
  invoicedAmount: number
  outstandingAmount: number
  collectionRate: number
  totalInvoices: number
  paidInvoices: number
  overdueInvoices: number
  activeStudents: number
  newStudents: number
  leftStudents: number
  activeTeachers: number
  activeParents: number
  activeClasses: number
  upcomingClasses: number
  activeRooms: number
  totalSessions: number
  attendanceRate: number
  absentCount: number
  averageScore: number
  scoreRecords: number
}

export interface BranchReportTrend {
  key: string
  label: string
  revenue: number
  invoiced: number
  present: number
  absent: number
  attendanceRate: number
  newStudents: number
  leftStudents: number
  sessions: number
}

export interface ReportDistribution {
  status: string
  count: number
  amount?: number
}

export interface SubjectPerformance {
  subject: string
  averageScore: number
  records: number
  students: number
}

export interface TopClass {
  classId: string
  name: string
  subject: string
  teacher: string
  students: number
  capacity: number
  occupancyRate: number
}

export interface TeacherWorkload {
  teacherId: string
  name: string
  sessions: number
  classes: number
}

export interface RoomUsage {
  room: string
  sessions: number
}

export interface AttendanceRisk {
  studentId: string
  name: string
  code: string
  absent: number
  total: number
  attendanceRate: number
}

export interface BranchReportData {
  branchId: string
  generatedAt: string
  period: BranchReportPeriod
  summary: BranchReportSummary
  trends: BranchReportTrend[]
  distributions: {
    invoiceStatus: ReportDistribution[]
    classStatus: ReportDistribution[]
    sessionStatus: ReportDistribution[]
  }
  subjectPerformance: SubjectPerformance[]
  topClasses: TopClass[]
  teacherWorkload: TeacherWorkload[]
  roomUsage: RoomUsage[]
  attendanceRisk: AttendanceRisk[]
}
