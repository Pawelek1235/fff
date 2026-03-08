<template>
  <div class="bg-light min-vh-100 py-4">
    <div class="container">
      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="card-body p-4 p-lg-5">
          <div
            class="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-3 mb-4"
          >
            <div>
              <p class="text-uppercase text-muted small fw-semibold mb-1">
                Panel prowadzącego
              </p>
              <h1 class="h3 fw-bold mb-2">Zajęcia nauczyciela</h1>
              <p class="text-muted mb-0">
                Wyszukuj grupy, filtruj terminy i przechodź do szczegółów zajęć.
              </p>
            </div>

            <div class="row g-2 align-items-end dashboard-filters">
              <div class="col-12 col-md">
                <label for="teacherSearch" class="form-label small text-muted mb-1">
                  Szukaj
                </label>
                <input
                  id="teacherSearch"
                  v-model.trim="search"
                  type="text"
                  class="form-control rounded-3"
                  placeholder="np sala"
                />
              </div>

              <div class="col-12 col-md-auto">
                <label for="teacherFilter" class="form-label small text-muted mb-1">
                  Zakres
                </label>
                <select
                  id="teacherFilter"
                  v-model="filter"
                  class="form-select rounded-3"
                >
                  <option value="today">Dzisiaj</option>
                  <option value="week">Bieżący tydzień</option>
                  <option value="month">Bieżący miesiąc</option>
                  <option value="future">Przyszłe</option>
                  <option value="past">Minione</option>
                  <option value="all">Wszystkie</option>
                </select>
              </div>
            </div>
          </div>

          <div v-if="loading" class="alert alert-info rounded-4 mb-4">
            Ładowanie zajęć…
          </div>

          <div v-else-if="error" class="alert alert-danger rounded-4 mb-4">
            {{ error }}
          </div>

          <div v-else-if="!filteredSessions.length" class="text-center py-5">
            <div class="display-6 mb-3">🗂️</div>
            <h2 class="h5 fw-semibold mb-2">Brak zajęć</h2>
            <p class="text-muted mb-0">
              Zmień wyszukiwanie albo filtr czasu.
            </p>
          </div>

          <div v-else class="row g-3">
            <div
              v-for="session in filteredSessions"
              :key="session.courseSessionId"
              class="col-12"
            >
              <button
                type="button"
                class="session-card card border-0 shadow-sm rounded-4 w-100 text-start"
                @click="openDetails(session.courseSessionId!)"
              >
                <div class="card-body p-4">
                  <div class="d-flex flex-column flex-xl-row justify-content-between gap-3">
                    <div class="flex-grow-1">
                      <div class="d-flex flex-wrap gap-2 mb-3">
                        <span class="badge text-bg-dark rounded-pill px-3 py-2">
                          {{ formatDay(session.dateStart) }}
                        </span>
                        <span class="badge text-bg-secondary rounded-pill px-3 py-2">
                          {{ formatTime(session.dateStart) }} – {{ formatTime(session.dateEnd) }}
                        </span>
                      </div>

                      <h2 class="h5 fw-bold mb-2">
                        {{ session.courseName }}
                      </h2>

                      <div class="text-muted small d-flex flex-wrap gap-3">
                        <span>👥 {{ session.courseGroupName || '—' }}</span>
                        <span>📍 {{ session.locationName || '—' }}</span>
                      </div>
                    </div>

                    <div class="align-self-xl-center">
                      <span class="badge bg-primary-subtle text-primary-emphasis rounded-pill px-3 py-2">
                        ID sesji: {{ session.courseSessionId }}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div class="small text-muted mt-4">
            Lista odświeża się automatycznie co 1 sekundę.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'
import type { CourseSessionListItem } from '@/backend/AttendMeBackendClientBase'

type Filter = 'today' | 'week' | 'month' | 'future' | 'past' | 'all'

const router = useRouter()
const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')

const sessions = ref<CourseSessionListItem[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const filter = ref<Filter>('week')
const search = ref('')

let refreshInterval: number | undefined

onMounted(() => {
  fetchSessions()

  refreshInterval = window.setInterval(() => {
    fetchSessionsSilently()
  }, 1000)
})

onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval)
})

async function fetchSessions() {
  loading.value = true
  error.value = null

  try {
    const result = await client.courseTeacherSessionsGet({
      pageNumber: 1,
      pageSize: 999999,
    })

    sessions.value = result.items ?? []
  } catch {
    error.value = 'Błąd pobierania zajęć'
  } finally {
    loading.value = false
  }
}

async function fetchSessionsSilently() {
  try {
    const result = await client.courseTeacherSessionsGet({
      pageNumber: 1,
      pageSize: 999999,
    })

    sessions.value = result.items ?? []
  } catch {
    // ciche odświeżanie bez zmiany UI
  }
}

const filteredSessions = computed(() => {
  const now = new Date()
  const query = search.value.toLowerCase()

  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)

  const endOfDay = new Date()
  endOfDay.setHours(23, 59, 59, 999)

  const startOfWeek = new Date()
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

  return sessions.value
    .filter((session) => {
      if (!session.dateStart) return false

      const date = new Date(session.dateStart)

      switch (filter.value) {
        case 'today':
          return date >= startOfDay && date <= endOfDay
        case 'week':
          return date >= startOfWeek && date <= endOfWeek
        case 'month':
          return date >= startOfMonth && date <= endOfMonth
        case 'future':
          return date > now
        case 'past':
          return date < now
        case 'all':
        default:
          return true
      }
    })
    .filter((session) => {
      if (!query) return true

      return (
        session.courseName?.toLowerCase().includes(query) ||
        session.courseGroupName?.toLowerCase().includes(query)
      )
    })
    .sort((a, b) => new Date(a.dateStart!).getTime() - new Date(b.dateStart!).getTime())
})

function openDetails(id: number) {
  router.push(`/teacher/session/${id}`)
}

function formatDay(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('pl-PL', {
    weekday: 'long',
  }).toUpperCase()
}

function formatTime(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.dashboard-filters {
  min-width: min(100%, 520px);
}

.session-card {
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  background: #fff;
}

.session-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 1rem 2rem rgba(0, 0, 0, 0.08) !important;
}
</style>