import { useState } from 'react'
import {
  Box,
  Collapse,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import { useRouterState, useNavigate } from '@tanstack/react-router'
import type { NavItem } from './sidebar.config'
import { sidebarStyles as s } from './sidebar.styles'

interface Props {
  item: NavItem
  open: boolean  // sidebar expanded
}

export default function SidebarNavItem({ item, open }: Props) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (st) => st.location.pathname })
  const hasChildren = Boolean(item.children?.length)
  const children = item.children ?? []
  const [expanded, setExpanded] = useState(false)

  const isActive = hasChildren
    ? children.some((c) => pathname === c.path)
    : pathname === item.path

  const handleClick = () => {
    if (hasChildren) {
      if (open) setExpanded((v) => !v)
    } else {
      navigate({ to: item.path })
    }
  }

  const button = (
    <ListItemButton
      onClick={handleClick}
      sx={s.navItem(isActive, open)}
      disableGutters
    >
      <ListItemIcon sx={s.navItemIcon(isActive)}>
        <item.icon />
      </ListItemIcon>

      <ListItemText primary={item.label} sx={s.navItemText(open)} />

      {hasChildren && (
        <ExpandMoreRounded sx={s.expandIcon(expanded, open)} />
      )}
    </ListItemButton>
  )

  return (
    <>
      {/* Tooltip chỉ hiện khi sidebar thu gọn */}
      {open ? button : (
        <Tooltip title={item.label} placement="right" arrow>
          {button}
        </Tooltip>
      )}

      {/* Sub items */}
      {hasChildren && (
        <Collapse in={expanded && open} timeout={200} unmountOnExit>
          {children.map((child) => {
            const childActive = pathname === child.path
            return (
              <ListItemButton
                key={child.id}
                onClick={() => navigate({ to: child.path })}
                sx={s.subItem(childActive, open)}
                disableGutters
              >
                <Box sx={s.subItemDot(childActive)} />
                <ListItemText primary={child.label} sx={s.navItemText(open)} />
              </ListItemButton>
            )
          })}
        </Collapse>
      )}
    </>
  )
}
