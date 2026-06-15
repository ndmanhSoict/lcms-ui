export type QuestionType = 'single_choice' | 'multiple_choice' | 'short_text'

export interface AssignmentOption {
  id: string
  text: string
  isCorrect?: boolean
}

export interface AssignmentQuestion {
  id: string
  prompt: string
  type: QuestionType
  points?: number
  options: AssignmentOption[]
}

export interface AssignmentSubmission {
  id: string
  studentId: string
  studentName: string
  studentCode: string
  status: string
  contentText: string
  attachmentUrls: string[]
  answers: SubmissionAnswer[]
  submittedAt: string
  isLate: boolean
  score: number | null
  maxScore: number | null
  feedback: string
  feedbackAttachmentUrls: string[]
  gradedAt: string
  resubmitCount: number
  canResubmit: boolean
}

export interface SubmissionAnswer {
  questionId: string
  value: string | string[]
  score?: number | null
  isCorrect?: boolean | null
}

export interface AssignmentItem {
  id: string
  classId: string
  className: string
  title: string
  description: string
  attachmentUrls: string[]
  questions: AssignmentQuestion[]
  dueDate: string
  maxScore: number | null
  autoGrade: boolean
  releaseScoreAfterDueDate: boolean
  scoreReleased: boolean
  answersReleased: boolean
  answersReleasedAt: string
  status: string
  submissionCount: number
  gradedCount: number
  mySubmission: AssignmentSubmission | null
}

export interface AssignmentFormValues {
  classId: string
  title: string
  description: string
  dueDate: string
  maxScore: string
  autoGrade: boolean
  questions: AssignmentQuestion[]
  files: File[]
}
