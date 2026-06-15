export type BranchInvoiceStatus = 'unpaid' | 'paid' | 'overdue' | 'cancelled' | 'partial' | string

export interface FinanceUserOption {
  id: string
  fullName: string
  userCode: string
  email: string
  activeClassIds: string[]
}

export interface FinanceClassOption {
  id: string
  name: string
  subjectName: string
  classType: 'monthly' | 'course' | 'ongoing' | string
  feePerSession: number
  courseFee: number
}

export interface BranchInvoice {
  id: string
  invoiceCode: string
  studentId: string
  studentName: string
  studentCode: string
  classId: string
  className: string
  classType: 'ongoing' | 'course' | string
  invoiceType: string
  billingPeriod: string
  sessionsAttended: number
  sessionsTotal: number
  feePerSession: number
  courseFee: number
  subtotal: number
  discountAmount: number
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  status: BranchInvoiceStatus
  dueDate: string
  paidAt: string
  paymentMethod: string
  createdAt: string
}

export interface MonthlyTuitionFormValues {
  classId: string
  billingPeriod: string
  dueDate: string
}

export interface MonthlyTuitionGenerationResult {
  generated: number
  skipped: number
  failed: number
  message: string
}

export interface TuitionCalculation {
  studentId: string
  classId: string
  invoiceType: string
  billingPeriod: string
  sessionsAttended: number
  sessionsTotal: number
  feePerSession: number
  courseFee: number
  subtotal: number
  discountAmount: number
  totalAmount: number
  dueDate: string
}

export interface TuitionFormValues {
  studentId: string
  classId: string
  invoiceType: 'monthly' | 'course'
  billingPeriod: string
  sessionsAttended: string
  sessionsTotal: string
  feePerSession: string
  courseFee: string
  discountAmount: string
  discountNote: string
  dueDate: string
  note: string
}

export interface InvoiceListResult {
  data: BranchInvoice[]
  meta: {
    totalItems: number
    totalPages: number
    currentPage: number
    limit: number
    totalAmount: number
  }
}
