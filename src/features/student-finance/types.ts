export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue' | 'cancelled' | string
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'refunded' | string

export interface StudentInvoice {
  id: string
  invoiceCode: string
  branchId: string
  studentId: string
  classId: string
  className: string
  subjectName: string
  billingPeriod: string
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  tuitionFee: number
  status: InvoiceStatus
  paidAt: string
  paymentMethod: string
  vnpayTransactionRef: string
  createdAt: string
}

export interface StudentPaymentHistory {
  id: string
  invoiceId: string
  invoiceCode: string
  billingPeriod: string
  paymentMethod: string
  amount: number
  status: PaymentStatus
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

export interface InvoiceSummary {
  totalInvoices: number
  totalAmount: number
  paidAmount: number
  unpaidAmount: number
  overdueAmount: number
  paidCount: number
  unpaidCount: number
  overdueCount: number
  cancelledCount: number
}
