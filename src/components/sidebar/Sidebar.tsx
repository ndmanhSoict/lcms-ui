import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { SIDEBAR_CONFIG } from './sidebar.config'
import SidebarNavItem from './SidebarNavItem'
import { sidebarStyles as s } from './sidebar.styles'
import { layout } from '@/theme/spacing'

export default function Sidebar() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))

  const user = useAuthStore((st) => st.user)
  const { isSidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore()

  if (!user) return null

  const sections = SIDEBAR_CONFIG[user.role]
  const open = isSidebarOpen

  const content = (
    <Box sx={s.drawerInner}>
      {/* ── Scrollable nav ── */}
      <Box sx={s.navScroll} component="nav">
        {sections.map((section, si) => (
          <Box key={si}>
            {section.heading && (
              <Typography sx={s.sectionHeading(open)}>
                {section.heading}
              </Typography>
            )}
            <List disablePadding>
              {section.items.map((item) => (
                <SidebarNavItem key={item.id} item={item} open={open} />
              ))}
            </List>
          </Box>
        ))}
      </Box>

      {/* ── Collapse toggle — desktop only ── */}
      {!isMobile && (
        <>
          <Divider sx={s.bottomDivider} />
          <List disablePadding>
            <Tooltip
              title={open ? '' : 'Mở rộng'}
              placement="right"
              arrow
              disableHoverListener={open}
            >
              <ListItemButton
                onClick={toggleSidebar}
                sx={s.collapseBtn(open)}
                disableGutters
              >
                <ListItemIcon sx={s.collapseBtnIcon(open)}>
                  <ChevronLeftRounded />
                </ListItemIcon>
                <ListItemText primary="Thu gọn" sx={s.collapseBtnText(open)} />
              </ListItemButton>
            </Tooltip>
          </List>
        </>
      )}
    </Box>
  )

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={() => setSidebarOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { ...s.drawerPaper(true), width: layout.sidebarWidth } }}
      >
        {content}
      </Drawer>
    )
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? layout.sidebarWidth : layout.sidebarCollapsed,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        '& .MuiDrawer-paper': s.drawerPaper(open),
      }}
    >
      {content}
    </Drawer>
  )
}
