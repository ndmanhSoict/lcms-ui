import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Paper, Stack, Typography } from '@mui/material'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import { useAuthStore } from '@/stores/authStore'
import { getStudentGradeRecords } from './gradebook.api'
import { GradebookViewer } from './GradebookViewer'
import { gradebookStyles as s } from './gradebook.styles'

export function StudentGradesPage() {
  const user = useAuthStore((state) => state.user)
  const [selectedRecordId, setSelectedRecordId] = useState('')
  const recordsQuery = useQuery({
    queryKey: ['gradebook', 'student', user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => getStudentGradeRecords(user?.id ?? ''),
  })

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <AutoStoriesOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.76)' }}>
                Kết quả học tập
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Học bạ của tôi
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Xem chuyên cần, điểm bài tập, điểm kiểm tra và nhận xét từ giáo viên trong từng lớp học.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <GradebookViewer
        emptyText="Chưa có học bạ nào được công bố."
        isLoading={recordsQuery.isLoading}
        records={recordsQuery.data ?? []}
        selectedRecordId={selectedRecordId}
        title={user?.fullName ? `Học bạ của ${user.fullName}` : 'Học bạ học sinh'}
        onSelectRecord={setSelectedRecordId}
      />
    </Stack>
  )
}
