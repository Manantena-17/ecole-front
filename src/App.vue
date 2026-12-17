<script setup>
import { useRouter } from 'vue-router'
import { auth, logout } from '@/stores/auth'
import { initials } from '@/utils'
import Icon from '@/components/Icon.vue'
import UiHost from '@/components/UiHost.vue'

const router = useRouter()

async function onLogout() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <div v-if="auth.token" class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="logo"><Icon name="cap" :size="20" /></div>
        <span>École Pro</span>
      </div>

      <div class="nav-label">Menu</div>
      <nav class="nav">
        <RouterLink to="/"><Icon name="home" /><span>Tableau de bord</span></RouterLink>
        <RouterLink to="/students"><Icon name="users" /><span>Étudiants</span></RouterLink>
        <RouterLink to="/courses"><Icon name="book" /><span>Cours</span></RouterLink>
        <RouterLink to="/instructors"><Icon name="award" /><span>Formateurs</span></RouterLink>
        <RouterLink to="/enrollments"><Icon name="clipboard" /><span>Inscriptions</span></RouterLink>
      </nav>

      <div class="user">
        <div class="avatar">{{ initials(auth.user?.name) }}</div>
        <div class="user-info">
          <strong>{{ auth.user?.name }}</strong>
          <small>{{ auth.user?.email }}</small>
        </div>
        <button class="icon-btn light" title="Déconnexion" @click="onLogout"><Icon name="logout" /></button>
      </div>
    </aside>

    <main class="content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>

  <RouterView v-else />
  <UiHost />
</template>