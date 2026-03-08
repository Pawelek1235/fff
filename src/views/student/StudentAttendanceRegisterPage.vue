<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div class="card-body p-4 p-md-5 text-center">
              <div class="mb-4">
                <p class="text-uppercase text-muted small fw-semibold mb-2">
                  Rejestracja obecności
                </p>
                <h1 class="h3 fw-bold mb-2">Skan zakończony</h1>
                <p class="text-muted mb-0">
                  System próbuje zapisać Twoją obecność na zajęciach.
                </p>
              </div>

              <div v-if="loading" class="py-4">
                <div class="spinner-border mb-3" role="status" aria-hidden="true"></div>
                <p class="text-muted mb-0">Trwa rejestrowanie obecności…</p>
              </div>

              <div v-else-if="success" class="py-3">
                <div class="display-4 mb-3">✅</div>
                <div class="alert alert-success rounded-4 mb-0">
                  Zarejestrowano obecność
                </div>
              </div>

              <div v-else-if="error" class="py-3">
                <div class="display-4 mb-3">⚠️</div>
                <div class="alert alert-danger rounded-4 mb-0">
                  {{ error }}
                </div>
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
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'

const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')
const route = useRoute()

const loading = ref(true)
const success = ref(false)
const error = ref<string | null>(null)

onMounted(async () => {
  const token = route.params.token as string

  if (!token) {
    loading.value = false
    error.value = 'Brak tokena'
    return
  }

  try {
    await client.courseSessionAttendanceRegister(token)
    success.value = true
  } catch {
    error.value = 'Nie udało się zarejestrować obecności'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.status-strip {
  height: 6px;
  background: linear-gradient(90deg, #0d6efd 0%, #212529 100%);
}
</style>