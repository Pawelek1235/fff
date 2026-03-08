<template>
  <div class="login-page min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-md-9 col-lg-6 col-xl-5">
          <div class="card border-0 shadow-lg login-card overflow-hidden">
            <div class="card-body p-4 p-md-5">
              <div class="text-center mb-4">
                <span class="badge rounded-pill text-bg-dark px-3 py-2 mb-3">
                  AttendMe
                </span>
                <h1 class="h3 fw-bold mb-2">Witaj ponownie</h1>
                <p class="text-muted mb-0">
                  Zaloguj się, aby przejść do swojego panelu.
                </p>
              </div>

              <form @submit.prevent="handleLogin" class="d-grid gap-3">
                <div>
                  <label for="login" class="form-label fw-semibold">Login</label>
                  <input
                    id="login"
                    v-model.trim="form.login"
                    type="text"
                    class="form-control form-control-lg"
                    autocomplete="username"
                    placeholder="Wpisz login"
                    :disabled="auth.loading"
                  />
                </div>

                <div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <label for="password" class="form-label fw-semibold mb-0">Hasło</label>
                  </div>
                  <input
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="form-control form-control-lg"
                    autocomplete="current-password"
                    placeholder="Wpisz hasło"
                    :disabled="auth.loading"
                  />
                </div>

                <div
                  v-if="auth.error"
                  class="alert alert-danger mb-0 py-2 px-3"
                  role="alert"
                >
                  {{ auth.error }}
                </div>

                <button
                  type="submit"
                  class="btn btn-dark btn-lg w-100 d-flex align-items-center justify-content-center"
                  :disabled="isSubmitDisabled"
                >
                  <span
                    v-if="auth.loading"
                    class="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  ></span>

                  {{ auth.loading ? 'Logowanie...' : 'Zaloguj się' }}
                </button>
              </form>

              <div class="mt-4 pt-3 border-top text-center">
                <small class="text-muted">
                  Po zalogowaniu zostaniesz automatycznie przekierowany do odpowiedniego panelu.
                </small>
              </div>
            </div>

            <div class="login-accent"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const form = reactive({
  login: '',
  password: '',
})

const isSubmitDisabled = computed(() => {
  return auth.loading || !form.login.trim() || !form.password
})

async function redirectAfterLogin() {
  const redirect = typeof route.query.redirect === 'string'
    ? route.query.redirect
    : undefined

  if (redirect) {
    await router.push(redirect)
    return
  }

  if (auth.user?.teacherId) {
    await router.push('/teacher')
    return
  }

  if (auth.user?.studentId) {
    await router.push('/student')
  }
}

async function handleLogin() {
  if (isSubmitDisabled.value) return

  try {
    await auth.login(form.login.trim(), form.password)
    await redirectAfterLogin()
  } catch {
    // błąd jest obsługiwany w store przez auth.error
  }
}
</script>

<style scoped>
.login-page {
  background:
    radial-gradient(circle at top left, rgba(13, 110, 253, 0.12), transparent 30%),
    radial-gradient(circle at bottom right, rgba(33, 37, 41, 0.12), transparent 35%),
    #f8f9fa;
}

.login-card {
  position: relative;
  border-radius: 1.5rem;
}

.login-accent {
  height: 6px;
  background: linear-gradient(90deg, #212529 0%, #6c757d 100%);
}

.form-control {
  border-radius: 0.9rem;
}

.btn {
  border-radius: 0.9rem;
}

.alert {
  border-radius: 0.9rem;
}
</style>