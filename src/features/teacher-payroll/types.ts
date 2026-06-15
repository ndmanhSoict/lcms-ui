export interface PayrollTeacher {
  id: string
  fullName: string
  userCode: string
  email: string
}

export interface PayrollSession {
  id: string
  classId: string
  className: string
  classCode: string
  subjectName: string
  sessionDate: string
  startTime: string
  endTime: string
  status: string
  attendanceStatus: string
}

export interface TeacherSalaryResult {
  teacher: PayrollTeacher
  billingPeriod: string
  ratePerSession: number
  sessionCount: number
  baseAmount: number
  bonusAmount: number
  deductionAmount: number
  totalAmount: number
  classSummary: Array<{
    classId: string
    className: string
    subjectName: string
    sessions: number
    amount: number
  }>
  sessions: PayrollSession[]
  generatedAt: string
}

export interface TeacherSalaryOverview {
  teacher: PayrollTeacher
  billingPeriod: string
  periodStart: string
  periodEnd: string
  defaultRatePerSession: number
  scheduledSessionCount: number
  payableSessionCount: number
  completedSessionCount: number
  attendanceSubmittedCount: number
  pendingAttendanceCount: number
  pendingSalarySessionCount: number
  estimatedBaseAmount: number
  classCount: number
  classSummary: TeacherSalaryResult['classSummary']
  latestSession: PayrollSession | null
  generatedAt: string
}
