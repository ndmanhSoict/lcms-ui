export type EvaluationPeriodType = 'session' | 'monthly' | 'course'
export type EvaluationStatus = 'draft' | 'published' | string

export interface EvaluationPerson {
  id: string
  fullName: string
  userCode: string
  email: string
}

export interface EvaluationClass {
  id: string
  name: string
  code: string
  subjectName: string
}

export interface EvaluationSession {
  id: string
  sessionDate: string
  startTime: string
  endTime: string
  roomCode: string
}

export interface EvaluationCriteria {
  id: string
  label: string
  score: string
  maxScore: string
  comment: string
}

export interface StudentEvaluation {
  id: string
  studentId: string
  student?: EvaluationPerson
  classId: string
  classInfo?: EvaluationClass
  session?: EvaluationSession
  periodType: EvaluationPeriodType
  periodLabel: string
  month: string
  title: string
  content: string
  strengths: string
  improvements: string
  recommendations: string
  attitudeScore: number | null
  studyScore: number | null
  homeworkScore: number | null
  criteria: EvaluationCriteria[]
  status: EvaluationStatus
  publishedAt: string
  createdAt: string
}

export interface EvaluationFormValues {
  studentId: string
  classId: string
  sessionId: string
  periodType: EvaluationPeriodType
  periodLabel: string
  month: string
  title: string
  content: string
  strengths: string
  improvements: string
  recommendations: string
  attitudeScore: string
  studyScore: string
  homeworkScore: string
  criteria: EvaluationCriteria[]
}
