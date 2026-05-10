import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Button,
  ButtonGroup,
  Chip,
  Divider,
  Paper,
  Typography,
} from '@mui/material'
import MainLayout from '@/components/layout'
import { useAuthStore } from '@/stores/authStore'
import { ROLE, ROLE_LABEL, ROLE_COLOR } from '@/constants/role'
import type { UserRole } from '@/types/auth'
import type { AuthUser } from '@/types'
import { WelcomeBanner } from '@/app/components/welcome-banner'

// ─────────────────────────────────────────────────────────────────
// Mock users — 1 user cho mỗi role
// ─────────────────────────────────────────────────────────────────

const MOCK_USERS: Record<UserRole, AuthUser> = {
  SYSTEM_OWNER: {
    id: 'mock-so-001',
    fullName: 'Nguyễn Văn Tổng',
    email: 'so@lcms.vn',
    role: ROLE.SYSTEM_OWNER,
    branchId: null,
  },
  BRANCH_OWNER: {
    id: 'mock-bo-001',
    fullName: 'Trần Thị Lan',
    email: 'bo@lcms.vn',
    role: ROLE.BRANCH_OWNER,
    branchId: 'branch-hn-01',
  },
  STAFF: {
    id: 'mock-staff-001',
    fullName: 'Lê Minh Đức',
    email: 'staff@lcms.vn',
    role: ROLE.STAFF,
    branchId: 'branch-hn-01',
  },
  TEACHER: {
    id: 'mock-teacher-001',
    fullName: 'Phạm Thu Hương',
    email: 'teacher@lcms.vn',
    role: ROLE.TEACHER,
    branchId: 'branch-hn-01',
  },
  STUDENT: {
    id: 'mock-student-001',
    fullName: 'Vũ Hoàng Nam',
    email: 'student@lcms.vn',
    role: ROLE.STUDENT,
    branchId: 'branch-hn-01',
  },
  PARENT: {
    id: 'mock-parent-001',
    fullName: 'Đỗ Thị Mai',
    email: 'parent@lcms.vn',
    role: ROLE.PARENT,
    branchId: 'branch-hn-01',
  },
}

// ─────────────────────────────────────────────────────────────────
// Thả component muốn test vào đây
// ─────────────────────────────────────────────────────────────────

function Playground() {
  return (
    <Paper
      sx={{
        p: 4,
        borderRadius: 3,
        border: '2px dashed',
        borderColor: 'divider',
        minHeight: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <WelcomeBanner user={MOCK_USERS.STAFF} />
    </Paper>
  )
}

// ─────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/test')({
  component: TestPage,
})

function RoleSwitcher() {
  const { user, setAuth } = useAuthStore()

  const switchRole = (role: UserRole) => {
    const mock = MOCK_USERS[role]
    setAuth(mock, 'mock-access-token', 'mock-refresh-token')
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        px: 2,
        py: 1.5,
        boxShadow: 8,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
        Role đang test:
      </Typography>

      <ButtonGroup size="small" variant="outlined">
        {(Object.keys(MOCK_USERS) as UserRole[]).map((role) => {
          const active = user?.role === role
          const color = ROLE_COLOR[role]
          return (
            <Button
              key={role}
              onClick={() => switchRole(role)}
              sx={{
                fontWeight: active ? 700 : 400,
                fontSize: '0.75rem',
                borderColor: active ? color : 'divider',
                bgcolor: active ? color + '18' : 'transparent',
                color: active ? color : 'text.secondary',
                '&:hover': { borderColor: color, bgcolor: color + '10' },
              }}
            >
              {ROLE_LABEL[role]}
            </Button>
          )
        })}
      </ButtonGroup>

      {user && (
        <>
          <Divider orientation="vertical" flexItem />
          <Chip
            label={user.fullName}
            size="small"
            sx={{
              fontSize: '0.75rem',
              bgcolor: ROLE_COLOR[user.role] + '18',
              color: ROLE_COLOR[user.role],
              fontWeight: 600,
            }}
          />
        </>
      )}
    </Box>
  )
}

function TestPage() {
  const { user, setAuth } = useAuthStore()

  // Tự động set mock user lần đầu nếu chưa có
  if (!user) {
    setAuth(MOCK_USERS.BRANCH_OWNER, 'mock-access-token', 'mock-refresh-token')
  }

  return (
    <MainLayout>
      <Typography variant="h5" fontWeight={700} mb={0.5}>
        Test Playground
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Dùng thanh bên dưới để đổi role và xem component thay đổi theo từng quyền.
      </Typography>

      <Playground />

      <RoleSwitcher />
    </MainLayout>
  )
}
