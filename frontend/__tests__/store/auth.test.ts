import { useAuthStore } from '@/store/auth'
import type { User } from '@/lib/types'

const adminUser: User = {
  id: 1,
  email: 'admin@fashionblush.in',
  firstName: 'Admin',
  lastName: 'User',
  phoneNumber: null,
  roles: ['ADMIN'],
}

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null })
    document.cookie = 'x-auth-role=; path=/; max-age=0'
  })

  test('setAuth stores user and access token', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(useAuthStore.getState().user).toEqual(adminUser)
    expect(useAuthStore.getState().accessToken).toBe('tok-123')
  })

  test('setAuth writes role to x-auth-role cookie', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(document.cookie).toContain('x-auth-role=ADMIN')
  })

  test('logout clears user, token, and cookie', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().accessToken).toBeNull()
    expect(document.cookie).not.toContain('x-auth-role=ADMIN')
  })

  test('isAuthenticated reflects token presence', () => {
    expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(useAuthStore.getState().isAuthenticated()).toBe(true)
  })
})
