import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'

interface FloatingActionButtonProps {
  label: string
  onClick: () => void
  ariaLabel?: string
  className?: string
  disabled?: boolean
}

export function FloatingActionButton({
  label,
  onClick,
  ariaLabel,
  className,
  disabled = false,
}: FloatingActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'group fixed bottom-20 right-4 z-40 flex h-16 w-16 items-center justify-center rounded-full',
        'border-2 border-primary bg-blue-600 text-white shadow-lg transition-all duration-300',
        'hover:scale-110 hover:bg-blue-700',
        'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100',
        className
      )}
      aria-label={ariaLabel ?? label}
    >
      <span
        className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded bg-gray-900
        px-2 py-1 text-xs font-medium text-white opacity-0 shadow-sm transition-all
        duration-300 translate-x-4 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-gray-800"
      >
        {label}
      </span>
      <Plus
        size={32}
        strokeWidth={2.5}
        className="transition-transform duration-300 group-hover:rotate-90"
      />
    </button>
  )
}
