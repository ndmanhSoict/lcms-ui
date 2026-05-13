export interface NotificationItem {
  id: string
  userId: string
  branchId: string
  type: string
  title: string
  body: string
  isRead: boolean
  readAt: string
  createdAt: string
}

export interface NotificationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface NotificationListResult {
  data: NotificationItem[]
  meta: NotificationMeta
}

export interface NotificationSummary {
  total: number
  unread: number
  read: number
  today: number
}
