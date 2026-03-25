import { cn } from '@/lib/utils'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { TimePicker } from '@mui/x-date-pickers/TimePicker'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useMemo } from 'react'

export type InputDateMode = 'date' | 'time' | 'datetime'

export interface InputDateProps {
  /** Tipo de campo: só data, só hora, ou data e hora */
  mode: InputDateMode
  /** Valor em ISO 8601 (`""` = vazio). Em `time`, ainda assim use uma ISO completa (data base + hora). */
  value: string
  onChange: (iso: string) => void
  /** Rótulo do MUI TextField (acessível) */
  label?: string
  disabled?: boolean
  className?: string
  id?: string
  placeholder?: string
  /** Limite inferior (Dayjs ou ISO) */
  minDate?: Dayjs | string
  /** Limite superior (Dayjs ou ISO) */
  maxDate?: Dayjs | string
}

function toDayjsBoundary(v: Dayjs | string | undefined): Dayjs | undefined {
  if (v === undefined) return undefined
  const d = typeof v === 'string' ? dayjs(v) : v
  return d.isValid() ? d : undefined
}

function parseValue(value: string): Dayjs | null {
  if (!value?.trim()) return null
  const d = dayjs(value)
  return d.isValid() ? d : null
}

const textFieldSlot = (opts: {
  id?: string
  label?: string
  placeholder?: string
  className?: string
  disabled?: boolean
}) => ({
  textField: {
    size: 'small' as const,
    fullWidth: true,
    id: opts.id,
    label: opts.label,
    placeholder: opts.placeholder,
    disabled: opts.disabled,
    className: cn('rounded-xl', opts.className),
    sx: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.75rem',
        fontSize: '0.875rem',
      },
    },
  },
  field: { clearable: true },
})

/**
 * Campo de data/hora com MUI X Date Pickers (calendário/relógio, locale pt-BR).
 * Requer {@link MuiPickersProvider} no `main` (ou acima na árvore).
 */
export function InputDate({
  mode,
  value,
  onChange,
  label,
  disabled,
  className,
  id,
  placeholder,
  minDate,
  maxDate,
}: InputDateProps) {
  const min = useMemo(() => toDayjsBoundary(minDate), [minDate])
  const max = useMemo(() => toDayjsBoundary(maxDate), [maxDate])

  const slots = textFieldSlot({ id, label, placeholder, className, disabled })

  const dayValue = useMemo(() => parseValue(value), [value])

  const baseDateForTime = useMemo(() => {
    const d = parseValue(value)
    return d?.isValid() ? d : dayjs()
  }, [value])

  if (mode === 'date') {
    return (
      <DatePicker
        value={dayValue}
        onChange={(v) => {
          if (!v) {
            onChange('')
            return
          }
          onChange(v.startOf('day').toISOString())
        }}
        minDate={min}
        maxDate={max}
        disabled={disabled}
        slotProps={slots}
      />
    )
  }

  if (mode === 'time') {
    return (
      <TimePicker
        ampm={false}
        value={dayValue}
        onChange={(v) => {
          if (!v) {
            onChange('')
            return
          }
          const merged = baseDateForTime.hour(v.hour()).minute(v.minute()).second(0).millisecond(0)
          onChange(merged.toISOString())
        }}
        disabled={disabled}
        slotProps={slots}
      />
    )
  }

  return (
    <DateTimePicker
      ampm={false}
      value={dayValue}
      onChange={(v) => {
        if (!v) {
          onChange('')
          return
        }
        onChange(v.toISOString())
      }}
      minDate={min}
      maxDate={max}
      disabled={disabled}
      slotProps={slots}
    />
  )
}
