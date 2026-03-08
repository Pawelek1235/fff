<template>
  <div class="bg-light min-vh-100 py-4">
    <div class="container">
      <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div>
          <p class="text-uppercase text-muted small fw-semibold mb-1">
            Szczegóły sesji
          </p>
          <h1 class="h3 fw-bold mb-0">
            {{ sessionTitle }}
          </h1>
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-dark rounded-3 px-4"
            @click="openScanner"
          >
            Skaner obecności
          </button>

          <button
            type="button"
            class="btn btn-outline-primary rounded-3 px-4"
            @click="openDeviceModal"
          >
            Rejestracja urządzenia
          </button>

          <button
            type="button"
            class="btn btn-outline-secondary rounded-3 px-4"
            @click="fetchData"
          >
            Odśwież
          </button>
        </div>
      </div>

      <div v-if="loading" class="alert alert-info rounded-4">
        Ładowanie…
      </div>

      <div v-else-if="error" class="alert alert-danger rounded-4">
        {{ error }}
      </div>

      <template v-else-if="session">
        <div class="row g-4 mb-4">
          <div class="col-12 col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-body p-4">
                <div class="d-flex flex-wrap gap-2 mb-3">
                  <span class="badge text-bg-dark rounded-pill px-3 py-2">
                    {{ formatDate(session.dateStart) }}
                  </span>
                  <span class="badge text-bg-secondary rounded-pill px-3 py-2">
                    {{ formatTime(session.dateStart) }} – {{ formatTime(session.dateEnd) }}
                  </span>
                </div>

                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="info-tile p-3 rounded-4 bg-body-tertiary h-100">
                      <div class="small text-muted mb-1">Przedmiot</div>
                      <div class="fw-semibold">
                        {{ session.courseGroup?.course?.courseName || '—' }}
                      </div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="info-tile p-3 rounded-4 bg-body-tertiary h-100">
                      <div class="small text-muted mb-1">Grupa</div>
                      <div class="fw-semibold">
                        {{ session.courseGroup?.courseGroupName || '—' }}
                      </div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="info-tile p-3 rounded-4 bg-body-tertiary h-100">
                      <div class="small text-muted mb-1">Data</div>
                      <div class="fw-semibold">
                        {{ formatDate(session.dateStart) }}
                      </div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="info-tile p-3 rounded-4 bg-body-tertiary h-100">
                      <div class="small text-muted mb-1">Godziny</div>
                      <div class="fw-semibold">
                        {{ formatTime(session.dateStart) }} – {{ formatTime(session.dateEnd) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-lg-4">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-body p-4">
                <p class="text-uppercase text-muted small fw-semibold mb-3">
                  Statystyka
                </p>

                <div class="display-6 fw-bold mb-1">
                  {{ presentCount }}/{{ attendance.length }}
                </div>

                <div class="text-muted mb-3">
                  Obecnych studentów
                </div>

                <div class="progress rounded-pill" style="height: 12px;">
                  <div
                    class="progress-bar"
                    role="progressbar"
                    :style="{ width: `${attendanceRate}%` }"
                    :aria-valuenow="attendanceRate"
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>

                <div class="small text-muted mt-3">
                  Skaner i rejestracja urządzeń są dostępne z poziomu tej sesji.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card border-0 shadow-sm rounded-4">
          <div class="card-body p-0">
            <div class="p-4 border-bottom">
              <h2 class="h5 fw-bold mb-1">Lista obecności</h2>
              <p class="text-muted mb-0">
                Przegląd studentów przypisanych do sesji.
              </p>
            </div>

            <div class="table-responsive">
              <table class="table align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th class="ps-4">Uczestnik</th>
                    <th>Nr albumu</th>
                    <th class="pe-4">Obecność</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="record in attendance" :key="record.attendanceLogId">
                    <td class="ps-4 fw-medium">
                      {{ record.userName }} {{ record.userSurname }}
                    </td>
                    <td>
                      {{ record.studentAlbumIdNumber || '—' }}
                    </td>
                    <td class="pe-4">
                      <span
                        class="badge rounded-pill px-3 py-2"
                        :class="record.wasUserPresent ? 'text-bg-success' : 'text-bg-danger'"
                      >
                        {{ record.wasUserPresent ? 'Obecny' : 'Brak' }}
                      </span>
                    </td>
                  </tr>

                  <tr v-if="!attendance.length">
                    <td colspan="3" class="text-center py-5 text-muted">
                      Brak danych obecności.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </template>

      <div
        v-if="showScanner"
        class="modal fade show d-block"
        tabindex="-1"
        aria-modal="true"
        role="dialog"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 rounded-4 shadow-lg">
            <div class="modal-header border-0 pb-0">
              <div>
                <h2 class="h5 fw-bold mb-1">Skaner obecności</h2>
                <p class="text-muted mb-0 small">
                  Kod.
                </p>
              </div>
              <button
                type="button"
                class="btn-close"
                aria-label="Zamknij"
                @click="closeScanner"
              ></button>
            </div>

            <div class="modal-body text-center py-4">
              <div
                v-if="scannerUrl"
                class="d-inline-flex p-3 bg-white border rounded-4 shadow-sm"
              >
                <QrcodeVue :value="scannerUrl" :size="280" />
              </div>
            </div>

            <div class="modal-footer border-0 pt-0">
              <button
                type="button"
                class="btn btn-dark rounded-3 px-4"
                @click="closeScanner"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="showScanner"
        class="modal-backdrop fade show"
        @click="closeScanner"
      ></div>

      <div
        v-if="showDeviceModal"
        class="modal fade show d-block"
        tabindex="-1"
        aria-modal="true"
        role="dialog"
      >
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content border-0 rounded-4 shadow-lg">
            <div class="modal-header border-0 pb-0">
              <div>
                <h2 class="h5 fw-bold mb-1">Rejestracja urządzenia</h2>
                <p class="text-muted mb-0 small">
                  Kopiuj link rejestracyjny albo resetuj urządzenie studenta.
                </p>
              </div>
              <button
                type="button"
                class="btn-close"
                aria-label="Zamknij"
                @click="closeDeviceModal"
              ></button>
            </div>

            <div class="modal-body">
              <div class="table-responsive">
                <table class="table align-middle">
                  <thead class="table-light">
                    <tr>
                      <th>Student</th>
                      <th>Album</th>
                      <th>Urządzenie</th>
                      <th class="text-end">Akcja</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="device in deviceLinks" :key="device.studentId">
                      <td class="fw-medium">{{ device.name }}</td>
                      <td>{{ device.album || '—' }}</td>
                      <td>
                        <span
                          v-if="device.deviceName"
                          class="badge text-bg-success rounded-pill px-3 py-2"
                        >
                          {{ device.deviceName }}
                        </span>
                        <span
                          v-else
                          class="badge text-bg-secondary rounded-pill px-3 py-2"
                        >
                          Brak
                        </span>
                      </td>
                      <td class="text-end">
                        <button
                          v-if="device.deviceName"
                          type="button"
                          class="btn btn-sm btn-outline-danger rounded-3"
                          @click="resetDevice(device.studentId)"
                        >
                          Reset
                        </button>

                        <button
                          v-else
                          type="button"
                          class="btn btn-sm btn-outline-primary rounded-3"
                          @click="copyDeviceLink(device.studentId)"
                        >
                          Skopiuj link
                        </button>
                      </td>
                    </tr>

                    <tr v-if="!deviceLinks.length">
                      <td colspan="4" class="text-center py-4 text-muted">
                        Brak studentów do wyświetlenia.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="modal-footer border-0 pt-0">
              <button
                type="button"
                class="btn btn-dark rounded-3 px-4"
                @click="closeDeviceModal"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="showDeviceModal"
        class="modal-backdrop fade show"
        @click="closeDeviceModal"
      ></div>

      <div class="toast-container position-fixed top-0 end-0 p-3">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast show align-items-center border-0 text-white mb-2"
          :class="toast.type === 'success' ? 'bg-success' : 'bg-danger'"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <div class="d-flex">
            <div class="toast-body">
              {{ toast.message }}
            </div>
            <button
              type="button"
              class="btn-close btn-close-white me-2 m-auto"
              aria-label="Zamknij"
              @click="removeToast(toast.id)"
            ></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import QrcodeVue from 'qrcode.vue'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'
import type {
  CourseSession,
  CourseSessionAttendanceRecord,
} from '@/backend/AttendMeBackendClientBase'

type DeviceLink = {
  studentId: number
  name: string
  album?: number
  deviceName: string | null
}

type ToastType = 'success' | 'error'

type Toast = {
  id: number
  message: string
  type: ToastType
}

const route = useRoute()
const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')

const sessionId = Number(route.params.id)

const session = ref<CourseSession | null>(null)
const attendance = ref<CourseSessionAttendanceRecord[]>([])
const deviceLinks = ref<DeviceLink[]>([])

const loading = ref(false)
const error = ref<string | null>(null)

const showScanner = ref(false)
const scannerUrl = ref('')

const showDeviceModal = ref(false)

const toasts = ref<Toast[]>([])
let toastId = 0

onMounted(fetchData)

const sessionTitle = computed(() => {
  return session.value?.courseGroup?.course?.courseName || 'Szczegóły zajęć'
})

const presentCount = computed(() => {
  return attendance.value.filter((item) => item.wasUserPresent).length
})

const attendanceRate = computed(() => {
  if (!attendance.value.length) return 0
  return Math.round((presentCount.value / attendance.value.length) * 100)
})

function showToast(message: string, type: ToastType = 'success') {
  const id = toastId++
  toasts.value.push({ id, message, type })

  window.setTimeout(() => {
    removeToast(id)
  }, 3000)
}

function removeToast(id: number) {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

async function fetchData() {
  loading.value = true
  error.value = null

  try {
    session.value = await client.courseTeacherSessionGet(sessionId)
    attendance.value = await client.courseSessionAttendanceListGet(sessionId)
  } catch {
    error.value = 'Błąd pobierania danych'
  } finally {
    loading.value = false
  }
}

async function openScanner() {
  try {
    const token = await client.courseSessionAttendanceScannerTokenGet(sessionId)
    scannerUrl.value = `${window.location.origin}/teacher/mobile-scan/${token.token}`
    showScanner.value = true
  } catch {
    error.value = 'Nie udało się wygenerować tokenu'
  }
}

function closeScanner() {
  showScanner.value = false
  scannerUrl.value = ''
}

async function openDeviceModal() {
  showDeviceModal.value = true
  error.value = null

  try {
    const list = await client.courseSessionAttendanceListGet(sessionId)

    const albumMap = new Map<number, number | undefined>()

    list.forEach((item) => {
      if (item.attenderUserId) {
        albumMap.set(item.attenderUserId, item.studentAlbumIdNumber)
      }
    })

    const users = await Promise.all(
      Array.from(albumMap.keys()).map((id) => client.userGet(id)),
    )

    deviceLinks.value = users.map((user) => ({
      studentId: user.userId!,
      name: `${user.name ?? ''} ${user.surname ?? ''}`.trim(),
      album: albumMap.get(user.userId!),
      deviceName: user.deviceName ?? null,
    }))
  } catch {
    error.value = 'Błąd ładowania studentów'
  }
}

function closeDeviceModal() {
  showDeviceModal.value = false
}

async function copyDeviceLink(studentId: number) {
  try {
    const result = await client.userDeviceRegisterTokenGet(studentId)
    const link = `${window.location.origin}/student/device-register/${result.token}`

    await navigator.clipboard.writeText(link)
    showToast('Link skopiowany', 'success')
  } catch {
    showToast('Nie udało się wygenerować linku', 'error')
  }
}

async function resetDevice(studentId: number) {
  try {
    await client.userDeviceReset(studentId)
    await openDeviceModal()
    showToast('Urządzenie zresetowane', 'success')
  } catch {
    showToast('Nie udało się zresetować urządzenia', 'error')
  }
}

function formatDate(date?: string | Date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('pl-PL')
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
.info-tile {
  border: 1px solid rgba(0, 0, 0, 0.04);
}
</style>