import { defineStore } from 'pinia'
import type { TokenResult, User } from '@/backend/AttendMeBackendClientBase'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'

const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')
const STORAGE_KEY = 'attend-me:userAuthData'

type AuthState = {
  user: User | null
  loading: boolean
  error: string | null
  initialized: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    loading: false,
    error: null,
    initialized: false,
  }),

  getters: {
    isTeacher: (state): boolean => {
      return Boolean(
        state.user &&
          (
            (state.user as any).isTeacher ||
            state.user.teacherId
          ),
      )
    },

    isStudent: (state): boolean => {
      return Boolean(
        state.user &&
          (
            (state.user as any).isStudent ||
            state.user.studentId
          ),
      )
    },
  },

  actions: {
    async login(login: string, password: string) {
      this.loading = true
      this.error = null

      try {
        const tokenResult: TokenResult = await client.userLogin(login, password)

        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tokenResult))

        this.user = await client.userGet(undefined)
      } catch {
        this.user = null
        this.error = 'Nieprawidłowy login lub hasło'
        throw new Error('login failed')
      } finally {
        this.loading = false
        this.initialized = true
      }
    },

    async loginFromStorage() {
      const raw = sessionStorage.getItem(STORAGE_KEY)

      if (!raw) {
        this.user = null
        this.initialized = true
        return
      }

      try {
        this.user = await client.userGet(undefined)
        this.error = null
      } catch {
        this.user = null
        this.error = null
        sessionStorage.removeItem(STORAGE_KEY)
      } finally {
        this.initialized = true
      }
    },

    logout() {
      this.user = null
      this.error = null
      this.initialized = true
      sessionStorage.removeItem(STORAGE_KEY)
    },
  },
})