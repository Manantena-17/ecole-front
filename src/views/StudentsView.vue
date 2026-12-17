<script setup>
import { ref, onMounted, watch } from 'vue'
import { http } from '@/api/http'

const students = ref([])
const meta = ref({ total: 0, current_page: 1, last_page: 1 })
const page = ref(1)
const search = ref('')
const form = ref({ name: '', email: '', phone: '' })
const errors = ref({})
const error = ref('')
const loading = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const q = new URLSearchParams({ page: page.value, per_page: 10 })
    if (search.value) q.set('name', search.value)
    const res = await http(`/students?${q}`)
    students.value = res.data
    meta.value = res.meta
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function create() {
  errors.value = {}
  error.value = ''
  try {
    await http('/students', { method: 'POST', body: form.value })
    form.value = { name: '', email: '', phone: '' }
    page.value = 1
    await load()
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else error.value = e.message
  }
}

async function remove(s) {
  if (!confirm(`Supprimer ${s.name} ?`)) return
  try {
    await http(`/students/${s.id}`, { method: 'DELETE' })
    if (students.value.length === 1 && page.value > 1) page.value--
    await load()
  } catch (e) {
    error.value = e.message
  }
}

watch(search, () => { page.value = 1; load() })
onMounted(load)
</script>

<template>
  <h2>Étudiants</h2>

  <form class="card row" @submit.prevent="create">
    <div>
      <input v-model="form.name" placeholder="Nom" />
      <div v-if="errors.name" class="error">{{ errors.name[0] }}</div>
    </div>
    <div>
      <input v-model="form.email" placeholder="Email" />
      <div v-if="errors.email" class="error">{{ errors.email[0] }}</div>
    </div>
    <div>
      <input v-model="form.phone" placeholder="Téléphone" />
      <div v-if="errors.phone" class="error">{{ errors.phone[0] }}</div>
    </div>
    <button>Ajouter</button>
  </form>

  <div class="card">
    <input v-model="search" placeholder="Rechercher par nom…" style="margin-bottom: .75rem" />
    <div v-if="error" class="error">{{ error }}</div>

    <table>
      <thead>
        <tr><th>ID</th><th>Nom</th><th>Email</th><th>Téléphone</th><th></th></tr>
      </thead>
      <tbody>
        <tr v-for="s in students" :key="s.id">
          <td>{{ s.id }}</td>
          <td>{{ s.name }}</td>
          <td>{{ s.email }}</td>
          <td>{{ s.phone || '—' }}</td>
          <td><button class="danger" @click="remove(s)">Supprimer</button></td>
        </tr>
        <tr v-if="!loading && students.length === 0">
          <td colspan="5">Aucun étudiant.</td>
        </tr>
      </tbody>
    </table>

    <div class="row" style="margin-top: .75rem; align-items: center">
      <button :disabled="page <= 1" @click="page--; load()">Précédent</button>
      <span>Page {{ meta.current_page }} / {{ meta.last_page }} ({{ meta.total }} étudiants)</span>
      <button :disabled="page >= meta.last_page" @click="page++; load()">Suivant</button>
    </div>
  </div>
</template>