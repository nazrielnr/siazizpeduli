import { create } from 'zustand'
import { supabase, errorMessage } from '@/lib/supabase'
import { seed } from '@/domain/seed'
import { normalize } from '@/domain/normalize'
import { canWrite } from '@/domain/permissions'
import type { AppData, Result, Role, UserInfo } from '@/domain/types'

type Phase = 'boot' | 'out' | 'in'
type SaveState = 'idle' | 'saving' | 'saved' | 'error'

interface AppState {
  phase: Phase
  user: UserInfo | null
  data: AppData | null
  rev: number
  save: SaveState
  saveMsg: string
  loginError: string
  notice: string
  init: () => Promise<void>
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  reload: () => Promise<boolean>
  /** Terapkan hasil operasi domain. Mengembalikan pesan galat bila gagal. */
  apply: (r: Result) => string | null
  replace: (d: AppData, log: string) => void
  poll: () => Promise<void>
  clearNotice: () => void
}

let dirty = false
let flushing = false
let timer: ReturnType<typeof setTimeout> | undefined

export const useApp = create<AppState>((set, get) => {
  const fetchState = async () => {
    const { data, error } = await supabase.from('siaz_state').select('data,rev').eq('id', 1).maybeSingle()
    if (error) throw error
    if (!data) throw new Error('Tabel database belum disiapkan. Jalankan SQL setup di Supabase.')
    const d = data.data as AppData | null
    set({ rev: data.rev })
    if (d && d.cfg) {
      set({ data: normalize(d) })
      return true
    }
    return false
  }

  const flush = async (): Promise<void> => {
    const { user, data, rev } = get()
    if (flushing || !dirty || !user || !canWrite(user.role) || !data) return
    flushing = true
    dirty = false
    let again = false
    try {
      const { data: r, error } = await supabase
        .from('siaz_state')
        .update({ data, rev: rev + 1, updated_by: user.email, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .eq('rev', rev)
        .select('rev')
      if (error) throw error
      if (r && r.length) {
        set({ rev: r[0].rev, save: 'saved', saveMsg: 'Tersimpan' })
        again = dirty
      } else {
        flushing = false
        await fetchState()
        set({ save: 'error', saveMsg: 'Dimuat ulang dari server', notice: 'Data baru saja diubah pengguna lain, jadi layar dimuat ulang dengan data terbaru. Perubahan terakhir Anda belum tersimpan, silakan ulangi.' })
        return
      }
    } catch (e) {
      dirty = true
      set({ save: 'error', saveMsg: 'Gagal menyimpan: ' + errorMessage(e) })
      clearTimeout(timer)
      timer = setTimeout(flush, 5000)
    }
    flushing = false
    if (again) void flush()
  }

  const schedule = () => {
    const u = get().user
    if (!u || !canWrite(u.role)) return
    dirty = true
    set({ save: 'saving', saveMsg: 'Menyimpan…' })
    clearTimeout(timer)
    timer = setTimeout(flush, 400)
  }

  const enter = async (email: string, fresh: boolean) => {
    set({ phase: 'boot', loginError: '' })
    try {
      const { data: rows } = await supabase.from('siaz_roles').select('nama,role').eq('email', email)
      const x = rows?.[0]
      const user: UserInfo = { email, nama: x?.nama || email.split('@')[0], role: (x?.role as Role) || 'Pimpinan' }
      set({ user })
      const ok = await fetchState()
      if (!ok) {
        if (canWrite(user.role)) {
          set({ data: normalize(seed()) })
          dirty = true
          await flush()
        } else {
          await supabase.auth.signOut()
          set({ user: null, phase: 'out', loginError: 'Data belum diinisialisasi. Minta Administrator masuk lebih dulu.' })
          return
        }
      }
      if (fresh) get().replace(get().data!, 'Login ke sistem')
      set({ phase: 'in', save: 'saved', saveMsg: 'Tersimpan' })
    } catch (e) {
      const st = (e as { status?: number })?.status
      if (st === 401 || st === 403) await supabase.auth.signOut()
      set({ user: null, phase: 'out', loginError: errorMessage(e) })
    }
  }

  return {
    phase: 'boot',
    user: null,
    data: null,
    rev: 0,
    save: 'idle',
    saveMsg: '',
    loginError: '',
    notice: '',

    init: async () => {
      const { data } = await supabase.auth.getSession()
      const email = data.session?.user.email?.toLowerCase()
      if (email) await enter(email, false)
      else set({ phase: 'out' })
      supabase.auth.onAuthStateChange((ev) => {
        if (ev === 'SIGNED_OUT' && get().phase === 'in') {
          set({ phase: 'out', user: null, loginError: 'Sesi berakhir. Silakan masuk lagi.' })
        }
      })
    },

    login: async (email, password) => {
      set({ loginError: '' })
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
      if (error || !data.user?.email) {
        set({ loginError: errorMessage(error) })
        return false
      }
      await enter(data.user.email.toLowerCase(), true)
      return get().phase === 'in'
    },

    logout: async () => {
      if (dirty || flushing) await flush()
      await supabase.auth.signOut()
      dirty = false
      set({ phase: 'out', user: null, data: null, loginError: '' })
    },

    reload: async () => {
      if (dirty || flushing) return false
      try {
        await fetchState()
        return true
      } catch {
        return false
      }
    },

    apply: (r) => {
      if (!r.ok) return r.error
      get().replace(r.data, r.log)
      return null
    },

    replace: (d, log) => {
      const u = get().user
      const next: AppData = {
        ...d,
        log: [{ t: new Date().toLocaleString('id-ID'), u: u?.email ?? '-', a: log }, ...d.log].slice(0, 300),
      }
      set({ data: next })
      schedule()
    },

    poll: async () => {
      if (get().phase !== 'in' || dirty || flushing) return
      try {
        const { data } = await supabase.from('siaz_state').select('rev').eq('id', 1).maybeSingle()
        if (data && data.rev !== get().rev) await fetchState()
      } catch {
        /* abaikan, coba lagi pada giliran berikutnya */
      }
    },

    clearNotice: () => set({ notice: '' }),
  }
})

export const hasUnsaved = () => dirty || flushing
