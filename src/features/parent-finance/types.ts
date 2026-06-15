export type ParentInvoiceStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'cancelled' | string
export type ParentPaymentStatus = 'pending' | 'success' | 'failed' | 'refunded' | string

export interface ParentInvoice {
  id: string
  invoiceCode: string
  studentId: string
  studentName: string
  studentCode: string
  classId: string
  className: string
  subjectName: string
  billingPeriod: string
  sessionsAttended: number
  sessionsTotal: number | null
  feePerSession: number
  courseFee: number
  subtotal: number
  discountAmount: number
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  status: ParentInvoiceStatus
  dueDate: string
  paidAt: string
  paymentMethod: string
  createdAt: string
}

export interface ParentInvoiceSummary {
  totalInvoices: number
  totalAmount: number
  paidAmount: number
  payableAmount: number
  overdueAmount: number
  paidCount: number
  payableCount: number
  overdueCount: number
}

export interface ParentPaymentHistory {
  id: string
  invoiceId: string
  invoiceCode: string
  billingPeriod: string
  studentName: string
  studentCode: string
  paymentMethod: string
  amount: number
  status: ParentPaymentStatus
  receivedAt: string
  createdAt: string
  vnpayRef: string
  vnpayTransactionNo: string
  vnpayResponseCode: string
  vnpayResponseMessage: string
  vnpayTransactionStatus: string
  vnpayTransactionMessage: string
  failureMessage: string
}

export interface VnpayPaymentInfo {
  paymentUrl: string
  invoiceCode: string
  txnRef: string
  amount: number
  expiredAt: string
}
