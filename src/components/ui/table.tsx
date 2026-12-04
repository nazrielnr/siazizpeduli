import * as React from 'react'
import { cn } from '@/lib/utils'

export const Table = ({ className, ...p }: React.ComponentProps<'table'>) => (
  <div data-slot="table-container" className="relative w-full overflow-x-auto">
    <table className={cn('w-full caption-bottom text-sm', className)} {...p} />
  </div>
)
export const TableHeader = (p: React.ComponentProps<'thead'>) => <thead {...p} />
export const TableBody = (p: React.ComponentProps<'tbody'>) => <tbody {...p} />
export const TableFooter = ({ className, ...p }: React.ComponentProps<'tfoot'>) => (
  <tfoot className={cn('border-t bg-muted/50 font-medium whitespace-nowrap', className)} {...p} />
)
export const TableRow = ({ className, ...p }: React.ComponentProps<'tr'>) => (
  <tr className={cn('border-b transition-colors hover:bg-accent/40', className)} {...p} />
)
export const TableHead = ({ className, ...p }: React.ComponentProps<'th'>) => (
  <th className={cn('h-10 px-3 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground', className)} {...p} />
)
export const TableCell = ({ className, ...p }: React.ComponentProps<'td'>) => (
  <td className={cn('px-3 py-2.5 align-top', className)} {...p} />
)
