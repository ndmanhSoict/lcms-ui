import { Box, Chip, Divider, LinearProgress, Paper, Stack, Typography } from '@mui/material'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import type { StudentEvaluation } from './types'

function formatDate(value: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN')
}

function typeText(value: string) {
  if (value === 'session') return 'Theo buổi'
  if (value === 'course') return 'Theo khóa học'
  return 'Theo tháng'
}

export function EvaluationReadList({
  emptyText,
  evaluations,
  isLoading,
}: {
  emptyText: string
  evaluations: StudentEvaluation[]
  isLoading: boolean
}) {
  if (isLoading) return <LinearProgress />

  if (!evaluations.length) {
    return (
      <Box sx={{ p: 4, border: '1px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center' }}>
        <AssignmentTurnedInOutlined color="primary" />
        <Typography mt={1} fontWeight={950}>{emptyText}</Typography>
      </Box>
    )
  }

  return (
    <Stack spacing={2}>
      {evaluations.map((item) => (
        <Paper key={item.id} elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={1.5}>
            <Box minWidth={0}>
              <Typography variant="h6" fontWeight={950}>{item.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.classInfo?.name || 'Lớp học'} · {item.periodLabel || typeText(item.periodType)} · {formatDate(item.publishedAt || item.createdAt)}
              </Typography>
            </Box>
            <Chip color="success" label="Đã công bố" sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }} />
          </Stack>
          <Divider sx={{ my: 1.5 }} />
          <Typography sx={{ whiteSpace: 'pre-line' }}>{item.content}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5, mt: 2 }}>
            {item.strengths && <Chip label={`Điểm mạnh: ${item.strengths}`} />}
            {item.improvements && <Chip label={`Cần cải thiện: ${item.improvements}`} />}
            {item.recommendations && <Chip label={`Đề xuất: ${item.recommendations}`} />}
          </Box>
          {item.criteria.length > 0 && (
            <Stack spacing={1} mt={2}>
              <Typography fontWeight={900}>Tiêu chí</Typography>
              {item.criteria.map((criteria) => (
                <Box key={criteria.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 120px minmax(0, 1fr)' }, gap: 1 }}>
                  <Typography variant="body2" fontWeight={800}>{criteria.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {criteria.score || '-'}{criteria.maxScore ? `/${criteria.maxScore}` : ''}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{criteria.comment}</Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Paper>
      ))}
    </Stack>
  )
}
