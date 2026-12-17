<script setup>
import { useRouter } from 'vue-router'
import { auth, logout } from '@/stores/auth'

const router = useRouter()

async function onLogout() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <header v-if="auth.token" class="nav">
    <strong>École</strong>
    <RouterLink to="/students">Étudiants</RouterLink>
    <span class="spacer"></span>
    <span>{{ auth.user?.name }}</span>
    <button @click="onLogout">Déconnexion</button>
  </header>
  <main class="page">
    <RouterView />
  </main>
</template>

<style>
body { font-family: system-ui, sans-serif; margin: 0; background: #f4f5f7; color: #222; }
.nav { display: flex; gap: 1rem; align-items: center; padding: .75rem 1.5rem; background: #1f2937; color: #fff; }
.nav a { color: #cbd5e1; text-decoration: none; }
.nav a.router-link-active { color: #fff; font-weight: 600; }
.spacer { flex: 1; }
.page { max-width: 900px; margin: 1.5rem auto; padding: 0 1rem; }
.card { background: #fff; padding: 1.25rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.1); margin-bottom: 1rem; }
input { padding: .5rem; border: 1px solid #cbd5e1; border-radius: 6px; }
button { padding: .5rem .9rem; border: 0; border-radius: 6px; background: #2563eb; color: #fff; cursor: pointer; }
button.danger { background: #dc2626; }
button:disabled { opacity: .5; cursor: not-allowed; }
.error { color: #dc2626; font-size: .875rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #e5e7eb; }
.row { display: flex; gap: .5rem; flex-wrap: wrap; align-items: flex-start; }
</style>