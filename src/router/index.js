import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '@/stores/auth'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
import StudentsView from '@/views/StudentsView.vue'
import CoursesView from '@/views/CoursesView.vue'
import InstructorsView from '@/views/InstructorsView.vue'
import EnrollmentsView from '@/views/EnrollmentsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView },
    { path: '/', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/students', component: StudentsView, meta: { requiresAuth: true } },
    { path: '/courses', component: CoursesView, meta: { requiresAuth: true } },
    { path: '/instructors', component: InstructorsView, meta: { requiresAuth: true } },
    { path: '/enrollments', component: EnrollmentsView, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !auth.token) return '/login'
  if (to.path === '/login' && auth.token) return '/'
})

export default router