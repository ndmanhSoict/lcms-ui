import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import InsightsOutlined from '@mui/icons-material/InsightsOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { gradebookStyles as s } from './gradebook.styles'
import type { GradebookRecord } from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

function formatScore(value: number | null) {
  return value === null ? 'Chưa có' : numberFormatter.format(value)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
}

function scorePercent(score: string, maxScore: string) {
  const scoreNumber = Number(score || 0)
  const maxNumber = Number(maxScore || 0)
  if (!maxNumber) return 0
  return Math.max(0, Math.min(100, (scoreNumber / maxNumber) * 100))
}

function RecordDetail({ record }: { record: GradebookRecord }) {
  return (
    <Box sx={s.viewerGrid}>
      <Paper elevation={0} sx={s.panel}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" gap={1} flexWrap="wrap">
            <Box>
              <Typography variant="h5" fontWeight={950}>{record.className}</Typography>
              <Typography variant="body2" color="text.secondary">
                {record.subjectName} · {record.academicPeriod} · GV {record.teacherName}
              </Typography>
            </Box>
            <Chip color={record.status === 'published' ? 'success' : 'default'} label={record.status === 'published' ? 'Đã công bố' : 'Bản nháp'} />
          </Stack>

          <Box sx={s.metricGrid}>
            {[
              ['Điểm tổng', formatScore(record.finalScore), GradeOutlined, '#F59E0B'],
              ['Bài tập', formatScore(record.assignmentAvg), AssignmentTurnedInOutlined, '#4F8EF7'],
              ['Chuyên cần', formatPercent(record.attendanceSummary.attendanceRate), FactCheckOutlined, '#10B981'],
              ['Kiểm tra', `${record.testScores.length || record.examScores.length} bài`, InsightsOutlined, '#7C3AED'],
            ].map(([label, value, Icon, color]) => (
              <Paper key={String(label)} elevation={0} sx={s.metricCard(String(color))}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box sx={s.iconBox(String(color))}><Icon /></Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={800}>{label}</Typography>
                    <Typography variant="h6" fontWeight={950}>{String(value)}</Typography>
                  </Box>
                </Stack>
              </Paper>
            ))}
          </Box>

          <Divider />

          <Stack spacing={1}>
            <Stack direction="row" spacing={1} alignItems="center">
              <FactCheckOutlined color="primary" />
              <Typography fontWeight={950}>Chuyên cần</Typography>
            </Stack>
            <Box sx={s.progressShell}>
              <Box sx={s.progressFill(record.attendanceSummary.attendanceRate, '#10B981')} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              {record.attendanceSummary.presentCount}/{record.attendanceSummary.totalSessions} buổi có mặt, {record.attendanceSummary.absentCount} buổi vắng.
              {record.attendanceSummary.note ? ` ${record.attendanceSummary.note}` : ''}
            </Typography>
          </Stack>

          <Divider />

          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AssignmentTurnedInOutlined color="primary" />
              <Typography fontWeight={950}>Điểm bài tập về nhà</Typography>
            </Stack>
            {record.homeworkScores.length ? record.homeworkScores.map((item) => (
              <Paper key={item.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" gap={1}>
                    <Typography fontWeight={900}>{item.title}</Typography>
                    <Chip size="small" color="primary" label={`${item.score || '-'} / ${item.maxScore || '-'}`} />
                  </Stack>
                  <Box sx={s.progressShell}>
                    <Box sx={s.progressFill(scorePercent(item.score, item.maxScore), '#4F8EF7')} />
                  </Box>
                  {item.feedback && <Typography variant="body2" color="text.secondary">{item.feedback}</Typography>}
                </Stack>
              </Paper>
            )) : (
              <Alert severity="info">Chưa có điểm bài tập được công bố.</Alert>
            )}
          </Stack>

          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <GradeOutlined color="primary" />
              <Typography fontWeight={950}>Điểm kiểm tra</Typography>
            </Stack>
            {(record.testScores.length ? record.testScores : record.examScores).length ? (record.testScores.length ? record.testScores : record.examScores).map((item) => (
              <Paper key={item.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack direction="row" justifyContent="space-between" gap={1} alignItems="center">
                  <Box>
                    <Typography fontWeight={900}>{item.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDate(item.testDate)}</Typography>
                  </Box>
                  <Chip size="small" color="warning" label={`${item.score} / ${item.totalScore}`} />
                </Stack>
              </Paper>
            )) : (
              <Alert severity="info">Chưa có điểm kiểm tra được công bố.</Alert>
            )}
          </Stack>
        </Stack>
      </Paper>

      <Stack spacing={2}>
        <Paper elevation={0} sx={s.panel}>
          <Stack direction="row" spacing={1} alignItems="center" mb={1}>
            <PsychologyOutlined color="primary" />
            <Typography fontWeight={950}>Nhận xét tổng hợp</Typography>
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="body2">{record.regularComment || 'Chưa có nhận xét thường xuyên.'}</Typography>
            <Typography variant="body2">{record.teacherComment || 'Chưa có nhận xét kỳ học.'}</Typography>
            <Typography variant="body2">{record.courseComment || 'Chưa có nhận xét khóa học.'}</Typography>
          </Stack>
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
            <NotesOutlined color="primary" />
            <Typography fontWeight={950}>Nhận xét theo buổi</Typography>
          </Stack>
          <Stack spacing={1}>
            {record.sessionComments.length ? record.sessionComments.map((item) => (
              <Paper key={item.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography fontWeight={900}>{formatDate(item.sessionDate)} {item.topic && `· ${item.topic}`}</Typography>
                <Typography variant="body2" color="text.secondary">{item.comment}</Typography>
                {item.attitudeScore && <Chip sx={{ mt: 1 }} size="small" label={`Thái độ ${item.attitudeScore}/5`} />}
              </Paper>
            )) : (
              <Typography variant="body2" color="text.secondary">Chưa có nhận xét theo buổi.</Typography>
            )}
          </Stack>
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
            <MenuBookOutlined color="primary" />
            <Typography fontWeight={950}>Nhận xét tháng</Typography>
          </Stack>
          <Stack spacing={1}>
            {record.monthlyComments.length ? record.monthlyComments.map((item) => (
              <Paper key={item.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography fontWeight={900}>{item.month}</Typography>
                <Typography variant="body2" color="text.secondary">{item.comment}</Typography>
                {item.strengths && <Typography variant="caption" color="success.main">Điểm mạnh: {item.strengths}</Typography>}
                {item.improvements && <Typography variant="caption" color="warning.main" display="block">Cần cải thiện: {item.improvements}</Typography>}
              </Paper>
            )) : (
              <Typography variant="body2" color="text.secondary">Chưa có nhận xét tháng.</Typography>
            )}
          </Stack>
        </Paper>
      </Stack>
    </Box>
  )
}

export function GradebookViewer({
  emptyText,
  isLoading,
  records,
  selectedRecordId,
  title,
  onSelectRecord,
}: {
  emptyText: string
  isLoading: boolean
  records: GradebookRecord[]
  selectedRecordId: string
  title: string
  onSelectRecord: (recordId: string) => void
}) {
  const selectedRecord = records.find((item) => item.id === selectedRecordId) ?? records[0]

  if (isLoading) {
    return <Stack alignItems="center" py={8}><CircularProgress /></Stack>
  }

  if (!records.length) {
    return (
      <Box sx={s.emptyState}>
        <SchoolOutlined color="primary" />
        <Typography mt={1} fontWeight={950}>{emptyText}</Typography>
      </Box>
    )
  }

  return (
    <Stack spacing={2}>
      <Paper elevation={0} sx={s.panel}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={1.5}>
          <Box>
            <Typography variant="h6" fontWeight={950}>{title}</Typography>
            <Typography variant="body2" color="text.secondary">Chọn một học bạ đã công bố để xem chi tiết.</Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {records.map((record) => (
              <Chip
                key={record.id}
                clickable
                color={record.id === selectedRecord?.id ? 'primary' : 'default'}
                label={`${record.className} · ${record.academicPeriod}`}
                onClick={() => onSelectRecord(record.id)}
              />
            ))}
          </Stack>
        </Stack>
      </Paper>
      <RecordDetail record={selectedRecord} />
    </Stack>
  )
}
