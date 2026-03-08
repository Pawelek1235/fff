import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import LoginPage from '@/views/auth/LoginPage.vue'

import StudentDashboardPage from '@/views/student/StudentDashboardPage.vue'
import StudentSessionPage from '@/views/student/StudentSessionPage.vue'
import StudentAttendanceRegisterPage from '@/views/student/StudentAttendanceRegisterPage.vue'
import StudentDeviceHomePage from '@/views/student/StudentDeviceHomePage.vue'
import StudentDeviceQrPage from '@/views/student/StudentDeviceQrPage.vue'
import StudentDeviceRegisterPage from '@/views/student/StudentDeviceRegisterPage.vue'
import StudentSessionQrPage from '@/views/student/StudentSessionQrPage.vue'

import TeacherDashboardPage from '@/views/teacher/TeacherDashboardPage.vue'
import TeacherSessionPage from '@/views/teacher/TeacherSessionPage.vue'
import TeacherMobileScanPage from '@/views/teacher/TeacherMobileScanPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      component: LoginPage,
      meta: { public: true },
    },

    {
      path: '/student/device-register/:token',
      component: StudentDeviceRegisterPage,
      meta: { public: true },
      props: true,
    },

    {
      path: '/student-home',
      name: 'StudentHome',
      component: StudentDeviceHomePage,
      meta: { deviceOnly: true },
    },
    {
      path: '/student/device-qr',
      component: StudentDeviceQrPage,
      meta: { deviceOnly: true },
    },

    {
      path: '/teacher',
      component: TeacherDashboardPage,
      meta: { role: 'teacher' },
    },
    {
      path: '/teacher/session/:id',
      component: TeacherSessionPage,
      meta: { role: 'teacher' },
      props: true,
    },
    {
      path: '/teacher/mobile-scan/:token',
      component: TeacherMobileScanPage,
      meta: { public: true },
      props: true,
    },

    {
      path: '/student',
      component: StudentDashboardPage,
      meta: { role: 'student' },
    },
    {
      path: '/student/session/:id',
      component: StudentSessionPage,
      meta: { role: 'student' },
      props: true,
    },
    {
      path: '/student/scan/:token',
      component: StudentAttendanceRegisterPage,
      meta: { role: 'student' },
      props: true,
    },
    {
      path: '/student/qr/:token',
      component: StudentSessionQrPage,
      meta: { role: 'student' },
      props: true,
    },

    {
      path: '/:pathMatch(.*)*',
      redirect: '/login',
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (!auth.initialized) {
    await auth.loginFromStorage()
  }

  if (to.meta.public) return true

  if (to.meta.deviceOnly) {
    const deviceToken = localStorage.getItem('deviceToken')
    return deviceToken ? true : '/login'
  }

  if (!auth.user) return '/login'

  if (to.meta.role === 'teacher' && !auth.isTeacher) {
    return auth.isStudent ? '/student' : '/login'
  }

  if (to.meta.role === 'student' && !auth.isStudent) {
    return auth.isTeacher ? '/teacher' : '/login'
  }

  if (to.path === '/login') {
    if (auth.isTeacher) return '/teacher'
    if (auth.isStudent) return '/student'
  }

  return true
})

export default router