<template>
  <div class="app-shell">
    <nav
      v-if="auth.user"
      class="navbar navbar-expand-lg bg-white border-bottom shadow-sm sticky-top"
    >
      <div class="container">
        <button
          type="button"
          class="navbar-brand btn btn-link text-decoration-none fw-bold text-dark p-0"
          @click="goToDashboard"
        >
          AttendMe
        </button>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Przełącz nawigację"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="mainNavbar" class="collapse navbar-collapse">
          <div class="navbar-nav me-auto mb-3 mb-lg-0">
            <button
              type="button"
              class="nav-link btn btn-link text-decoration-none"
              @click="goToDashboard"
            >
              Dashboard
            </button>
          </div>

          <div class="d-flex flex-column flex-lg-row align-items-lg-center gap-3">
            <div class="text-start text-lg-end">
              <div class="fw-semibold text-dark">
                {{ fullName }}
              </div>
              <div class="small text-muted">
                {{ roleLabel }}
              </div>
            </div>

            <button
              type="button"
              class="btn btn-outline-danger rounded-3 px-3"
              @click="logout"
            >
              Wyloguj
            </button>
          </div>
        </div>
      </div>
    </nav>

    <main>
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const roleLabel = computed(() => {
  if (auth.user?.teacherId || auth.isTeacher) return 'Wykładowca'
  if (auth.user?.studentId || auth.isStudent) return 'Student'
  return ''
})

const fullName = computed(() => {
  if (!auth.user) return ''
  return `${auth.user.name ?? ''} ${auth.user.surname ?? ''}`.trim()
})

const dashboardPath = computed(() => {
  if (auth.user?.teacherId || auth.isTeacher) return '/teacher'
  if (auth.user?.studentId || auth.isStudent) return '/student'
  return '/login'
})

function goToDashboard() {
  router.push(dashboardPath.value)
}

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: #f8f9fa;
}

.navbar-brand,
.nav-link {
  cursor: pointer;
}

.nav-link {
  color: #495057;
}

.nav-link:hover {
  color: #212529;
}
</style>