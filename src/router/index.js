import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '@/stores/auth'
import LoginView from '@/views/LoginView.vue'
import AccueilView from '@/views/AccueilView.vue'
import StudentsView from '@/views/StudentsView.vue'
import CoursesView from '@/views/CoursesView.vue'
import InstructorsView from '@/views/InstructorsView.vue'
import EnrollmentsView from '@/views/EnrollmentsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView },
    { path: '/', component: AccueilView, meta: { connecte: true } },
    { path: '/students', component: StudentsView, meta: { connecte: true } },
    { path: '/courses', component: CoursesView, meta: { connecte: true } },
    { path: '/instructors', component: InstructorsView, meta: { connecte: true } },
    { path: '/enrollments', component: EnrollmentsView, meta: { connecte: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  if (to.meta.connecte && !auth.token) return '/login'
  if (to.path === '/login' && auth.token) return '/'
})

export default router