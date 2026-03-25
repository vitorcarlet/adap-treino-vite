import { cn } from '@/lib/utils'
import { getPlaceholderByUnit, secondsToTime, timeToSeconds } from '@/utils/goalFormatters'
import { forwardRef, useId } from 'react'
import type { Control, FieldValues, Path } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import { IMaskInput } from 'react-imask'

interface CustomProps {
  onChange: (event: { target: { name: string; value: string } }) => void
  name: string
  id?: string
  value?: string
  onBlur?: () => void
  placeholder?: string
  autoFocus?: boolean
  'aria-invalid'?: 'true' | 'false'
}

const inputClassName =
  'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-11 w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive'

const TimeMaskInput = forwardRef<HTMLInputElement, CustomProps>(function TimeMaskInput(props, ref) {
  const { onChange, ...other } = props

  return (
    <IMaskInput
      {...other}
      mask="00:00"
      lazy={false}
      overwrite="shift"
      inputRef={ref}
      onAccept={(value) => onChange({ target: { name: props.name, value: String(value) } })}
      className={inputClassName}
    />
  )
})

interface GoalValueFieldProps<T extends FieldValues> {
  name: Path<T>
  label: string
  control: Control<T>
  unit: string
  error?: string
  autoFocus?: boolean
}

export function GoalValueField<T extends FieldValues>({
  name,
  label,
  control,
  unit,
  error,
  autoFocus = false,
}: GoalValueFieldProps<T>) {
  const inputId = useId()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, onBlur, ref, name: fieldName } }) => {
        const isTimeUnit = unit === 'min'
        const displayValue =
          isTimeUnit && typeof value === 'number' ? secondsToTime(value) : value?.toString() ?? ''

        return (
          <div className="space-y-2">
            <label htmlFor={inputId} className="text-sm font-medium text-foreground">
              {label}
            </label>
            <div className="relative">
              {isTimeUnit ? (
                <TimeMaskInput
                  id={inputId}
                  name={fieldName}
                  value={displayValue}
                  onChange={(event) => onChange(timeToSeconds(event.target.value))}
                  onBlur={onBlur}
                  ref={ref}
                  placeholder={getPlaceholderByUnit(unit)}
                  aria-invalid={error ? 'true' : 'false'}
                  autoFocus={autoFocus}
                />
              ) : (
                <input
                  id={inputId}
                  ref={ref}
                  type="number"
                  step="0.1"
                  value={displayValue}
                  onBlur={onBlur}
                  onChange={(event) => onChange(Number.parseFloat(event.target.value) || 0)}
                  placeholder={getPlaceholderByUnit(unit)}
                  aria-invalid={error ? 'true' : 'false'}
                  autoFocus={autoFocus}
                  className={cn(inputClassName, 'pr-12')}
                />
              )}
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {unit}
              </span>
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>
        )
      }}
    />
  )
}
