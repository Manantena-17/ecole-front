<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import { formatDate } from '@/utils'
import Pagination from '@/components/Pagination.vue'

const etudiants = ref([])
const meta = ref(null)
const page = ref(1)
const recherche = ref('')

const form = ref({ name: '', email: '', phone: '' })
const idEnCours = ref(null) // null = ajout, sinon modification
const erreurs = ref({})
const message = ref('')
const erreur = ref('')

async function charger() {
  try {
    const params = new URLSearchParams({ page: page.value, per_page: 10 })
    if (recherche.value) params.set('name', recherche.value)
    const rep = await http('/students?' + params)
    etudiants.value = rep.data
    meta.value = rep.meta
  } catch (e) {
    erreur.value = e.message
  }
}

function rechercher() {
  page.value = 1
  charger()
}

function changerPage(p) {
  page.value = p
  charger()
}

function vider() {
  form.value = { name: '', email: '', phone: '' }
  idEnCours.value = null
  erreurs.value = {}
}

function modifier(e) {
  idEnCours.value = e.id
  form.value = { name: e.name, email: e.email, phone: e.phone || '' }
  erreurs.value = {}
  message.value = ''
}

async function enregistrer() {
  erreurs.value = {}
  message.value = ''
  erreur.value = ''
  const body = { ...form.value, phone: form.value.phone || null }
  try {
    if (idEnCours.value) {
      await http('/students/' + idEnCours.value, { method: 'PUT', body })
      message.value = 'Étudiant modifié.'
    } else {
      await http('/students', { method: 'POST', body })
      message.value = 'Étudiant ajouté.'
      page.value = 1
    }
    vider()
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreur.value = e.message
  }
}

async function supprimer(e) {
  if (!confirm('Supprimer ' + e.name + ' ?')) return
  message.value = ''
  erreur.value = ''
  try {
    await http('/students/' + e.id, { method: 'DELETE' })
    message.value = 'Étudiant supprimé.'
    if (etudiants.value.length === 1 && page.value > 1) page.value--
    charger()
  } catch (err) {
    erreur.value = err.message
  }
}

onMounted(charger)
</script>

<template>
  <h1>Étudiants</h1>

  <div v-if="message" class="ok">{{ message }}</div>
  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <form @submit.prevent="enregistrer">
    <fieldset>
      <legend>{{ idEnCours ? 'Modifier un étudiant' : 'Ajouter un étudiant' }}</legend>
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
          <label>Téléphone</label>
          <input v-model="form.phone" />
          <span v-if="erreurs.phone" class="champ-erreur">{{ erreurs.phone[0] }}</span>
        </div>
      </div>
      <button class="principal">{{ idEnCours ? 'Enregistrer' : 'Ajouter' }}</button>
      <button v-if="idEnCours" type="button" @click="vider">Annuler</button>
    </fieldset>
  </form>

  <form class="barre" @submit.prevent="rechercher">
    <label>Rechercher par nom :</label>
    <input v-model="recherche" />
    <button>Rechercher</button>
  </form>

  <table>
    <thead>
      <tr><th>ID</th><th>Nom</th><th>Email</th><th>Téléphone</th><th>Inscrit le</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <tr v-for="e in etudiants" :key="e.id">
        <td>{{ e.id }}</td>
        <td>{{ e.name }}</td>
        <td>{{ e.email }}</td>
        <td>{{ e.phone || '-' }}</td>
        <td>{{ formatDate(e.enrolled_at) }}</td>
        <td class="actions">
          <button @click="modifier(e)">Modifier</button>
          <button class="danger" @click="supprimer(e)">Supprimer</button>
        </td>
      </tr>
      <tr v-if="etudiants.length === 0"><td colspan="6">Aucun étudiant.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />
</template>