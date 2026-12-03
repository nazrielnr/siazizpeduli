import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePermissions } from '@/store/hooks'

/** Tombol Edit dan Hapus di baris tabel. Tidak tampil untuk peran yang hanya boleh melihat. */
export function RowActions({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  const { canWrite } = usePermissions()
  if (!canWrite) return null
  return (
    <div className="no-print flex justify-end gap-1">
      {onEdit && (
        <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Edit">
          <Pencil />
        </Button>
      )}
      {onDelete && (
        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={onDelete} aria-label="Hapus">
          <Trash2 />
        </Button>
      )}
    </div>
  )
}
