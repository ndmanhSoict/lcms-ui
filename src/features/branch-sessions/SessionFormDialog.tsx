import { FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  InputAdornment,
  MenuItem,
  TextField,
  Tooltip,
} from '@mui/material'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import { AppDialogActions, AppDialogHeader, dialogContentSx } from '@/components/dialog'
import { branchSessionsStyles as s } from './branch-sessions.styles'
import type { ClassroomItem } from '@/features/branch-classrooms'
import type { ClassOption, SessionFormValues } from './types'

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  values: SessionFormValues
  classes: ClassOption[]
  rooms?: ClassroomItem[]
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
  rooms = [],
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
      <AppDialogHeader
        icon={<EventAvailableOutlined />}
        title={mode === 'edit' ? 'Cập nhật buổi học' : 'Thêm buổi học mới'}
        helper="Chọn lớp, ngày học, khung giờ và phòng để buổi học có thông tin lịch rõ ràng."
        chipLabel={mode === 'edit' ? 'Chỉnh sửa' : 'Buổi mới'}
        tooltip="Phòng học là thông tin bắt buộc khi tạo hoặc cập nhật buổi học."
        onClose={onClose}
      />
      <DialogContent dividers sx={dialogContentSx}>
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
            helperText={classDisabled ? 'Lớp học đã được cố định từ màn hình chi tiết.' : 'Chọn lớp hoặc khóa học cần lên lịch.'}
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
            helperText="Ngày diễn ra buổi học."
          />
          <TextField
            select
            label="Phòng học"
            value={values.roomId}
            onChange={(event) => onChange('roomId', event.target.value)}
            required
            fullWidth
            helperText="Thông tin phòng sẽ đi kèm buổi học."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MeetingRoomOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          >
            {rooms.length === 0 ? (
              <MenuItem value="" disabled>
                Chưa có phòng học khả dụng
              </MenuItem>
            ) : (
              rooms.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.code} · {item.capacity} chỗ
                </MenuItem>
              ))
            )}
          </TextField>
          <TextField
            label="Giờ bắt đầu"
            type="time"
            value={values.startTime}
            onChange={(event) => onChange('startTime', event.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
            helperText="Giờ bắt đầu theo lịch học thực tế."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <ScheduleOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Giờ kết thúc"
            type="time"
            value={values.endTime}
            onChange={(event) => onChange('endTime', event.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
            helperText="Giờ kết thúc dự kiến của buổi học."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <ScheduleOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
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
            helperText="Ghi nhanh nội dung chính để giáo viên và nhân viên dễ theo dõi."
          />
        </Box>
      </DialogContent>
      <AppDialogActions>
        <Button onClick={onClose} disabled={isSaving}>Hủy</Button>
        <Tooltip title={mode === 'edit' ? 'Lưu lịch buổi học' : 'Tạo buổi học mới'}>
          <span>
            <Button type="submit" form="session-form" variant="contained" disabled={isSaving}>
              {isSaving ? 'Đang lưu...' : mode === 'edit' ? 'Lưu thay đổi' : 'Tạo buổi học'}
            </Button>
          </span>
        </Tooltip>
      </AppDialogActions>
    </Dialog>
  )
}
