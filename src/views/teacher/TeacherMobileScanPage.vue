<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-4">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-8 col-xl-6">
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div class="card-body p-4 p-md-5 text-center">
              <p class="text-uppercase text-muted small fw-semibold mb-2">
                Mobilny skaner
              </p>

              <h1 class="h3 fw-bold mb-3">Skanowanie studentów</h1>

              <p class="text-muted mb-4">
                Skieruj kamerę na kod QR studenta, aby zarejestrować obecność.
              </p>

              <div class="reader-shell rounded-4 border bg-white shadow-sm p-3 mb-4">
                <div id="reader"></div>
              </div>

              <div
                v-if="statusMessage"
                class="alert rounded-4"
                :class="statusType === 'success' ? 'alert-success' : 'alert-danger'"
              >
                {{ statusMessage }}
              </div>

              <div class="small text-muted">
                Do działania wymagany jest dostęp do kamery.
              </div>
            </div>

            <div class="status-strip"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Html5Qrcode } from 'html5-qrcode'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'

const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')

const statusMessage = ref('')
const statusType = ref<'success' | 'error'>('success')

let scanner: Html5Qrcode | null = null
let isProcessing = false

onMounted(async () => {
  scanner = new Html5Qrcode('reader')

  try {
    await scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: 250 },
      async (decodedText: string) => {
        if (isProcessing) return
        isProcessing = true

        try {
          await client.courseSessionAttendanceRegister(decodedText)
          statusType.value = 'success'
          statusMessage.value = 'Obecność została zarejestrowana.'
        } catch {
          statusType.value = 'error'
          statusMessage.value = 'Błąd rejestracji.'
        } finally {
          window.setTimeout(() => {
            isProcessing = false
          }, 1200)
        }
      },
      () => {},
    )
  } catch {
    statusType.value = 'error'
    statusMessage.value = 'Brak dostępu do kamery.'
  }
})

onBeforeUnmount(async () => {
  if (scanner) {
    try {
      await scanner.stop()
    } catch {
      // ignoruj błąd zatrzymania
    }
    scanner = null
  }
})
</script>

<style scoped>
.reader-shell {
  min-height: 340px;
}

#reader {
  width: 100%;
  overflow: hidden;
  border-radius: 1rem;
}

.status-strip {
  height: 6px;
  background: linear-gradient(90deg, #212529 0%, #0d6efd 100%);
}
</style>