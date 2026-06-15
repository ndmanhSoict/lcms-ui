import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { StudentSchedulePage } from '@/features/student-schedule'

export function ParentSchedulePage() {
  const [studentId, setStudentId] = useState('')
  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const selectedChild = children.find((child) => child.id === studentId) ?? children[0]

  if (overviewQuery.isError) {
    return <Alert severity="error">Chưa tải được danh sách học sinh để xem lịch học.</Alert>
  }

  if (!overviewQuery.isLoading && children.length === 0) {
    return <Alert severity="info">Tài khoản phụ huynh chưa được liên kết với học sinh nào.</Alert>
  }

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <ChildCareOutlined color="primary" />
          <div>
            <Typography fontWeight={950}>Lịch học của con</Typography>
            <Typography variant="body2" color="text.secondary">
              Chọn học sinh để xem lịch ngày và lịch tháng.
            </Typography>
          </div>
        </Stack>

        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 260 } }}>
          <InputLabel>Học sinh</InputLabel>
          <Select
            value={selectedChild?.id ?? ''}
            label="Học sinh"
            onChange={(event) => setStudentId(event.target.value)}
          >
            {children.map((child) => (
              <MenuItem key={child.id} value={child.id}>
                {child.fullName} {child.userCode ? `(${child.userCode})` : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {selectedChild && (
        <StudentSchedulePage
          key={selectedChild.id}
          studentId={selectedChild.id}
          studentName={selectedChild.fullName}
          hideWelcome
        />
      )}
    </Stack>
  )
}
