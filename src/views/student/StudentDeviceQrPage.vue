<template>
  <div class="bg-light min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="card border-0 shadow-sm rounded-4">
            <div class="card-body p-4 p-md-5 text-center">
              <p class="text-uppercase text-muted small fw-semibold mb-2">
                QR urządzenia
              </p>

              <h1 class="h3 fw-bold mb-3">Twój kod urządzenia</h1>

              <p class="text-muted mb-4">
                Ten kod identyfikuje urządzenie zapisane do konta studenta.
              </p>

              <div
                v-if="qrValue"
                class="bg-white border rounded-4 d-inline-flex p-3 shadow-sm mb-4"
              >
                <QrcodeVue :value="qrValue" :size="260" />
              </div>

              <div
                v-else
                class="alert alert-warning rounded-4 text-start mb-4"
              >
                Nie znaleziono zapisanego tokena urządzenia.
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
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import QrcodeVue from 'qrcode.vue'

const router = useRouter()
const qrValue = ref<string | null>(null)

onMounted(() => {
  const deviceToken = localStorage.getItem('deviceToken')
  qrValue.value = deviceToken || null
})

function goBack() {
  router.push('/student-home')
}
</script>