<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-8 col-xl-7">
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div class="card-body p-4 p-md-5 text-center">
              <span class="badge text-bg-success rounded-pill px-3 py-2 mb-3">
                Urządzenie aktywne
              </span>

              <h1 class="h3 fw-bold mb-3">Urządzenie zostało zarejestrowane</h1>

              <p class="text-muted mb-4 mx-auto" style="max-width: 560px;">
                Możesz teraz przejść do kodu QR urządzenia albo wrócić do swojego panelu.
              </p>

              <div class="d-flex flex-column flex-sm-row justify-content-center gap-3">
                <button
                  type="button"
                  class="btn btn-dark btn-lg rounded-3 px-4"
                  @click="goScan"
                >
                  Pokaż QR urządzenia
                </button>

                <button
                  type="button"
                  class="btn btn-outline-primary btn-lg rounded-3 px-4"
                  @click="goDashboard"
                >
                  Otwórz pulpit
                </button>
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
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function goScan() {
  router.push('/student/device-qr')
}

function goDashboard() {
  if (!auth.user) {
    router.push('/login')
    return
  }

  if (auth.user.teacherId || (auth.user as any).isTeacher) {
    router.push('/teacher')
    return
  }

  router.push('/student')
}
</script>

<style scoped>
.status-strip {
  height: 6px;
  background: linear-gradient(90deg, #198754 0%, #212529 100%);
}
</style>