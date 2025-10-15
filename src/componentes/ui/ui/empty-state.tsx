import { type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

export type EmptyStateProps = {
  icon?: ElementType<ComponentPropsWithoutRef<'svg'> & { className?: string }>
  title: string
  description?: string
  action?: ReactNode
  className?: string
  iconClassName?: string
} & ComponentPropsWithoutRef<'div'>

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  iconClassName,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 text-center',
        'rounded-lg border border-dashed border-border/50 bg-muted/10 p-10',
        className
      )}
      {...props}
    >
      {Icon ? <Icon className={cn('h-12 w-12 text-muted-foreground', iconClassName)} /> : null}
      <div className="space-y-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  )
}
