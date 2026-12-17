<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/stores/auth'
import Icon from '@/components/Icon.vue'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const errors = ref({})
const loading = ref(false)

async function submit() {
  error.value = ''
  errors.value = {}
  loading.value = true
  try {
    await login(email.value, password.value)
    router.push('/')
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <section class="login-hero">
      <div class="logo"><Icon name="cap" :size="28" /></div>
      <h1>École de Formation en ligne</h1>
      <p>Gérez vos étudiants, formateurs, cours et inscriptions depuis une seule interface.</p>
      <ul>
        <li><Icon name="check" :size="18" /> Suivi des inscriptions et des paiements</li>
        <li><Icon name="check" :size="18" /> Descriptions de cours générées par IA</li>
        <li><Icon name="check" :size="18" /> API REST sécurisée par token</li>
      </ul>
    </section>

    <section class="login-panel">
      <form class="login-form" @submit.prevent="submit">
        <h2>Connexion</h2>
        <p class="sub">Entrez vos identifiants pour accéder au tableau de bord.</p>

        <div v-if="error" class="alert">{{ error }}</div>

        <div class="field">
          <label>Email</label>
          <input v-model="email" type="email" placeholder="admin@ecole.test" autocomplete="username" />
          <span v-if="errors.email" class="err">{{ errors.email[0] }}</span>
        </div>
        <div class="field">
          <label>Mot de passe</label>
          <input v-model="password" type="password" placeholder="••••••••" autocomplete="current-password" />
          <span v-if="errors.password" class="err">{{ errors.password[0] }}</span>
        </div>

        <button class="btn" style="width: 100%" :disabled="loading">
          {{ loading ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>
    </section>
  </div>
</template>