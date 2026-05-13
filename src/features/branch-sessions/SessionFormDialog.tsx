import { FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import { branchSessionsStyles as s } from './branch-sessions.styles'
import type { ClassOption, SessionFormValues } from './types'

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  values: SessionFormValues
  classes: ClassOption[]
  classDisabled?: boolean
  error?: string | null
  isSaving?: boolean
  onClose: () => void
  onChange: <K extends keyof SessionFormValues>(field: K, value: SessionFormValues[K]) => void
  onSubmit: () => void
}

export function SessionFormDialog({
  open,
  mode,
  values,
  classes,
  classDisabled,
  error,
  isSaving,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" PaperProps={{ sx: s.dialogPaper }}>
      <DialogTitle>
        <Typography variant="h6" fontWeight={900}>
          {mode === 'edit' ? 'Cập nhật buổi học' : 'Thêm buổi học mới'}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" id="session-form" onSubmit={handleSubmit} sx={s.formGrid}>
          <TextField
            select
            label="Lớp học"
            value={values.classId}
            onChange={(event) => onChange('classId', event.target.value)}
            disabled={classDisabled}
            required
            fullWidth
          >
            {classes.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name} {item.code ? `· ${item.code}` : ''}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Ngày học"
            type="date"
            value={values.sessionDate}
            onChange={(event) => onChange('sessionDate', event.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
          <TextField
            label="Giờ bắt đầu"
            type="time"
            value={values.startTime}
            onChange={(event) => onChange('startTime', event.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
          <TextField
            label="Giờ kết thúc"
            type="time"
            value={values.endTime}
            onChange={(event) => onChange('endTime', event.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
          {mode === 'edit' && (
            <TextField
              select
              label="Trạng thái"
              value={values.status}
              onChange={(event) => onChange('status', event.target.value as SessionFormValues['status'])}
              fullWidth
            >
              <MenuItem value="scheduled">Đã lên lịch</MenuItem>
              <MenuItem value="ongoing">Đang diễn ra</MenuItem>
              <MenuItem value="completed">Hoàn thành</MenuItem>
              <MenuItem value="cancelled">Đã hủy</MenuItem>
            </TextField>
          )}
          <TextField
            label="Chủ đề"
            value={values.topic}
            onChange={(event) => onChange('topic', event.target.value)}
            sx={s.fullRow}
            multiline
            minRows={2}
            fullWidth
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isSaving}>Hủy</Button>
        <Button type="submit" form="session-form" variant="contained" disabled={isSaving}>
          {isSaving ? 'Đang lưu...' : mode === 'edit' ? 'Lưu thay đổi' : 'Tạo buổi học'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
