import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import type { ButtonProps } from '@mui/material'
import { AppDialogActions, AppDialogHeader, appDialogPaperSx } from '@/components/dialog'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined'
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { api } from '@/lib/axios'

export interface PreviewDocument {
  name?: string
  url: string
  mimeType?: string
  size?: number
}

interface DocumentAttachmentProps {
  document: PreviewDocument
  label?: string
  size?: ButtonProps['size']
  variant?: ButtonProps['variant']
}

const WORD_DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const WORD_DOC_MIME = 'application/msword'

function getFileName(document: PreviewDocument) {
  if (document.name?.trim()) return document.name.trim()
  const cleanUrl = document.url.split('?')[0] ?? document.url
  const lastPart = cleanUrl.split('/').filter(Boolean).at(-1)
  return lastPart ? decodeURIComponent(lastPart) : 'Tai-lieu'
}

function getExtension(document: PreviewDocument) {
  const name = getFileName(document).toLowerCase()
  return name.includes('.') ? name.split('.').at(-1) ?? '' : ''
}

function getDocumentKind(document: PreviewDocument) {
  const mimeType = document.mimeType?.toLowerCase() ?? ''
  const extension = getExtension(document)

  if (mimeType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image'
  if (mimeType === 'application/pdf' || extension === 'pdf') return 'pdf'
  if (mimeType === WORD_DOCX_MIME || extension === 'docx') return 'docx'
  if (mimeType === WORD_DOC_MIME || extension === 'doc') return 'doc'
  return 'file'
}

function formatFileSize(value?: number) {
  if (!value) return ''
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}

function getKindLabel(kind: string) {
  if (kind === 'image') return 'Ảnh'
  if (kind === 'pdf') return 'PDF'
  if (kind === 'docx' || kind === 'doc') return 'Word'
  return 'Tài liệu'
}

function sanitizeDocumentHtml(html: string) {
  const parser = new DOMParser()
  const document = parser.parseFromString(html, 'text/html')
  document.querySelectorAll('script, iframe, object, embed, link, style').forEach((node) => node.remove())
  document.querySelectorAll('*').forEach((node) => {
    Array.from(node.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase()
      const value = attribute.value.trim().toLowerCase()
      if (name.startsWith('on') || value.startsWith('javascript:')) {
        node.removeAttribute(attribute.name)
      }
    })
  })
  return document.body.innerHTML
}

async function downloadDocument(document: PreviewDocument) {
  const blob = await fetchDocumentBlob(document)
  const objectUrl = URL.createObjectURL(blob)
  const link = window.document.createElement('a')
  link.href = objectUrl
  link.download = getFileName(document)
  window.document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

function resolveDocumentUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url
  const apiBaseUrl = import.meta.env.VITE_API_URL || window.location.origin
  const apiOrigin = new URL(apiBaseUrl, window.location.origin).origin
  return `${apiOrigin}${url.startsWith('/') ? url : `/${url}`}`
}

async function fetchDocumentBlob(document: PreviewDocument) {
  const response = await api.get<Blob>(resolveDocumentUrl(document.url), {
    responseType: 'blob',
  })
  return response.data
}

