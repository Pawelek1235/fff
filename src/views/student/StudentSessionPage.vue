<template>
  <div class="bg-light min-vh-100 py-4">
    <div class="container">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <p class="text-uppercase text-muted small fw-semibold mb-1">
            Szczegóły zajęć
          </p>
          <h1 class="h3 fw-bold mb-0">Podgląd grupy i obecności</h1>
        </div>

        <button
          type="button"
          class="btn btn-outline-secondary rounded-3 px-4"
          @click="goBack"
        >
          Wróć
        </button>
      </div>

      <div v-if="loading" class="alert alert-info rounded-4">
        Ładowanie danych…
      </div>

      <div v-else-if="error" class="alert alert-danger rounded-4">
        {{ error }}
      </div>

      <div v-else-if="session" class="row g-4">
        <div class="col-12 col-lg-8">
          <div class="card border-0 shadow-sm rounded-4 h-100">
            <div class="card-body p-4">
              <div class="d-flex flex-wrap gap-2 mb-3">
                <span class="badge text-bg-dark rounded-pill px-3 py-2">
                  {{ formatDateOnly(session.dateStart) }}
                </span>
                <span class="badge text-bg-secondary rounded-pill px-3 py-2">
                  {{ formatTime(session.dateStart) }} – {{ formatTime(session.dateEnd) }}
                </span>
                <span
                  class="badge rounded-pill px-3 py-2"
                  :class="isActive ? 'text-bg-success' : 'text-bg-danger'"
                >
                  {{ isActive ? 'Aktywne' : 'Nieaktywne' }}
                </span>
              </div>

              <h2 class="h4 fw-bold mb-3">
                {{ session.courseName }}
              </h2>

              <div class="row g-3">
                <div class="col-md-6">
                  <div class="info-card h-100 p-3 rounded-4 bg-body-tertiary">
                    <div class="small text-muted mb-1">Grupa</div>
                    <div class="fw-semibold">
                      {{ session.courseGroupName || '—' }}
                    </div>
                  </div>
                </div>

                <div class="col-md-6">
                  <div class="info-card h-100 p-3 rounded-4 bg-body-tertiary">
                    <div class="small text-muted mb-1">Termin</div>
                    <div class="fw-semibold">
                      {{ formatDateOnly(session.dateStart) }}
                    </div>
                    <div class="text-muted small">
                      {{ formatTime(session.dateStart) }} – {{ formatTime(session.dateEnd) }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  class="btn btn-outline-dark rounded-3 px-4"
                  @click="refresh"
                >
                  Odśwież
                </button>

                <button
                  type="button"
                  class="btn btn-primary rounded-3 px-4"
                  :disabled="!isActive"
                  @click="registerAttendance"
                >
                  Rejestruj obecność
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-4">
          <div class="card border-0 shadow-sm rounded-4">
            <div class="card-body p-4">
              <p class="text-uppercase text-muted small fw-semibold mb-3">
                Frekwencja
              </p>

              <div class="mb-3">
                <div class="display-6 fw-bold mb-1">
                  {{ attendancePercentage }}%
                </div>
                <div class="text-muted">
                  {{ attendance.length }} / {{ totalSessions }} obecności
                </div>
              </div>

              <div class="progress rounded-pill" style="height: 12px;">
                <div
                  class="progress-bar"
                  role="progressbar"
                  :style="{ width: `${attendancePercentage}%` }"
                  :aria-valuenow="attendancePercentage"
                  aria-valuemin="0"
                  aria-valuemax="100"
                />
              </div>

              <hr class="my-4" />

              <div class="small text-muted">
                Status zajęć odświeża się automatycznie co 15 sekund, kiedy karta jest aktywna.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="alert alert-warning rounded-4">
        Nie znaleziono danych zajęć.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'
import type {
  AttendanceLog,
  CourseSessionListItem,
} from '@/backend/AttendMeBackendClientBase'

const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')

const route = useRoute()
const router = useRouter()

const param = route.params.id
const courseGroupId = typeof param === 'string' ? Number(param) : NaN

const session = ref<CourseSessionListItem | null>(null)
const allSessions = ref<CourseSessionListItem[]>([])
const attendance = ref<AttendanceLog[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

let refreshInterval: number | undefined
let isFetching = false

async function fetchData() {
  if (Number.isNaN(courseGroupId)) {
    error.value = 'Nieprawidłowy identyfikator zajęć'
    loading.value = false
    return
  }

  if (isFetching) return
  isFetching = true

  loading.value = true
  error.value = null

  try {
    const sessions = await client.courseStudentGroupSessionsGet(courseGroupId)
    allSessions.value = sessions
    session.value = sessions[0] ?? null

    attendance.value = await client.courseStudentAttendanceGet(courseGroupId)
  } catch {
    error.value = 'Nie udało się pobrać danych zajęć'
  } finally {
    loading.value = false
    isFetching = false
  }
}

onMounted(() => {
  fetchData()

  refreshInterval = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      fetchData()
    }
  }, 15000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})

const isActive = computed(() => {
  if (!session.value?.dateStart || !session.value?.dateEnd) return false

  const now = new Date()
  return now >= new Date(session.value.dateStart) && now <= new Date(session.value.dateEnd)
})

const totalSessions = computed(() => allSessions.value.length)

const attendancePercentage = computed(() => {
  if (!attendance.value.length || !totalSessions.value) return 0
  return Math.round((attendance.value.length / totalSessions.value) * 100)
})

function refresh() {
  fetchData()
}

function registerAttendance() {
  if (!session.value?.courseSessionId) return
  router.push(`/student/qr/${session.value.courseSessionId}`)
}

function goBack() {
  router.push('/student')
}

function formatDateOnly(date?: string | Date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('pl-PL')
}

function formatTime(date?: string | Date) {
  if (!date) return '-'
  return new Date(date).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.info-card {
  border: 1px solid rgba(0, 0, 0, 0.04);
}
</style>