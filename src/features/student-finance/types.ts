export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue' | 'cancelled' | string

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
  tuitionFee: number
  status: InvoiceStatus
  paidAt: string
  paymentMethod: string
  vnpayTransactionRef: string
  createdAt: string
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
