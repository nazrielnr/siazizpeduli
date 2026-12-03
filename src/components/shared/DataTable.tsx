import { useMemo, useState } from 'react'
import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef, type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from './EmptyState'
import { cn } from '@/lib/utils'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    align?: 'right'
  }
}

interface Props<T> {
  columns: ColumnDef<T, any>[] // eslint-disable-line @typescript-eslint/no-explicit-any
  data: T[]
  searchable?: boolean
  pageSize?: number
  emptyText?: string
  footer?: boolean
}

/** Tabel data dengan pencarian, urut kolom, dan halaman. pageSize 0 menampilkan semua baris. */
export function DataTable<T>({ columns, data, searchable = true, pageSize = 10, emptyText = 'Belum ada data.', footer }: Props<T>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [filter, setFilter] = useState('')
  const rows = useMemo(() => data, [data])
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter: filter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    globalFilterFn: (row, _id, q: string) =>
      JSON.stringify(Object.values(row.original as object)).toLowerCase().includes(String(q).toLowerCase()),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(pageSize ? { getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize } } } : {}),
  })
  const shown = table.getRowModel().rows
  const pages = table.getPageCount()

  return (
    <div className="flex flex-col">
      {searchable && data.length > 5 && (
        <div className="no-print relative border-b p-3">
          <Search className="pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari…" className="max-w-xs pl-9" aria-label="Cari di tabel" />
        </div>
      )}
      {shown.length === 0 ? (
        <EmptyState icon={Inbox} title={filter ? 'Tidak ada hasil' : emptyText}>
          {filter ? 'Coba kata kunci lain.' : undefined}
        </EmptyState>
      ) : (
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((h) => {
                  const right = h.column.columnDef.meta?.align === 'right'
                  const sortable = h.column.getCanSort() && typeof h.column.columnDef.header === 'string'
                  const dir = h.column.getIsSorted()
                  return (
                    <TableHead key={h.id} className={cn(right && 'text-right')}>
                      {sortable ? (
                        <button className={cn('inline-flex cursor-pointer items-center gap-1 hover:text-foreground', right && 'flex-row-reverse')} onClick={h.column.getToggleSortingHandler()}>
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          {dir === 'asc' ? <ArrowUp className="size-3" /> : dir === 'desc' ? <ArrowDown className="size-3" /> : null}
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {shown.map((r) => (
              <TableRow key={r.id}>
                {r.getVisibleCells().map((c) => (
                  <TableCell key={c.id} className={cn(c.column.columnDef.meta?.align === 'right' && 'tabular text-right whitespace-nowrap')}>
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
          {footer && (
            <TableFooter>
              {table.getFooterGroups().map((fg) => (
                <TableRow key={fg.id} className="hover:bg-transparent">
                  {fg.headers.map((h) => (
                    <TableCell key={h.id} className={cn(h.column.columnDef.meta?.align === 'right' && 'tabular text-right')}>
                      {flexRender(h.column.columnDef.footer, h.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableFooter>
          )}
        </Table>
      )}
      {pageSize > 0 && pages > 1 && (
        <div className="no-print flex items-center justify-between border-t px-3 py-2">
          <p className="text-xs text-muted-foreground">
            Halaman {table.getState().pagination.pageIndex + 1} dari {pages} · {table.getFilteredRowModel().rows.length} data
          </p>
          <div className="flex gap-1">
            <Button variant="outline" size="icon-sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Halaman sebelumnya">
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Halaman berikutnya">
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
