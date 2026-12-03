import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { ROLE_INFO } from '@/domain/permissions'
import type { Role } from '@/domain/types'
import { initials } from '@/lib/format'
import { supabase } from '@/lib/supabase'

interface RoleRow { email: string; nama: string | null; role: Role }

export function PenggunaPage() {
  const [rows, setRows] = useState<RoleRow[] | null>(null)
  useEffect(() => {
    supabase.from('siaz_roles').select('email,nama,role').order('created_at').then(({ data }) => setRows((data as RoleRow[]) ?? []))
  }, [])

  return (
    <>
      <PageHeader title="Pengguna Sistem" description="Akun dibuat oleh Administrator di Supabase (Authentication, Users), dan peran tiap akun ditetapkan di tabel siaz_roles." />
      {rows === null ? (
        <p className="text-sm text-muted-foreground">Memuat daftar pengguna…</p>
      ) : rows.length === 0 ? (
        <Card><EmptyState icon={ShieldCheck} title="Belum ada pengguna terdaftar" /></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((u) => (
            <Card key={u.email}>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{initials(u.nama || u.email)}</div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{u.nama || u.email.split('@')[0]}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <Badge className="ml-auto">{u.role}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{ROLE_INFO[u.role] ?? '-'}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
