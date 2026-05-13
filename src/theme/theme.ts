import { createTheme } from '@mui/material/styles'
import { breakpoints } from './breakpoints'
import { gradients, palette } from './palette'
import { shadows } from './shadows'
import { typography } from './typography'

export const theme = createTheme({
  breakpoints,
  palette: {
    ...palette,
    gradient: gradients,
  },
  shadows,
  typography,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          fontFamily: typography.fontFamily,
        },
        body: {
          fontFamily: typography.fontFamily,
        },
        '#root': {
          minHeight: '100vh',
        },
        'input, button, textarea, select': {
          fontFamily: typography.fontFamily,
        },
      },
    },
  },
})