function DocumentPreviewDialog({
  document,
  open,
  onClose,
}: {
  document: PreviewDocument
  open: boolean
  onClose: () => void
}) {
  const [wordHtml, setWordHtml] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [previewError, setPreviewError] = useState('')
  const fileName = useMemo(() => getFileName(document), [document])
  const kind = useMemo(() => getDocumentKind(document), [document])
  const helperText = [getKindLabel(kind), formatFileSize(document.size)].filter(Boolean).join(' · ')

  useEffect(() => {
    if (!open || !['image', 'pdf', 'docx'].includes(kind)) {
      return
    }

    let cancelled = false
    let objectUrl = ''
    async function loadPreview() {
      setLoadingPreview(true)
      setPreviewError('')
      try {
        const blob = await fetchDocumentBlob(document)
        if (kind === 'docx') {
          const arrayBuffer = await blob.arrayBuffer()
          const mammoth = await import('mammoth')
          const result = await mammoth.convertToHtml({ arrayBuffer })
          if (!cancelled) setWordHtml(sanitizeDocumentHtml(result.value))
        } else {
          objectUrl = URL.createObjectURL(blob)
          if (!cancelled) setPreviewUrl(objectUrl)
        }
      } catch (error) {
        if (!cancelled) {
          setPreviewError(error instanceof Error ? error.message : 'Không xem trước được tài liệu.')
        }
      } finally {
        if (!cancelled) setLoadingPreview(false)
      }
    }

    void loadPreview()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [document, kind, open])

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: appDialogPaperSx }}>
      <AppDialogHeader
        icon={kind === 'image' ? <ImageOutlined /> : kind === 'pdf' ? <PictureAsPdfOutlined /> : <InsertDriveFileOutlined />}
        title={fileName}
        helper={helperText || 'Xem trước tài liệu đính kèm'}
        chipLabel={getKindLabel(kind)}
        tooltip="Có thể xem nhanh hoặc tải tài liệu về máy."
        onClose={onClose}
      />
      <DialogContent dividers sx={{ p: 0 }}>
        {kind === 'image' && (
          <Box sx={{ bgcolor: 'grey.100', minHeight: 360, display: 'grid', placeItems: 'center', p: 2 }}>
            {loadingPreview ? (
              <CircularProgress />
            ) : previewError ? (
              <Alert severity="warning">{previewError}</Alert>
            ) : (
              <Box
                component="img"
                src={previewUrl}
                alt={fileName}
                sx={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 1 }}
              />
            )}
          </Box>
        )}
        {kind === 'pdf' && (
          loadingPreview ? (
            <Stack alignItems="center" justifyContent="center" minHeight={360}>
              <CircularProgress />
            </Stack>
          ) : previewError ? (
            <Alert severity="warning" sx={{ m: 2 }}>{previewError}</Alert>
          ) : (
            <Box
              component="iframe"
              src={previewUrl}
              title={fileName}
              sx={{ width: '100%', height: { xs: '70vh', md: '76vh' }, border: 0, display: 'block' }}
            />
          )
        )}
        {kind === 'docx' && (
          <Box sx={{ minHeight: 360, bgcolor: 'grey.50', p: { xs: 2, md: 3 } }}>
            {loadingPreview ? (
              <Stack alignItems="center" justifyContent="center" minHeight={280}>
                <CircularProgress />
              </Stack>
            ) : previewError ? (
              <Alert severity="warning">{previewError}</Alert>
            ) : (
              <Box
                sx={{
                  maxWidth: 860,
                  mx: 'auto',
                  p: { xs: 2, md: 4 },
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  '& img': { maxWidth: '100%' },
                  '& table': { borderCollapse: 'collapse', maxWidth: '100%' },
                  '& td, & th': { border: '1px solid', borderColor: 'divider', p: 1 },
                }}
                dangerouslySetInnerHTML={{ __html: wordHtml || '<p>File Word không có nội dung có thể xem trước.</p>' }}
              />
            )}
          </Box>
        )}
        {(kind === 'doc' || kind === 'file') && (
          <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center', p: 3 }}>
            <Alert severity="info">
              Định dạng này không hỗ trợ xem trực tiếp trong trình duyệt. Bạn vẫn có thể tải về để mở bằng ứng dụng phù hợp.
            </Alert>
          </Box>
        )}
      </DialogContent>
      <AppDialogActions>
        <Button onClick={onClose}>Đóng</Button>
        <Tooltip title="Tải tài liệu về máy">
          <Button startIcon={<DownloadOutlined />} onClick={() => void downloadDocument(document)}>
            Tải về
          </Button>
        </Tooltip>
      </AppDialogActions>
    </Dialog>
  )
}

export function DocumentAttachment({ document, label, size = 'small', variant = 'outlined' }: DocumentAttachmentProps) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const fileName = useMemo(() => getFileName(document), [document])
  const kind = useMemo(() => getDocumentKind(document), [document])

  const handleDownload = async () => {
    setDownloadError('')
    try {
      await downloadDocument(document)
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : 'Không tải được tài liệu.')
    }
  }

  return (
    <>
      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
        <Button
          size={size}
          variant={variant}
          startIcon={
            kind === 'image' ? (
              <ImageOutlined />
            ) : kind === 'pdf' ? (
              <PictureAsPdfOutlined />
            ) : (
              <InsertDriveFileOutlined />
            )
          }
          endIcon={<VisibilityOutlined />}
          onClick={() => setPreviewOpen(true)}
          sx={{ maxWidth: '100%', whiteSpace: 'normal', textAlign: 'left' }}
        >
          {label ?? fileName}
        </Button>
        <Tooltip title="Tải về">
          <IconButton size={size} onClick={() => void handleDownload()} aria-label={`Tải về ${fileName}`}>
            <DownloadOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        {downloadError && (
          <Typography variant="caption" color="error" fontWeight={800}>
            {downloadError}
          </Typography>
        )}
      </Stack>
      <DocumentPreviewDialog document={document} open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </>
  )
}
