<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import { prix } from '@/utils'
import Pagination from '@/components/Pagination.vue'

const cours = ref([])
const formateurs = ref([])
const meta = ref(null)
const page = ref(1)
const filtreFormateur = ref('')
const tri = ref('')

const vide = () => ({ title: '', description: '', price: '', duration_hours: '', instructor_id: '' })
const form = ref(vide())
const idEnCours = ref(null)
const erreurs = ref({})
const message = ref('')
const erreur = ref('')
const enGeneration = ref(null)

async function charger() {
  try {
    const params = new URLSearchParams({ page: page.value, per_page: 10 })
    if (filtreFormateur.value) params.set('instructor_id', filtreFormateur.value)
    if (tri.value) {
      params.set('sort', 'price')
      params.set('direction', tri.value)
    }
    const rep = await http('/courses?' + params)
    cours.value = rep.data
    meta.value = rep.meta
  } catch (e) {
    erreur.value = e.message
  }
}

function filtrer() {
  page.value = 1
  charger()
}

function changerPage(p) {
  page.value = p
  charger()
}

function vider() {
  form.value = vide()
  idEnCours.value = null
  erreurs.value = {}
}

function modifier(c) {
  idEnCours.value = c.id
  form.value = {
    title: c.title,
    description: c.description || '',
    price: c.price,
    duration_hours: c.duration_hours,
    instructor_id: c.instructor_id,
  }
  erreurs.value = {}
  message.value = ''
}

async function enregistrer() {
  erreurs.value = {}
  message.value = ''
  erreur.value = ''
  const body = { ...form.value, description: form.value.description || null }
  try {
    if (idEnCours.value) {
      await http('/courses/' + idEnCours.value, { method: 'PUT', body })
      message.value = 'Cours modifié.'
    } else {
      await http('/courses', { method: 'POST', body })
      message.value = 'Cours ajouté.'
      page.value = 1
    }
    vider()
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreur.value = e.message
  }
}

async function supprimer(c) {
  if (!confirm('Supprimer le cours « ' + c.title + ' » ?')) return
  message.value = ''
  erreur.value = ''
  try {
    await http('/courses/' + c.id, { method: 'DELETE' })
    message.value = 'Cours supprimé.'
    if (cours.value.length === 1 && page.value > 1) page.value--
    charger()
  } catch (e) {
    erreur.value = e.message // 409 si des inscriptions actives existent
  }
}

async function genererDescription(c) {
  enGeneration.value = c.id
  message.value = ''
  erreur.value = ''
  try {
    await http('/courses/' + c.id + '/generate-description', { method: 'POST' })
    message.value = 'Description générée.'
    charger()
  } catch (e) {
    erreur.value = e.message // 503 si le service IA est indisponible
  } finally {
    enGeneration.value = null
  }
}

function court(texte) {
  if (!texte) return '-'
  return texte.length > 80 ? texte.slice(0, 80) + '...' : texte
}

onMounted(async () => {
  try {
    const rep = await http('/instructors?per_page=100')
    formateurs.value = rep.data
  } catch (e) {
    erreur.value = e.message
  }
  charger()
})
</script>

<template>
  <h1>Cours</h1>

  <div v-if="message" class="ok">{{ message }}</div>
  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <form @submit.prevent="enregistrer">
    <fieldset>
      <legend>{{ idEnCours ? 'Modifier un cours' : 'Ajouter un cours' }}</legend>
      <div class="ligne">
        <div class="champ large">
          <label>Titre</label>
          <input v-model="form.title" />
          <span v-if="erreurs.title" class="champ-erreur">{{ erreurs.title[0] }}</span>
        </div>
        <div class="champ">
          <label>Prix</label>
          <input v-model.number="form.price" type="number" min="0" style="width: 120px" />
          <span v-if="erreurs.price" class="champ-erreur">{{ erreurs.price[0] }}</span>
        </div>
        <div class="champ">
          <label>Durée (heures)</label>
          <input v-model.number="form.duration_hours" type="number" min="1" style="width: 120px" />
          <span v-if="erreurs.duration_hours" class="champ-erreur">{{ erreurs.duration_hours[0] }}</span>
        </div>
        <div class="champ">
          <label>Formateur</label>
          <select v-model="form.instructor_id">
            <option value="">-- choisir --</option>
            <option v-for="f in formateurs" :key="f.id" :value="f.id">{{ f.name }}</option>
          </select>
          <span v-if="erreurs.instructor_id" class="champ-erreur">{{ erreurs.instructor_id[0] }}</span>
        </div>
      </div>
      <div class="champ" style="margin-bottom: 10px">
        <label>Description <span class="petit">(laisser vide pour la générer par IA)</span></label>
        <textarea v-model="form.description" rows="2"></textarea>
      </div>
      <button class="principal">{{ idEnCours ? 'Enregistrer' : 'Ajouter' }}</button>
      <button v-if="idEnCours" type="button" @click="vider">Annuler</button>
    </fieldset>
  </form>

  <div class="barre">
    <label>Formateur :</label>
    <select v-model="filtreFormateur" @change="filtrer">
      <option value="">Tous</option>
      <option v-for="f in formateurs" :key="f.id" :value="f.id">{{ f.name }}</option>
    </select>
    <label>Tri par prix :</label>
    <select v-model="tri" @change="filtrer">
      <option value="">Aucun</option>
      <option value="asc">Croissant</option>
      <option value="desc">Décroissant</option>
    </select>
  </div>

  <table>
    <thead>
      <tr><th>ID</th><th>Titre</th><th>Formateur</th><th>Prix</th><th>Durée</th><th>Description</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <tr v-for="c in cours" :key="c.id">
        <td>{{ c.id }}</td>
        <td>{{ c.title }}</td>
        <td>{{ c.instructor ? c.instructor.name : '-' }}</td>
        <td>{{ prix(c.price) }}</td>
        <td>{{ c.duration_hours }} h</td>
        <td>{{ court(c.description) }}</td>
        <td class="actions">
          <button v-if="!c.description" :disabled="enGeneration === c.id" @click="genererDescription(c)">
            {{ enGeneration === c.id ? 'Génération...' : 'Générer (IA)' }}
          </button>
          <button @click="modifier(c)">Modifier</button>
          <button class="danger" @click="supprimer(c)">Supprimer</button>
        </td>
      </tr>
      <tr v-if="cours.length === 0"><td colspan="7">Aucun cours.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />
</template>