import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Paper, Stack, TextField, Typography } from '@mui/material'
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { getStudentEvaluations } from './student-evaluations.api'
import { EvaluationReadList } from './EvaluationReadList'

export function ParentEvaluationsPage() {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const overviewQuery = useQuery({
    queryKey: ['parents', 'overview', 'evaluations'],
    queryFn: getParentOverview,
  })
  const children = overviewQuery.data?.children ?? []
  const activeStudentId = selectedStudentId || children[0]?.id || ''

  const evaluationsQuery = useQuery({
    queryKey: ['evaluations', 'parent', activeStudentId],
    enabled: Boolean(activeStudentId),
    queryFn: () => getStudentEvaluations({ studentId: activeStudentId }),
  })

  return (
    <Stack spacing={3}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2, bgcolor: 'primary.main', color: 'common.white' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ width: 56, height: 56, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
            <FamilyRestroomOutlined fontSize="large" />
          </Box>
          <Box>
            <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.78)' }}>
              Theo dõi học tập
            </Typography>
            <Typography variant="h4" fontWeight={950}>Phiếu đánh giá của con</Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)' }}>
              Xem các nhận xét theo buổi, theo tháng và theo khóa học đã được công bố.
            </Typography>
          </Box>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <TextField
          select
          SelectProps={{ native: true }}
          label="Chọn học sinh"
          value={activeStudentId}
          onChange={(event) => setSelectedStudentId(event.target.value)}
          sx={{ minWidth: { xs: '100%', sm: 300 } }}
        >
          {children.map((child) => (
            <option key={child.id} value={child.id}>{child.fullName}</option>
          ))}
        </TextField>
      </Paper>

      <EvaluationReadList
        emptyText="Chưa có phiếu đánh giá nào được công bố cho học sinh này."
        evaluations={evaluationsQuery.data ?? []}
        isLoading={overviewQuery.isLoading || evaluationsQuery.isLoading}
      />
    </Stack>
  )
}
