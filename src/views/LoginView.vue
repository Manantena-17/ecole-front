<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/stores/auth'

const router = useRouter()
const email = ref('')
const password = ref('')
const erreur = ref('')
const erreurs = ref({})

async function connexion() {
  erreur.value = ''
  erreurs.value = {}
  try {
    await login(email.value, password.value)
    router.push('/')
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreur.value = e.message
  }
}
</script>

<template>
  <div class="connexion">
    <h1>Gestion de l'école de formation</h1>
    <form class="bloc" @submit.prevent="connexion">
      <h2>Connexion</h2>
      <div v-if="erreur" class="erreur">{{ erreur }}</div>

      <div class="champ" style="margin-bottom: 10px">
        <label>Email</label>
        <input v-model="email" type="email" />
        <span v-if="erreurs.email" class="champ-erreur">{{ erreurs.email[0] }}</span>
      </div>
      <div class="champ" style="margin-bottom: 12px">
        <label>Mot de passe</label>
        <input v-model="password" type="password" />
        <span v-if="erreurs.password" class="champ-erreur">{{ erreurs.password[0] }}</span>
      </div>

      <button class="principal">Se connecter</button>
    </form>
  </div>
</template>