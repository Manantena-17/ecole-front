<script setup>
import { useRouter } from 'vue-router'
import { auth, logout } from '@/stores/auth'

const router = useRouter()

async function deconnexion() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <div class="page">
    <header v-if="auth.token" class="entete">
      <span class="titre">Gestion de l'école</span>
      <nav>
        <RouterLink to="/">Accueil</RouterLink>
        <RouterLink to="/students">Étudiants</RouterLink>
        <RouterLink to="/courses">Cours</RouterLink>
        <RouterLink to="/instructors">Formateurs</RouterLink>
        <RouterLink to="/enrollments">Inscriptions</RouterLink>
      </nav>
      <span class="espace"></span>
      <span>{{ auth.user?.name }}</span>
      <button @click="deconnexion">Déconnexion</button>
    </header>

    <main class="conteneur">
      <RouterView />
    </main>

    <footer class="pied">
      Technologies pour les applications client-serveur — L3 Informatique 2026–2027
    </footer>
  </div>
</template>