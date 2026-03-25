import {Dialog as BaseUIDialog} from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  return (
    <BaseUIDialog.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </BaseUIDialog.Root>
  )
}

export function DialogTrigger({ children, className, ...props }: React.ComponentProps<typeof BaseUIDialog.Trigger>) {
  return (
    <BaseUIDialog.Trigger className={cn(className)} {...props}>
      {children}
    </BaseUIDialog.Trigger>
  )
}

export function DialogContent({
  children,
  className,
  backdropClassName,
}: {
  children: React.ReactNode
  className?: string
  /** Ex.: z-[60] quando o dialog abre sobre outro overlay (z-50) */
  backdropClassName?: string
}) {
  return (
    <BaseUIDialog.Portal>
      <BaseUIDialog.Backdrop
        className={cn(
          'fixed inset-0 bg-black/50 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          backdropClassName
        )}
      />
      <BaseUIDialog.Popup
        className={cn(
          'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
          'w-full max-w-lg max-h-[90vh] overflow-y-auto',
          'bg-white dark:bg-gray-900 rounded-lg shadow-lg',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          className
        )}
      >
        {children}
        <BaseUIDialog.Close
          className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </BaseUIDialog.Close>
      </BaseUIDialog.Popup>
    </BaseUIDialog.Portal>
  )
}

export function DialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <BaseUIDialog.Title className={cn('text-lg font-semibold p-6 pb-0', className)}>
      {children}
    </BaseUIDialog.Title>
  )
}

export function DialogDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <BaseUIDialog.Description className={cn('text-sm text-gray-600 dark:text-gray-400 px-6 pt-2', className)}>
      {children}
    </BaseUIDialog.Description>
  )
}
