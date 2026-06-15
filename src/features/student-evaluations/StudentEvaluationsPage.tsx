import { useQuery } from '@tanstack/react-query'
import { Box, Paper, Stack, Typography } from '@mui/material'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import { useAuthStore } from '@/stores/authStore'
import { getStudentEvaluations } from './student-evaluations.api'
import { EvaluationReadList } from './EvaluationReadList'

export function StudentEvaluationsPage() {
  const studentId = useAuthStore((state) => state.user?.id)
  const evaluationsQuery = useQuery({
    queryKey: ['evaluations', 'student', studentId],
    enabled: Boolean(studentId),
    queryFn: () => getStudentEvaluations({ studentId: studentId ?? '' }),
  })

  return (
    <Stack spacing={3}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2, bgcolor: 'primary.main', color: 'common.white' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ width: 56, height: 56, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
            <AssignmentTurnedInOutlined fontSize="large" />
          </Box>
          <Box>
            <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.78)' }}>
              Học tập
            </Typography>
            <Typography variant="h4" fontWeight={950}>Phiếu đánh giá của tôi</Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)' }}>
              Xem nhận xét từ giáo viên và trung tâm.
            </Typography>
          </Box>
        </Stack>
      </Paper>

      <EvaluationReadList
        emptyText="Bạn chưa có phiếu đánh giá nào được công bố."
        evaluations={evaluationsQuery.data ?? []}
        isLoading={evaluationsQuery.isLoading}
      />
    </Stack>
  )
}
