import { Avatar } from '@mui/material'

interface Props {
  name: string
  color: string
  size?: number
}

export default function UserAvatar({ name, color, size = 34 }: Props) {
  const initials = name
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.35,
        fontWeight: 700,
        background: color,
        flexShrink: 0,
      }}
    >
      {initials}
    </Avatar>
  )
}
