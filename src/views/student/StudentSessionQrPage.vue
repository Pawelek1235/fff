<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-md-9 col-lg-7">
          <div class="card border-0 shadow-sm rounded-4">
            <div class="card-body p-4 p-md-5 text-center">
              <p class="text-uppercase text-muted small fw-semibold mb-2">
                Kod do obecności
              </p>

              <h1 class="h3 fw-bold mb-3">QR skanera</h1>

              <p class="text-muted mb-4">
                Ten ekran odświeża kod automatycznie, aby można było zeskanować obecność.
              </p>

              <div
                v-if="qrValue"
                class="bg-white border rounded-4 d-inline-flex p-3 shadow-sm mb-4"
              >
                <QrcodeVue :value="qrValue" :size="280" />
              </div>

              <div v-if="error" class="alert alert-danger rounded-4 text-start mb-4">
                {{ error }}
              </div>

              <button
                type="button"
                class="btn btn-outline-secondary rounded-3 px-4"
                @click="goBack"
              >
                Wróć
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QrcodeVue from 'qrcode.vue'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'

const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')
const route = useRoute()
const router = useRouter()

const sessionId = Number(route.params.token)
const qrValue = ref<string | null>(null)
const error = ref<string | null>(null)

let interval: number | undefined

async function loadQr() {
  try {
    const result = await client.courseSessionAttendanceScannerTokenGet(sessionId)
    qrValue.value = `${window.location.origin}/student/scan/${result.token}`
    error.value = null
  } catch {
    error.value = 'Brak dostępu do generowania QR'
  }
}

function goBack() {
  router.back()
}

onMounted(() => {
  loadQr()
  interval = window.setInterval(loadQr, 2000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>