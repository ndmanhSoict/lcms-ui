import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import { gradients } from '@/theme/palette'
import { styles } from './header.styles'

interface Props {
  onClick: () => void
}

export default function HeaderLogo({ onClick }: Props) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  return (
    <Box sx={styles.logoWrapper} onClick={onClick}>
      <Box sx={{ ...styles.logoMark, background: gradients.primary }}>
        <Typography variant="caption" fontWeight={800} sx={styles.logoMarkText}>
          LC
        </Typography>
      </Box>

      {!isMobile && (
        <Typography
          variant="h6"
          sx={{ ...styles.logoText, background: gradients.primary }}
        >
          LCMS
        </Typography>
      )}
    </Box>
  )
}
