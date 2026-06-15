export type ExamQuestionType = 'multiple_choice' | 'true_false' | 'short_answer'
export type ExamStatus = 'draft' | 'published' | 'closed'
export type ExamTargetType = 'class' | 'course'
export type AttemptStatus = 'in_progress' | 'submitted' | 'auto_submitted' | 'graded'

export interface ExamOption {
  key: string
  content: string
}

export interface TrueFalseStatement extends ExamOption {
  answer: boolean
}

export interface ExamQuestion {
  id: string
  questionType: ExamQuestionType
  content: string
  imageUrl: string
  options: ExamOption[]
  statements: TrueFalseStatement[]
  correctAnswer: unknown
  score: number
  order: number
}

export interface ExamItem {
  id: string
  classId: string
  className: string
  classCode: string
  subjectName: string
  targetType: ExamTargetType
  title: string
  description: string
  durationMinutes: number
  totalScore: number
  passingScore: number | null
  availableFrom: string
  availableTo: string
  status: ExamStatus
  resultPublished: boolean
  resultPublishedAt: string
  attemptCount: number
  questionCount: number
  questions: ExamQuestion[]
  isOpen: boolean
  myAttempt: ExamAttemptSummary | null
}

export interface ExamAttemptSummary {
  id: string
  status: AttemptStatus
  startedAt: string
  submittedAt: string
  resultVisible: boolean
  score: number | null
  totalScore: number | null
}

export interface ExamAnswer {
  questionId: string
  answer: unknown
  isFlagged?: boolean
}

export interface ExamAttempt {
  id: string
  examId: string
  studentId: string
  classId: string
  status: AttemptStatus
  startedAt: string
  submittedAt: string
  draftExpiresAt: string
  timeRemainingSeconds: number
  answers: ExamAnswer[]
  lastSavedAt: string
  resultVisible: boolean
  score: number | null
  totalScore: number | null
  autoScore: number | null
  answerResults: ExamAnswerResult[]
  exam: ExamItem
}

export interface ExamAnswerResult {
  questionId: string
  questionType: ExamQuestionType
  studentAnswer: unknown
  correctAnswer: unknown
  isCorrect: boolean
  scoreEarned: number
}

export interface ExamSubmissionRow {
  id: string
  studentName: string
  studentCode: string
  studentEmail: string
  status: AttemptStatus
  startedAt: string
  submittedAt: string
  score: number | null
  totalScore: number | null
  tabSwitchCount: number
}

export interface ExamFormValues {
  classId: string
  targetType: ExamTargetType
  title: string
  description: string
  durationMinutes: string
  passingScore: string
  availableFrom: string
  availableTo: string
  shuffleQuestions: boolean
  shuffleOptions: boolean
  questions: ExamQuestion[]
}
