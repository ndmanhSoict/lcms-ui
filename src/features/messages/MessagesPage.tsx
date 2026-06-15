import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import ChatOutlined from '@mui/icons-material/ChatOutlined'
import ContactsRounded from '@mui/icons-material/ContactsRounded'
import ForumRounded from '@mui/icons-material/ForumRounded'
import MarkChatUnreadRounded from '@mui/icons-material/MarkChatUnreadRounded'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import SendOutlined from '@mui/icons-material/SendOutlined'
import TipsAndUpdatesRounded from '@mui/icons-material/TipsAndUpdatesRounded'
import { getSocket } from '@/lib/socket'
import { DocumentAttachment } from '@/components/documents'
import { useAuthStore } from '@/stores/authStore'
import { getMessageThreads, getMessageUsers, getThreadMessages, sendMessage } from './messages.api'
import { messagesStyles as s } from './messages.styles'
import type { ChatMessage, MessageThread, MessageUser } from './types'

const ROLE_LABEL: Record<string, string> = {
  system_owner: 'Chủ hệ thống',
  branch_owner: 'Chủ cơ sở',
  staff: 'Nhân viên',
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
  SYSTEM_OWNER: 'Chủ hệ thống',
  BRANCH_OWNER: 'Chủ cơ sở',
  STAFF: 'Nhân viên',
  TEACHER: 'Giáo viên',
  STUDENT: 'Học sinh',
  PARENT: 'Phụ huynh',
}

