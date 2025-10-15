import * as React from 'react'

import { cn } from '@/lib/utils'

const baseContainerClasses = 'flex w-full flex-col items-center justify-center gap-6 text-center'

const baseHeaderClasses = 'flex flex-col items-center gap-3 text-center'

const baseMediaIconClasses =
  'flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-border/80 bg-muted text-muted-foreground'

const baseContentClasses = 'flex flex-col items-center gap-3 text-center'

const baseTitleClasses = 'text-2xl font-semibold tracking-tight text-foreground'

const baseDescriptionClasses = 'max-w-md text-sm text-muted-foreground'

const baseFooterClasses = 'flex flex-wrap items-center justify-center gap-2'

export type EmptyProps = React.HTMLAttributes<HTMLDivElement>

export const Empty = React.forwardRef<HTMLDivElement, EmptyProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(baseContainerClasses, className)} {...props} />
  )
)
Empty.displayName = 'Empty'

export type EmptyHeaderProps = React.HTMLAttributes<HTMLDivElement>

export const EmptyHeader = React.forwardRef<HTMLDivElement, EmptyHeaderProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(baseHeaderClasses, className)} {...props} />
  )
)
EmptyHeader.displayName = 'EmptyHeader'

export interface EmptyMediaProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'icon' | 'image'
}

export const EmptyMedia = React.forwardRef<HTMLDivElement, EmptyMediaProps>(
  ({ className, variant = 'icon', ...props }, ref) => {
    const variantClasses =
      variant === 'icon'
        ? baseMediaIconClasses
        : 'overflow-hidden rounded-lg border border-border'

    return <div ref={ref} className={cn(variantClasses, className)} {...props} />
  }
)
EmptyMedia.displayName = 'EmptyMedia'

export type EmptyTitleProps = React.HTMLAttributes<HTMLHeadingElement>

export const EmptyTitle = React.forwardRef<HTMLHeadingElement, EmptyTitleProps>(
  ({ className, ...props }, ref) => (
    <h2 ref={ref} className={cn(baseTitleClasses, className)} {...props} />
  )
)
EmptyTitle.displayName = 'EmptyTitle'

export type EmptyDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>

export const EmptyDescription = React.forwardRef<HTMLParagraphElement, EmptyDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn(baseDescriptionClasses, className)} {...props} />
  )
)
EmptyDescription.displayName = 'EmptyDescription'

export type EmptyContentProps = React.HTMLAttributes<HTMLDivElement>

export const EmptyContent = React.forwardRef<HTMLDivElement, EmptyContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(baseContentClasses, className)} {...props} />
  )
)
EmptyContent.displayName = 'EmptyContent'

export type EmptyFooterProps = React.HTMLAttributes<HTMLDivElement>

export const EmptyFooter = React.forwardRef<HTMLDivElement, EmptyFooterProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(baseFooterClasses, className)} {...props} />
  )
)
EmptyFooter.displayName = 'EmptyFooter'
