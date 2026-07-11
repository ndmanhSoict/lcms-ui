import { useEffect, useMemo } from 'react'
import { Box, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material'
import CloseRounded from '@mui/icons-material/CloseRounded'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'

type FileUploadPreviewGridProps = {
  files: File[]
  onRemove: (index: number) => void
}

function SelectedFilePreview({
  file,
  index,
  onRemove,
}: {
  file: File
  index: number
  onRemove: (index: number) => void
}) {
  const isImage = file.type.startsWith('image/')
  const previewUrl = useMemo(() => URL.createObjectURL(file), [file])

  useEffect(() => {
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const openPreview = () => {
    window.open(previewUrl, '_blank', 'noopener,noreferrer')
  }

  const downloadFile = () => {
    const link = window.document.createElement('a')
    link.href = previewUrl
    link.download = file.name
    window.document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        width: 148,
        borderRadius: 2,
        overflow: 'hidden',
        position: 'relative',
        bgcolor: 'background.default',
      }}
    >
      <Tooltip title="Xóa file này">
        <IconButton
          size="small"
          onClick={() => onRemove(index)}
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            zIndex: 1,
            width: 22,
            height: 22,
            bgcolor: 'background.paper',
            boxShadow: 1,
            '&:hover': { bgcolor: 'error.light', color: 'error.contrastText' },
          }}
          aria-label={`Xóa ${file.name}`}
        >
          <CloseRounded sx={{ fontSize: 16 }} />
        </IconButton>
      </Tooltip>

      <Box
        sx={{
          height: 92,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'action.hover',
        }}
      >
        {isImage && previewUrl ? (
          <Box
            component="img"
            src={previewUrl}
            alt={file.name}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <InsertDriveFileOutlined color="primary" />
        )}
      </Box>
      <Box sx={{ p: 0.75 }}>
        <Typography variant="caption" fontWeight={800} noWrap title={file.name}>
          {file.name}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          {(file.size / 1024 / 1024).toFixed(1)} MB
        </Typography>
        <Stack direction="row" spacing={0.5} mt={0.75}>
          <Tooltip title="Xem trước file">
            <IconButton
              size="small"
              onClick={openPreview}
              aria-label={`Xem trước ${file.name}`}
              sx={{ border: '1px solid', borderColor: 'divider' }}
            >
              <VisibilityOutlined sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Tải file về máy">
            <IconButton
              size="small"
              onClick={downloadFile}
              aria-label={`Tải về ${file.name}`}
              sx={{ border: '1px solid', borderColor: 'divider' }}
            >
              <DownloadOutlined sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Paper>
  )
}

export function FileUploadPreviewGrid({ files, onRemove }: FileUploadPreviewGridProps) {
  if (files.length === 0) return null

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {files.map((file, index) => (
        <SelectedFilePreview
          key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
          file={file}
          index={index}
          onRemove={onRemove}
        />
      ))}
    </Stack>
  )
}
