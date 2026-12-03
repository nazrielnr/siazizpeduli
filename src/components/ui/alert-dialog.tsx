import * as React from 'react'
import * as A from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/utils'
import { Button } from './button'

export const AlertDialog = A.Root

export function AlertDialogContent({ className, ...p }: React.ComponentProps<typeof A.Content>) {
  return (
    <A.Portal>
      <A.Overlay className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-[1px]" />
      <A.Content
        className={cn('fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-xl border bg-background p-6 shadow-lg outline-none', className)}
        {...p}
      />
    </A.Portal>
  )
}
export const AlertDialogTitle = (p: React.ComponentProps<typeof A.Title>) => <A.Title className="text-base font-semibold" {...p} />
export const AlertDialogDescription = (p: React.ComponentProps<typeof A.Description>) => (
  <A.Description className="text-sm text-muted-foreground" {...p} />
)
export const AlertDialogFooter = ({ className, ...p }: React.ComponentProps<'div'>) => (
  <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...p} />
)
export const AlertDialogCancel = (p: React.ComponentProps<typeof A.Cancel>) => (
  <A.Cancel asChild>
    <Button variant="outline" {...(p as object)} />
  </A.Cancel>
)
export const AlertDialogAction = (p: React.ComponentProps<typeof A.Action>) => (
  <A.Action asChild>
    <Button variant="destructive" {...(p as object)} />
  </A.Action>
)
