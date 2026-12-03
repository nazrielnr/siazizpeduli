import { useApp } from './useApp'
import { canWrite, isAdmin } from '@/domain/permissions'

/** Data aplikasi untuk halaman yang hanya tampil setelah login. */
export const useData = () => useApp((s) => s.data)!

export function usePermissions() {
  const role = useApp((s) => s.user?.role)
  return { role, canWrite: canWrite(role), isAdmin: isAdmin(role) }
}
