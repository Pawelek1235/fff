<template>
  <div class="student-dashboard bg-light min-vh-100 py-4">
    <div class="container">
      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="card-body p-4 p-lg-5">
          <div
            class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4"
          >
            <div>
              <p class="text-uppercase text-muted small fw-semibold mb-1">
                Panel studenta
              </p>
              <h1 class="h3 fw-bold mb-1">Twoje zajęcia</h1>
              <p class="text-muted mb-0">
                Wybierz zakres czasu i przejdź do szczegółów zajęć.
              </p>
            </div>

            <div class="filter-box">
              <label for="sessionFilter" class="form-label small text-muted mb-1">
                Filtr
              </label>
              <select
                id="sessionFilter"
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

          <div v-if="loading" class="alert alert-info rounded-4 mb-4">
            Ładowanie zajęć…
          </div>

          <div v-else-if="error" class="alert alert-danger rounded-4 mb-4">
            {{ error }}
          </div>

          <div v-else-if="!filteredSessions.length" class="text-center py-5">
            <div class="display-6 mb-3">📚</div>
            <h2 class="h5 fw-semibold mb-2">Brak zajęć dla wybranego filtra</h2>
            <p class="text-muted mb-0">
              Zmień filtr lub sprawdź ponownie później.
            </p>
          </div>

          <div v-else class="row g-3">
            <div
              v-for="session in filteredSessions"
              :key="session.courseGroupId"
              class="col-12"
            >
              <button
                type="button"
                class="session-tile card w-100 border-0 shadow-sm rounded-4 text-start"
                @click="openDetails(session.courseGroupId)"
              >
                <div class="card-body p-4">
                  <div
                    class="d-flex flex-column flex-xl-row justify-content-between gap-3"
                  >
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
                        <span>📍 {{ session.locationName || '—' }}</span>
                        <span>🗓 {{ formatDateOnly(session.dateStart) }}</span>
                      </div>
                    </div>

                    <div class="align-self-xl-center">
                      <span class="badge bg-primary-subtle text-primary-emphasis px-3 py-2 rounded-pill">
                        {{ session.courseGroupName }}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import type { CourseSessionListItem } from '@/backend/AttendMeBackendClientBase'

type Filter = 'today' | 'week' | 'month' | 'future' | 'past' | 'all'

const router = useRouter()
const store = useStudentStore()

const filter = ref<Filter>('week')

onMounted(() => {
  store.fetchSessions()
})

const loading = computed(() => store.loading)
const error = computed(() => store.error)

const filteredSessions = computed<CourseSessionListItem[]>(() => {
  const now = new Date()

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)

  const weekStart = new Date(todayStart)
  weekStart.setDate(todayStart.getDate() - ((todayStart.getDay() + 6) % 7))

  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 7)

  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1)
  const monthEnd = new Date(todayStart.getFullYear(), todayStart.getMonth() + 1, 1)

  return [...store.sessions]
    .filter((session) => {
      if (!session.dateStart) return false

      const start = new Date(session.dateStart)

      switch (filter.value) {
        case 'today':
          return start >= todayStart && start < todayEnd
        case 'week':
          return start >= weekStart && start < weekEnd
        case 'month':
          return start >= monthStart && start < monthEnd
        case 'future':
          return start > now
        case 'past':
          return start < now
        case 'all':
        default:
          return true
      }
    })
    .sort((a, b) => new Date(a.dateStart!).getTime() - new Date(b.dateStart!).getTime())
})

function openDetails(courseGroupId?: number) {
  if (!courseGroupId) return
  router.push(`/student/session/${courseGroupId}`)
}

function formatDay(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('pl-PL', { weekday: 'long' }).toUpperCase()
}

function formatTime(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDateOnly(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('pl-PL')
}
</script>

<style scoped>
.filter-box {
  min-width: 220px;
}

.session-tile {
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  background: #fff;
}

.session-tile:hover {
  transform: translateY(-2px);
  box-shadow: 0 1rem 2rem rgba(0, 0, 0, 0.08) !important;
}
</style>