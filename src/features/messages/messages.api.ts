import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { ChatMessage, MessageThread, MessageUser } from './types'

type RawRecord = Record<string, unknown>

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: {
    total?: number
    totalItems?: number
    page?: number
    currentPage?: number
    limit?: number
    totalPages?: number
  }
}

interface UserDto {
  _id?: string
  id?: string
  full_name?: string
  fullName?: string
  role?: string
  user_code?: string
  userCode?: string
  email?: string
  avatar_url?: string
  avatarUrl?: string
  branch_id?: string
  branchId?: string
}

interface MessageDto {
  _id?: string
  id?: string
  thread_id?: string
  threadId?: string
  sender_id?: string
  senderId?: string
  receiver_id?: string
  receiverId?: string
  message_type?: string
  messageType?: string
  content?: string
  attachment_url?: string
  attachmentUrl?: string
  is_read?: boolean
  isRead?: boolean
  sent_at?: string
  sentAt?: string
}

interface ThreadDto {
  thread_id?: string
  threadId?: string
  other_user?: UserDto | null
  otherUser?: UserDto | null
  last_message?: RawRecord
  lastMessage?: RawRecord
  unread_count?: number
  unreadCount?: number
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function normalizeUser(item: UserDto | null | undefined): MessageUser | null {
  if (!item) return null

  return {
    id: firstText(item.id, item._id),
    fullName: firstText(item.fullName, item.full_name) || 'Người dùng',
    role: firstText(item.role),
    userCode: firstText(item.userCode, item.user_code),
    email: firstText(item.email),
    avatarUrl: firstText(item.avatarUrl, item.avatar_url),
    branchId: firstText(item.branchId, item.branch_id),
  }
}

function normalizeMessage(item: MessageDto): ChatMessage {
  return {
    id: firstText(item.id, item._id),
    threadId: firstText(item.threadId, item.thread_id),
    senderId: firstText(item.senderId, item.sender_id),
    receiverId: firstText(item.receiverId, item.receiver_id),
    messageType: firstText(item.messageType, item.message_type) || 'text',
    content: firstText(item.content),
    attachmentUrl: firstText(item.attachmentUrl, item.attachment_url),
    isRead: Boolean(item.isRead ?? item.is_read),
    sentAt: firstText(item.sentAt, item.sent_at),
  }
}

function normalizeThread(item: ThreadDto): MessageThread {
  const last = (item.lastMessage ?? item.last_message ?? {}) as RawRecord

  return {
    threadId: firstText(item.threadId, item.thread_id),
    otherUser: normalizeUser(item.otherUser ?? item.other_user),
    lastMessage: {
      content: firstText(last.content),
      messageType: firstText(last.messageType, last.message_type) || 'text',
      sentAt: firstText(last.sentAt, last.sent_at),
      senderId: firstText(last.senderId, last.sender_id),
    },
    unreadCount: numberValue(item.unreadCount ?? item.unread_count),
  }
}

export async function getMessageUsers(search?: string) {
  const { data } = await api.get<ListResponse<UserDto>>('/messages/users', {
    params: { search: search || undefined, limit: 50 },
  })
  return (data.data ?? [])
    .map(normalizeUser)
    .filter((item): item is MessageUser => Boolean(item?.id))
}

export async function getMessageThreads() {
  const { data } = await api.get<ListResponse<ThreadDto>>('/messages/threads')
  return (data.data ?? []).map(normalizeThread)
}

export async function getThreadMessages(threadId: string) {
  const { data } = await api.get<ListResponse<MessageDto>>(`/messages/threads/${threadId}`, {
    params: { page: 1, limit: 200 },
  })
  return (data.data ?? []).map(normalizeMessage)
}

export async function sendMessage(payload: {
  receiverId: string
  content: string
  messageType?: string
}) {
  const { data } = await api.post<ApiResponse<MessageDto>>('/messages', {
    receiver_id: payload.receiverId,
    content: payload.content,
    message_type: payload.messageType ?? 'text',
  })
  if (!data.data) throw new Error(data.message || 'Không gửi được tin nhắn')
  return normalizeMessage(data.data)
}

export async function getUnreadMessageCount() {
  const { data } =
    await api.get<ApiResponse<{ unread_count?: number; unreadCount?: number }>>(
      '/messages/unread-count'
    )
  return numberValue(data.data?.unread_count ?? data.data?.unreadCount)
}
