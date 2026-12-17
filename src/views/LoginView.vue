<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/stores/auth'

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
    router.push('/students')
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else error.value = e.message // 401 : Identifiants invalides
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card" style="max-width: 380px; margin: 3rem auto">
    <h2>Connexion</h2>
    <form @submit.prevent="submit" style="display: grid; gap: .75rem">
      <div>
        <input v-model="email" type="email" placeholder="Email" style="width: 100%; box-sizing: border-box" />
        <div v-if="errors.email" class="error">{{ errors.email[0] }}</div>
      </div>
      <div>
        <input v-model="password" type="password" placeholder="Mot de passe" style="width: 100%; box-sizing: border-box" />
        <div v-if="errors.password" class="error">{{ errors.password[0] }}</div>
      </div>
      <div v-if="error" class="error">{{ error }}</div>
      <button :disabled="loading">{{ loading ? 'Connexion…' : 'Se connecter' }}</button>
    </form>
  </div>
</template>