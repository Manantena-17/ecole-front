<script setup>
import { useRouter } from 'vue-router'
import { auth, logout } from '@/stores/auth'
import Icon from '@/components/Icon.vue'

const router = useRouter()

function initiales(nom = '') {
  return nom.split(' ').filter(Boolean).slice(0, 2).map((m) => m[0].toUpperCase()).join('') || '?'
}

async function deconnexion() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <div v-if="auth.token" class="coque">
    <aside class="menu">
      <div class="logo-bloc">
        <div class="logo"><Icon nom="cap" :taille="22" /></div>
        <div>
          <strong>ÉCOLE FORMATION</strong>
          <small>ADMINISTRATEUR</small>
        </div>
      </div>

      <p class="menu-titre">Principal</p>
      <RouterLink to="/"><Icon nom="dashboard" /><span>Dashboard</span></RouterLink>

      <p class="menu-titre">Gestion</p>
      <RouterLink to="/students"><Icon nom="users" /><span>Étudiants</span></RouterLink>
      <RouterLink to="/instructors"><Icon nom="award" /><span>Formateurs</span></RouterLink>
      <RouterLink to="/courses"><Icon nom="book" /><span>Cours</span></RouterLink>

      <p class="menu-titre">Suivi</p>
      <RouterLink to="/enrollments"><Icon nom="clipboard" /><span>Inscriptions</span></RouterLink>
    </aside>

    <div class="droite">
      <header class="haut">
        <strong>École de Formation en ligne</strong>
        <span class="pastille">2026-2027</span>
        <span class="espace"></span>
        <div class="utilisateur">
          <div class="avatar">{{ initiales(auth.user?.name) }}</div>
          <span class="nom-utilisateur">{{ auth.user?.name }}</span>
          <button class="deconnexion" @click="deconnexion"><Icon nom="logout" :taille="16" /> Déconnexion</button>
        </div>
      </header>

      <main class="contenu">
        <RouterView />
      </main>

      <footer class="pied">
        Technologies pour les applications client-serveur — L3 Informatique 2026–2027
      </footer>
    </div>
  </div>

  <RouterView v-else />
</template>