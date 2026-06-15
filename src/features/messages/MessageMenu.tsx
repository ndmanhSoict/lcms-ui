import { Badge, IconButton, Tooltip } from '@mui/material'
import ChatOutlined from '@mui/icons-material/ChatOutlined'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/authStore'
import { getUnreadMessageCount } from './messages.api'

export function MessageMenu() {
  const navigate = useNavigate()
  const userId = useAuthStore((state) => state.user?.id)

  const unreadQuery = useQuery({
    queryKey: ['messages', userId, 'unread-count'],
    queryFn: getUnreadMessageCount,
    enabled: Boolean(userId),
    refetchInterval: 60_000,
  })

  return (
    <Tooltip title="Tin nhắn">
      <IconButton
        size="small"
        onClick={() => navigate({ to: '/messages' })}
        sx={{ color: 'text.secondary' }}
      >
        <Badge badgeContent={unreadQuery.data ?? 0} color="error" max={99}>
          <ChatOutlined />
        </Badge>
      </IconButton>
    </Tooltip>
  )
}
