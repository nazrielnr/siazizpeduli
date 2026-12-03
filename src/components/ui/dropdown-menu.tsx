import * as React from 'react'
import * as M from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/utils'

export const DropdownMenu = M.Root
export const DropdownMenuTrigger = M.Trigger

export const DropdownMenuContent = ({ className, ...p }: React.ComponentProps<typeof M.Content>) => (
  <M.Portal>
    <M.Content sideOffset={6} className={cn('z-[60] min-w-56 rounded-md border bg-popover p-1 text-popover-foreground shadow-md', className)} {...p} />
  </M.Portal>
)
export const DropdownMenuItem = ({ className, ...p }: React.ComponentProps<typeof M.Item>) => (
  <M.Item
    className={cn('flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground', className)}
    {...p}
  />
)
export const DropdownMenuLabel = ({ className, ...p }: React.ComponentProps<typeof M.Label>) => (
  <M.Label className={cn('px-2 py-1.5 text-sm', className)} {...p} />
)
export const DropdownMenuSeparator = (p: React.ComponentProps<typeof M.Separator>) => <M.Separator className="-mx-1 my-1 h-px bg-border" {...p} />
