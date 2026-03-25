import { useDarkMode } from '@/hooks/useDarkMode'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { ptBR } from '@mui/x-date-pickers/locales'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import { useMemo, type ReactNode } from 'react'

dayjs.locale('pt-br')

/**
 * Tema MUI + locale pt-BR para {@link InputDate} / MUI X Date Pickers.
 * Coloque dentro de {@link DarkModeProvider}.
 */
export function MuiPickersProvider({ children }: { children: ReactNode }) {
  const { darkMode } = useDarkMode()

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
          primary: {
            main: '#2563eb',
          },
        },
        shape: {
          borderRadius: 12,
        },
        typography: {
          fontFamily: [
            'ui-sans-serif',
            'system-ui',
            'Segoe UI',
            'Roboto',
            'Helvetica Neue',
            'Arial',
            'sans-serif',
          ].join(','),
          fontSize: 14,
        },
        components: {
          MuiOutlinedInput: {
            styleOverrides: {
              root: {
                borderRadius: '0.75rem',
              },
            },
          },
        },
      }),
    [darkMode]
  )

  return (
    <ThemeProvider theme={theme}>
      <LocalizationProvider
        dateAdapter={AdapterDayjs}
        adapterLocale="pt-br"
        localeText={ptBR.components.MuiLocalizationProvider.defaultProps?.localeText}
      >
        {children}
      </LocalizationProvider>
    </ThemeProvider>
  )
}
