import { create } from 'zustand'
import type { User } from '@/lib/types'

interface AuthStore {
  user: User | null
  accessToken: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

const ROLE_COOKIE = 'x-auth-role'

function setRoleCookie(role: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=86400; SameSite=Lax`
}

function clearRoleCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: null,
  setAuth: (user, token) => {
    const primaryRole = user.roles[0] ?? 'USER'
    setRoleCookie(primaryRole)
    set({ user, accessToken: token })
  },
  logout: () => {
    clearRoleCookie()
    set({ user: null, accessToken: null })
  },
  isAuthenticated: () => get().accessToken !== null,
}))
