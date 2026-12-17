import { reactive } from 'vue'
import { http } from '@/api/http'

export const auth = reactive({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
})

export async function login(email, password) {
  const res = await http('/auth/login', { method: 'POST', body: { email, password }, auth: false })
  auth.token = res.data.token
  auth.user = res.data.user
  localStorage.setItem('token', auth.token)
  localStorage.setItem('user', JSON.stringify(auth.user))
}

export async function logout() {
  try { await http('/auth/logout', { method: 'POST' }) } catch { /* token déjà invalide */ }
  auth.token = null
  auth.user = null
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}