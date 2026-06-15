import type { UserRole } from '@/types/auth'

export interface MessageUser {
  id: string
  fullName: string
  role: UserRole | string
  userCode: string
  email: string
  avatarUrl: string
  branchId: string
}

export interface ChatMessage {
  id: string
  threadId: string
  senderId: string
  receiverId: string
  messageType: 'text' | 'file' | 'image' | string
  content: string
  attachmentUrl: string
  isRead: boolean
  sentAt: string
}

export interface MessageThread {
  threadId: string
  otherUser: MessageUser | null
  lastMessage: {
    content: string
    messageType: string
    sentAt: string
    senderId: string
  }
  unreadCount: number
}
