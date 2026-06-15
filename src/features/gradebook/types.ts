export type GradebookStatus = 'draft' | 'published' | string

export interface GradebookPerson {
  id: string
  fullName: string
  userCode?: string
  email?: string
}

export interface AttendanceSummary {
  totalSessions: number
  presentCount: number
  absentCount: number
  attendanceRate: number
  note: string
}

export interface HomeworkScore {
  id: string
  assignmentId?: string
  title: string
  score: string
  maxScore: string
  weight: string
  dueDate: string
  submittedAt: string
  feedback: string
}

export interface TestScore {
  id: string
  examId?: string
  title: string
  score: string
  totalScore: string
  weight: string
  testDate: string
  note: string
}

export interface SessionComment {
  id: string
  sessionId?: string
  sessionDate: string
  topic: string
  attendanceStatus: string
  attitudeScore: string
  comment: string
}

export interface MonthlyComment {
  id: string
  month: string
  comment: string
  strengths: string
  improvements: string
}

export interface GradebookRecord {
  id: string
  studentId: string
  student?: GradebookPerson
  classId: string
  className: string
  classCode: string
  subjectName: string
  teacherName: string
  academicPeriod: string
  attendanceSummary: AttendanceSummary
  homeworkScores: HomeworkScore[]
  assignmentAvg: number | null
  testScores: TestScore[]
  examScores: TestScore[]
  finalScore: number | null
  regularComment: string
  teacherComment: string
  courseComment: string
  sessionComments: SessionComment[]
  monthlyComments: MonthlyComment[]
  status: GradebookStatus
  publishedAt: string
  updatedAt: string
}

export interface GradebookFormValues {
  studentId: string
  classId: string
  academicPeriod: string
  attendanceSummary: AttendanceSummary
  homeworkScores: HomeworkScore[]
  testScores: TestScore[]
  regularComment: string
  teacherComment: string
  courseComment: string
  sessionComments: SessionComment[]
  monthlyComments: MonthlyComment[]
}
