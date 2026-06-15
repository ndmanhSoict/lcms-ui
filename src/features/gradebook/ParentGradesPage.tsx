import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Paper, Stack, TextField, Typography } from '@mui/material'
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { getStudentGradeRecords } from './gradebook.api'
import { GradebookViewer } from './GradebookViewer'
import { gradebookStyles as s } from './gradebook.styles'

export function ParentGradesPage() {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [selectedRecordId, setSelectedRecordId] = useState('')
  const overviewQuery = useQuery({
    queryKey: ['parents', 'overview', 'gradebook'],
    queryFn: getParentOverview,
  })
  const children = overviewQuery.data?.children ?? []
  const activeStudentId = selectedStudentId || children[0]?.id || ''
  const activeChild = children.find((child) => child.id === activeStudentId)

  const recordsQuery = useQuery({
    queryKey: ['gradebook', 'parent-child', activeStudentId],
    enabled: Boolean(activeStudentId),
    queryFn: () => getStudentGradeRecords(activeStudentId),
  })

  const title = useMemo(
    () => activeChild?.fullName ? `Học bạ của ${activeChild.fullName}` : 'Học bạ của con',
    [activeChild?.fullName],
  )

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <FamilyRestroomOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.76)' }}>
                Theo dõi học tập
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Học bạ của con
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Phụ huynh theo dõi chuyên cần, bài tập, kiểm tra và nhận xét của giáo viên theo từng lớp học.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <Paper elevation={0} sx={s.panel}>
        <TextField
          select
          SelectProps={{ native: true }}
          label="Chọn học sinh"
          value={activeStudentId}
          onChange={(event) => {
            setSelectedStudentId(event.target.value)
            setSelectedRecordId('')
          }}
          sx={{ minWidth: { xs: '100%', sm: 280 } }}
        >
          {children.map((child) => (
            <option key={child.id} value={child.id}>{child.fullName}</option>
          ))}
        </TextField>
      </Paper>

      <GradebookViewer
        emptyText="Chưa có học bạ nào được giáo viên công bố cho học sinh này."
        isLoading={overviewQuery.isLoading || recordsQuery.isLoading}
        records={recordsQuery.data ?? []}
        selectedRecordId={selectedRecordId}
        title={title}
        onSelectRecord={setSelectedRecordId}
      />
    </Stack>
  )
}
