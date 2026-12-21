<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import Pagination from '@/components/Pagination.vue'

const formateurs = ref([])
const meta = ref(null)
const page = ref(1)

const form = ref({ name: '', email: '', specialty: '' })
const erreurs = ref({})
const message = ref('')
const erreur = ref('')

async function charger() {
  try {
    const rep = await http('/instructors?page=' + page.value + '&per_page=10')
    formateurs.value = rep.data
    meta.value = rep.meta
  } catch (e) {
    erreur.value = e.message
  }
}

function changerPage(p) {
  page.value = p
  charger()
}

async function ajouter() {
  erreurs.value = {}
  message.value = ''
  erreur.value = ''
  try {
    await http('/instructors', { method: 'POST', body: form.value })
    message.value = 'Formateur ajouté.'
    form.value = { name: '', email: '', specialty: '' }
    page.value = 1
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreur.value = e.message
  }
}

onMounted(charger)
</script>

<template>
  <h1>Formateurs</h1>

  <div v-if="message" class="ok">{{ message }}</div>
  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <form @submit.prevent="ajouter">
    <fieldset>
      <legend>Ajouter un formateur</legend>
      <div class="ligne">
        <div class="champ large">
          <label>Nom</label>
          <input v-model="form.name" />
          <span v-if="erreurs.name" class="champ-erreur">{{ erreurs.name[0] }}</span>
        </div>
        <div class="champ large">
          <label>Email</label>
          <input v-model="form.email" />
          <span v-if="erreurs.email" class="champ-erreur">{{ erreurs.email[0] }}</span>
        </div>
        <div class="champ large">
          <label>Spécialité</label>
          <input v-model="form.specialty" />
          <span v-if="erreurs.specialty" class="champ-erreur">{{ erreurs.specialty[0] }}</span>
        </div>
      </div>
      <button class="principal">Ajouter</button>
    </fieldset>
  </form>

  <table>
    <thead><tr><th>ID</th><th>Nom</th><th>Email</th><th>Spécialité</th></tr></thead>
    <tbody>
      <tr v-for="f in formateurs" :key="f.id">
        <td>{{ f.id }}</td>
        <td>{{ f.name }}</td>
        <td>{{ f.email }}</td>
        <td>{{ f.specialty }}</td>
      </tr>
      <tr v-if="formateurs.length === 0"><td colspan="4">Aucun formateur.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />
</template>