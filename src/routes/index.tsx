import { createFileRoute } from '@tanstack/react-router'
import { Box, Typography } from '@mui/material'

export const Route = createFileRoute('/')({
  component: IndexPage,
})

function IndexPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4">LCMS</Typography>
    </Box>
  )
}
