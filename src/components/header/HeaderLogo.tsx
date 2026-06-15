import { Box } from '@mui/material'
import BrandLogo from '@/components/brand/BrandLogo'
import { styles } from './header.styles'

interface Props {
  onClick: () => void
}

export default function HeaderLogo({ onClick }: Props) {
  return (
    <Box
      aria-label="Về trang chủ"
      component="button"
      type="button"
      sx={styles.logoWrapper}
      onClick={onClick}
    >
      <BrandLogo width="100%" />
    </Box>
  )
}