const numberFormatter = new Intl.NumberFormat('vi-VN')

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatTime(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

function threadIdFor(userId: string, otherId: string) {
  return [userId, otherId].sort().join('_')
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(-2)
    .join('')
    .toUpperCase()
}

function ConversationRow({
  thread,
  active,
  onClick,
}: {
  thread: MessageThread
  active: boolean
  onClick: () => void
}) {
  const user = thread.otherUser

  return (
    <ListItemButton
      selected={active}
      onClick={onClick}
      sx={s.conversationRow(active, thread.unreadCount > 0)}
    >
      <Box sx={s.avatarWrap}>
        <Avatar src={user?.avatarUrl || undefined} sx={{ width: 44, height: 44 }}>
          {initials(user?.fullName ?? 'ND')}
        </Avatar>
        <Box sx={s.presenceDot} />
      </Box>
      <Box minWidth={0} flex={1}>
        <Stack direction="row" justifyContent="space-between" gap={1}>
          <Typography variant="body2" fontWeight={950} noWrap>
            {user?.fullName ?? 'Người dùng'}
          </Typography>
          <Typography variant="caption" color="text.secondary" whiteSpace="nowrap">
            {formatTime(thread.lastMessage.sentAt)}
          </Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary" display="block" noWrap>
          {ROLE_LABEL[user?.role ?? ''] ?? user?.role ?? ''}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
          <Typography variant="body2" color="text.secondary" noWrap flex={1}>
            {thread.lastMessage.content || 'Tệp đính kèm'}
          </Typography>
          {thread.unreadCount > 0 && (
            <Chip
              size="small"
              color="primary"
              label={thread.unreadCount}
              sx={{ height: 20, minWidth: 28, fontWeight: 900 }}
            />
          )}
        </Stack>
      </Box>
    </ListItemButton>
  )
}

export function MessagesPage() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const listRef = useRef<HTMLDivElement | null>(null)
  const [search, setSearch] = useState('')
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(null)
  const [draft, setDraft] = useState('')

  const threadsQuery = useQuery({
    queryKey: ['messages', 'threads'],
    queryFn: getMessageThreads,
    enabled: Boolean(user?.id),
  })

  const contactsQuery = useQuery({
    queryKey: ['messages', 'users', search],
    queryFn: () => getMessageUsers(search),
    enabled: Boolean(user?.id),
  })

  const activeThread = selectedThread ?? threadsQuery.data?.[0] ?? null
  const activeThreadId = activeThread?.threadId ?? ''
  const messagesQuery = useQuery({
    queryKey: ['messages', 'thread', activeThreadId],
    queryFn: () => getThreadMessages(activeThreadId),
    enabled: Boolean(activeThreadId),
  })

  const sendMutation = useMutation({
    mutationFn: () => {
      if (!activeThread?.otherUser) throw new Error('Chưa chọn người nhận')
      return sendMessage({
        receiverId: activeThread.otherUser.id,
        content: draft.trim(),
      })
    },
    onSuccess: async () => {
      setDraft('')
      await queryClient.invalidateQueries({ queryKey: ['messages'] })
    },
  })

  const threads = useMemo(() => threadsQuery.data ?? [], [threadsQuery.data])
  const messages = useMemo(() => messagesQuery.data ?? [], [messagesQuery.data])

  const activeUser = activeThread?.otherUser ?? null
  const contacts = useMemo(() => contactsQuery.data ?? [], [contactsQuery.data])
  const unreadTotal = useMemo(
    () => threads.reduce((sum, thread) => sum + thread.unreadCount, 0),
    [threads]
  )

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, activeThreadId])

  useEffect(() => {
    const socket = getSocket()
    const refreshMessages = () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] })
    }

    socket.on('message:new', refreshMessages)
    socket.on('message:read', refreshMessages)
    socket.on('message:unread_count', refreshMessages)

    return () => {
      socket.off('message:new', refreshMessages)
      socket.off('message:read', refreshMessages)
      socket.off('message:unread_count', refreshMessages)
    }
  }, [queryClient])

  const startThread = (contact: MessageUser | null) => {
    if (!contact || !user?.id) return
    const existing = threads.find((thread) => thread.otherUser?.id === contact.id)
    setSelectedThread(
      existing ?? {
        threadId: threadIdFor(user.id, contact.id),
        otherUser: contact,
        lastMessage: { content: '', messageType: 'text', sentAt: '', senderId: '' },
        unreadCount: 0,
      }
    )
  }

  const handleSend = () => {
    if (!draft.trim() || sendMutation.isPending) return
    sendMutation.mutate()
  }

  return (
    <Stack sx={[s.page, selectedThread ? s.pageConversation : undefined]}>
      <Paper
        elevation={0}
        sx={[
          s.pageHeader,
          { display: { xs: selectedThread ? 'none' : 'flex', md: 'flex' } },
        ]}
      >
        <Box sx={s.pageHeaderIcon}>
          <ForumRounded />
        </Box>
        <Box minWidth={0}>
          <Typography variant="h6" fontWeight={950} lineHeight={1.2}>
            Tin nhắn
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            Trao đổi và cập nhật hội thoại theo thời gian thực
          </Typography>
        </Box>
        <Box sx={s.pageStats}>
          <Chip
            size="small"
            label={`${formatNumber(threads.length)} cuộc trò chuyện`}
            variant="outlined"
            sx={{ fontWeight: 800 }}
          />
          <Chip
            size="small"
            label={`${formatNumber(unreadTotal)} tin chưa đọc`}
            color={unreadTotal ? 'primary' : 'default'}
            sx={{ fontWeight: 800 }}
          />
          <Button
            variant="contained"
            startIcon={<ContactsRounded />}
            sx={s.heroAction}
            onClick={() => document.getElementById('message-contact-search')?.focus()}
          >
            Tìm liên hệ
          </Button>
        </Box>
        <Tooltip title="Tìm người liên hệ" arrow>
          <IconButton
            color="primary"
            onClick={() => document.getElementById('message-contact-search')?.focus()}
            sx={{ ml: 'auto', display: { xs: 'inline-flex', sm: 'none' } }}
          >
            <ContactsRounded />
          </IconButton>
        </Tooltip>
      </Paper>

      <Paper elevation={0} sx={s.workspace}>
        <Box sx={[s.sidebar, { display: { xs: selectedThread ? 'none' : 'flex', md: 'flex' } }]}>
          <Box sx={s.sidebarHeader}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
              <Box>
                <Typography variant="subtitle1" fontWeight={950}>
                  Cuộc trò chuyện
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Chọn hội thoại hoặc tìm liên hệ mới
                </Typography>
              </Box>
              <Chip
                size="small"
                color={unreadTotal ? 'primary' : 'default'}
                icon={<MarkChatUnreadRounded />}
                label={unreadTotal}
                sx={{ fontWeight: 900 }}
              />
            </Stack>
            <Autocomplete
              options={contacts}
              loading={contactsQuery.isLoading}
              getOptionLabel={(option) =>
                `${option.fullName}${ROLE_LABEL[option.role] ? ` - ${ROLE_LABEL[option.role]}` : ''}`
              }
              filterOptions={(options) => options}
              onInputChange={(_, value) => setSearch(value)}
              onChange={(_, value) => startThread(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  id="message-contact-search"
                  size="small"
                  placeholder="Tìm người để nhắn..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchOutlined fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </Box>

          <Box sx={s.threadList}>
            {threadsQuery.isLoading ? (
              <Stack alignItems="center" py={5}>
                <CircularProgress />
              </Stack>
            ) : threads.length ? (
              <List disablePadding>
                {threads.map((thread) => (
                  <ConversationRow
                    key={thread.threadId}
                    thread={thread}
                    active={thread.threadId === activeThread?.threadId}
                    onClick={() => setSelectedThread(thread)}
                  />
                ))}
              </List>
            ) : (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Box sx={s.emptyIcon}>
                  <ChatOutlined />
                </Box>
                <Typography variant="subtitle2" fontWeight={900} mt={1.25}>
                  Chưa có cuộc trò chuyện
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  Tìm một người liên hệ phía trên để bắt đầu.
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        <Box sx={[s.chatPane, { display: { xs: selectedThread ? 'flex' : 'none', md: 'flex' } }]}>
          {activeUser ? (
            <>
              <Box sx={s.chatHeader}>
                <Tooltip title="Quay lại danh sách trò chuyện" arrow>
                  <IconButton
                    size="small"
                    onClick={() => setSelectedThread(null)}
                    sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                  >
                    <ArrowBackRounded />
                  </IconButton>
                </Tooltip>
                <Box sx={s.avatarWrap}>
                  <Avatar src={activeUser.avatarUrl || undefined}>
                    {initials(activeUser.fullName)}
                  </Avatar>
                  <Box sx={s.presenceDot} />
                </Box>
                <Box minWidth={0}>
                  <Typography variant="subtitle1" fontWeight={950} noWrap>
                    {activeUser.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {ROLE_LABEL[activeUser.role] ?? activeUser.role}
                    {activeUser.userCode ? ` · ${activeUser.userCode}` : ''}
                  </Typography>
                </Box>
                <Tooltip title="Tin nhắn được đồng bộ tự động theo thời gian thực" arrow>
                  <Chip
                    size="small"
                    icon={<TipsAndUpdatesRounded />}
                    label="Đang kết nối"
                    color="success"
                    variant="outlined"
                    sx={{ ml: 'auto', display: { xs: 'none', sm: 'inline-flex' } }}
                  />
                </Tooltip>
              </Box>

              {sendMutation.isError && (
                <Alert severity="error" sx={{ m: 2 }}>
                  Chưa gửi được tin nhắn. Vui lòng thử lại.
                </Alert>
              )}

              <Box ref={listRef} sx={s.messageList}>
                {messagesQuery.isLoading ? (
                  <Stack alignItems="center" py={6}>
                    <CircularProgress />
                  </Stack>
                ) : (
                  <Stack spacing={1.25}>
                    {messages.map((message: ChatMessage) => {
                      const mine = message.senderId === user?.id

                      return (
                        <Stack
                          key={message.id}
                          direction="row"
                          justifyContent={mine ? 'flex-end' : 'flex-start'}
                        >
                          <Box sx={s.messageBubble(mine)}>
                            {message.content && (
                              <Typography variant="body2" whiteSpace="pre-wrap">
                                {message.content}
                              </Typography>
                            )}
                            {message.attachmentUrl && (
                              <Box mt={message.content ? 1 : 0}>
                                <DocumentAttachment
                                  document={{ url: message.attachmentUrl }}
                                  label={message.messageType === 'image' ? 'Xem ảnh đính kèm' : 'Xem tài liệu đính kèm'}
                                />
                              </Box>
                            )}
                            <Typography
                              variant="caption"
                              sx={{
                                opacity: 0.72,
                                display: 'block',
                                mt: 0.5,
                                textAlign: 'right',
                              }}
                            >
                              {formatTime(message.sentAt)}
                            </Typography>
                          </Box>
                        </Stack>
                      )
                    })}
                  </Stack>
                )}
              </Box>

              <Box sx={s.composer}>
                <TextField
                  fullWidth
                  multiline
                  maxRows={4}
                  placeholder="Nhập tin nhắn..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      handleSend()
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip
                          title={draft.trim() ? 'Gửi tin nhắn (Enter)' : 'Nhập nội dung để gửi'}
                          arrow
                        >
                          <span>
                            <IconButton
                              color="primary"
                              disabled={!draft.trim() || sendMutation.isPending}
                              onClick={handleSend}
                              sx={s.sendButton}
                            >
                              <SendOutlined />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  }}
                  helperText="Nhấn Enter để gửi · Shift + Enter để xuống dòng"
                  FormHelperTextProps={{
                    sx: { display: { xs: 'none', sm: 'block' } },
                  }}
                />
              </Box>
            </>
          ) : (
            <Stack
              alignItems="center"
              justifyContent="center"
              flex={1}
              spacing={1.5}
              sx={s.emptyChat}
            >
              <Box sx={s.emptyChatIcon}>
                <ChatOutlined />
              </Box>
              <Typography variant="subtitle1" fontWeight={950}>
                Chọn một cuộc trò chuyện
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tìm người dùng ở bên trái để bắt đầu nhắn tin.
              </Typography>
            </Stack>
          )}
        </Box>
      </Paper>
    </Stack>
  )
}
