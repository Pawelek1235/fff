<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-7 col-xl-6">
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div class="card-body p-4 p-md-5">
              <div class="text-center mb-4">
                <span class="badge text-bg-primary rounded-pill px-3 py-2 mb-3">
                  Rejestracja urządzenia
                </span>
                <h1 class="h3 fw-bold mb-2">Dodaj urządzenie studenta</h1>
                <p class="text-muted mb-0">
                  Uzupełnij dane, aby przypisać urządzenie do studenta i zapisać lokalny token.
                </p>
              </div>

              <form class="row g-3" @submit.prevent="register">
                <div class="col-12">
                  <label for="deviceName" class="form-label fw-semibold">
                    Nazwa urządzenia
                  </label>
                  <input
                    id="deviceName"
                    v-model.trim="deviceName"
                    type="text"
                    class="form-control form-control-lg rounded-3"
                    required
                  />
                </div>

                <div class="col-md-6">
                  <label for="firstName" class="form-label fw-semibold">
                    Imię
                  </label>
                  <input
                    id="firstName"
                    v-model.trim="firstName"
                    type="text"
                    class="form-control form-control-lg rounded-3"
                    required
                  />
                </div>

                <div class="col-md-6">
                  <label for="lastName" class="form-label fw-semibold">
                    Nazwisko
                  </label>
                  <input
                    id="lastName"
                    v-model.trim="lastName"
                    type="text"
                    class="form-control form-control-lg rounded-3"
                    required
                  />
                </div>

                <div class="col-12">
                  <label for="albumNumber" class="form-label fw-semibold">
                    Numer albumu
                  </label>
                  <input
                    id="albumNumber"
                    v-model.number="albumNumber"
                    type="number"
                    class="form-control form-control-lg rounded-3"
                    required
                  />
                </div>

                <div v-if="error" class="col-12">
                  <div class="alert alert-danger rounded-4 mb-0">
                    {{ error }}
                  </div>
                </div>

                <div v-if="success" class="col-12">
                  <div class="alert alert-success rounded-4 mb-0">
                    Urządzenie zostało zarejestrowane.
                  </div>
                </div>

                <div class="col-12 d-grid mt-2">
                  <button
                    type="submit"
                    class="btn btn-dark btn-lg rounded-3"
                    :disabled="loading"
                  >
                    <span
                      v-if="loading"
                      class="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    ></span>
                    {{ loading ? 'Rejestrowanie...' : 'Zarejestruj' }}
                  </button>
                </div>
              </form>
            </div>

            <div class="status-strip"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AttendMeBackendClient } from '@/backend/AttendMeBackendClient'

const router = useRouter()
const route = useRoute()
const client = new AttendMeBackendClient('https://attendme-backend.runasp.net')

const token = route.params.token as string | undefined

const deviceName = ref('')
const firstName = ref('')
const lastName = ref('')
const albumNumber = ref<number | null>(null)

const loading = ref(false)
const error = ref<string | null>(null)
const success = ref(false)

async function register() {
  loading.value = true
  error.value = null
  success.value = false

  try {
    if (!token) {
      throw new Error('Brak tokena w URL')
    }

    if (!albumNumber.value) {
      throw new Error('Numer albumu jest wymagany')
    }

    const result = await client.userDeviceRegisterWithToken(token, {
      deviceName: deviceName.value,
      studentName: firstName.value,
      studentSurname: lastName.value,
      albumIdNumber: albumNumber.value,
    })

    if (!result?.token) {
      throw new Error('Backend nie zwrócił tokena urządzenia')
    }

    localStorage.setItem('deviceToken', result.token)
    success.value = true

    router.push('/student-home')
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Błąd rejestracji urządzenia'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.status-strip {
  height: 6px;
  background: linear-gradient(90deg, #0d6efd 0%, #212529 100%);
}
</style>