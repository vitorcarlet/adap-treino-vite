import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface MultiSelectOption {
  value: number
  label: string
  avatar?: string | null
  description?: string
}

interface MultiSelectAutocompleteProps {
  options: MultiSelectOption[]
  value: number[]
  onChange: (value: number[]) => void
  placeholder: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  loading?: boolean
  className?: string
}

export function MultiSelectAutocomplete({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = 'Buscar...',
  emptyMessage = 'Nenhum resultado',
  disabled = false,
  loading = false,
  className,
}: MultiSelectAutocompleteProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = useMemo(
    () => options.filter((option) => option.label.toLowerCase().includes(search.toLowerCase())),
    [options, search]
  )

  const selectedOptions = useMemo(
    () => value.map((selectedValue) => options.find((option) => option.value === selectedValue)).filter(Boolean),
    [options, value]
  )

  function toggleOption(optionValue: number) {
    if (disabled) return

    if (value.includes(optionValue)) {
      onChange(value.filter((currentValue) => currentValue !== optionValue))
      return
    }

    onChange([...value, optionValue])
  }

  function removeOption(optionValue: number, event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    onChange(value.filter((currentValue) => currentValue !== optionValue))
  }

  function handleToggleFromKeyboard(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen((currentOpen) => !currentOpen)
    }
  }

  return (
    <div ref={wrapperRef} className={cn('relative w-full', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-disabled={disabled}
        onClick={() => !disabled && setOpen((currentOpen) => !currentOpen)}
        onKeyDown={handleToggleFromKeyboard}
        className={cn(
          'flex min-h-10 w-full flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm shadow-xs transition-[color,box-shadow]',
          'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          disabled && 'cursor-not-allowed opacity-60'
        )}
      >
        {selectedOptions.length === 0 ? (
          <span className="text-muted-foreground">{placeholder}</span>
        ) : (
          selectedOptions.map((option) => {
            if (!option) return null

            return (
              <span
                key={option.value}
                className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
              >
                {option.avatar ? (
                  <img src={option.avatar} alt="" className="h-4 w-4 rounded-full object-cover" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/15 text-[9px] font-bold">
                    {option.label.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-28 truncate">{option.label}</span>
                <button
                  type="button"
                  onClick={(event) => removeOption(option.value, event)}
                  className="rounded-sm text-primary/80 transition-colors hover:text-primary"
                  aria-label={`Remover ${option.label}`}
                >
                  <X size={12} />
                </button>
              </span>
            )
          })
        )}

        <span className="ml-auto flex shrink-0 items-center pl-2 text-muted-foreground">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronsUpDown size={16} />}
        </span>
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1 max-h-72 w-full overflow-hidden rounded-md border border-border bg-popover shadow-lg">
          <div className="border-b border-border p-2">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onClick={(event) => event.stopPropagation()}
              placeholder={searchPlaceholder}
              autoFocus
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-4 text-sm text-muted-foreground">
              <Loader2 size={16} className="animate-spin" />
              Carregando...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="p-3 text-center text-sm text-muted-foreground">{emptyMessage}</div>
          ) : (
            <div className="max-h-56 overflow-auto py-1">
              {filteredOptions.map((option) => {
                const isSelected = value.includes(option.value)

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleOption(option.value)}
                    className={cn(
                      'flex w-full items-start justify-between gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-accent',
                      isSelected && 'bg-primary/5'
                    )}
                  >
                    <span className="flex min-w-0 items-start gap-2">
                      {option.avatar ? (
                        <img src={option.avatar} alt="" className="mt-0.5 h-6 w-6 rounded-full object-cover" />
                      ) : (
                        <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                          {option.label.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">{option.label}</span>
                        {option.description ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {option.description}
                          </span>
                        ) : null}
                      </span>
                    </span>

                    {isSelected ? <Check size={16} className="mt-0.5 shrink-0 text-primary" /> : null}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
