<script setup>
import { ref, computed, onMounted } from 'vue'
import { http } from '@/api/http'
import { prix } from '@/utils'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const cours = ref([])
const formateurs = ref([])
const meta = ref(null)
const page = ref(1)
const filtreFormateur = ref('')
const tri = ref('')
const message = ref('')
const erreur = ref('')
const enGeneration = ref(null)

// Fenêtre modale : 'detail' (consulter), 'creation' ou 'edition'
const modalOuverte = ref(false)
const mode = ref('detail')
const courant = ref(null)
const vide = () => ({ title: '', description: '', price: '', duration_hours: '', instructor_id: '' })
const form = ref(vide())
const erreurs = ref({})
const erreurModal = ref('')
const chargementDetail = ref(false)

const titreModal = computed(() => {
  if (mode.value === 'creation') return 'Ajouter un cours'
  if (mode.value === 'edition') return 'Modifier le cours'
  return 'Fiche du cours'
})

const nbInscriptions = computed(() =>
  courant.value && courant.value.enrollments_count !== undefined ? courant.value.enrollments_count : '...'
)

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

function fermer() {
  modalOuverte.value = false
}

function ouvrirCreation() {
  mode.value = 'creation'
  courant.value = null
  form.value = vide()
  erreurs.value = {}
  erreurModal.value = ''
  modalOuverte.value = true
}

function ouvrirEdition(c) {
  mode.value = 'edition'
  courant.value = c
  form.value = {
    title: c.title,
    description: c.description || '',
    price: c.price,
    duration_hours: c.duration_hours,
    instructor_id: c.instructor_id,
  }
  erreurs.value = {}
  erreurModal.value = ''
  modalOuverte.value = true
}

async function ouvrirDetail(c) {
  mode.value = 'detail'
  courant.value = c
  erreurModal.value = ''
  modalOuverte.value = true
  chargementDetail.value = true
  try {
    const detail = (await http('/courses/' + c.id)).data // ajoute enrollments_count
    if (courant.value && courant.value.id === c.id) courant.value = detail
  } catch (e) {
    if (courant.value && courant.value.id === c.id) erreurModal.value = e.message
  } finally {
    if (courant.value && courant.value.id === c.id) chargementDetail.value = false
  }
}

async function enregistrer() {
  erreurs.value = {}
  erreurModal.value = ''
  message.value = ''
  erreur.value = ''
  const body = { ...form.value, description: form.value.description || null }
  try {
    if (mode.value === 'creation') {
      await http('/courses', { method: 'POST', body })
      message.value = 'Cours ajouté.'
      page.value = 1
    } else {
      await http('/courses/' + courant.value.id, { method: 'PUT', body })
      message.value = 'Cours modifié.'
    }
    fermer()
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreurModal.value = e.message
  }
}

async function supprimer(c, depuisModal = false) {
  if (!confirm('Supprimer le cours « ' + c.title + ' » ?')) return
  if (depuisModal) fermer() // l'erreur éventuelle s'affiche sur la page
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
  erreurModal.value = ''
  try {
    await http('/courses/' + c.id + '/generate-description', { method: 'POST' })
    message.value = 'Description générée.'
    if (modalOuverte.value && courant.value && courant.value.id === c.id) {
      courant.value = (await http('/courses/' + c.id)).data
    }
    charger()
  } catch (e) {
    if (modalOuverte.value) erreurModal.value = e.message // 503 si le service IA est indisponible
    else erreur.value = e.message
  } finally {
    enGeneration.value = null
  }
}

function court(texte) {
  if (!texte) return '-'
  return texte.length > 60 ? texte.slice(0, 60) + '...' : texte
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
    <button class="principal" style="margin-left: auto" @click="ouvrirCreation">Ajouter un cours</button>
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
          <button type="button" @click="ouvrirDetail(c)">Voir</button>
          <button @click="ouvrirEdition(c)">Modifier</button>
          <button class="danger" @click="supprimer(c)">Supprimer</button>
        </td>
      </tr>
      <tr v-if="cours.length === 0"><td colspan="7">Aucun cours.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />

  <Modal :ouvert="modalOuverte" :titre="titreModal" largeur="600px" @fermer="fermer">
    <div v-if="erreurModal" class="erreur">{{ erreurModal }}</div>

    <template v-if="mode === 'detail' && courant">
      <div v-if="chargementDetail" class="chargement-modal" role="status">Chargement des détails du cours…</div>
      <template v-else>
        <div class="detail-entete">
          <span class="detail-etiquette">Cours #{{ courant.id }}</span>
          <h3>{{ courant.title }}</h3>
          <p>{{ courant.instructor ? courant.instructor.name : 'Formateur non renseigné' }}</p>
        </div>
        <div class="detail-stats">
          <div class="detail-stat"><span>Prix</span><strong>{{ prix(courant.price) }}</strong></div>
          <div class="detail-stat"><span>Durée</span><strong>{{ courant.duration_hours }} h</strong></div>
          <div class="detail-stat"><span>Inscriptions</span><strong>{{ nbInscriptions }}</strong></div>
        </div>
        <section class="detail-section">
          <h3>Formateur</h3>
          <p v-if="courant.instructor">
            {{ courant.instructor.name }}
            <span v-if="courant.instructor.specialty"> · {{ courant.instructor.specialty }}</span>
          </p>
          <p v-else class="petit">Aucun formateur associé.</p>
        </section>
        <section class="detail-section">
          <h3>Description</h3>
          <p class="detail-description">{{ courant.description || 'Aucune description pour le moment.' }}</p>
        </section>
      </template>
    </template>

    <form v-else id="form-cours" @submit.prevent="enregistrer">
      <div class="champ">
        <label>Titre</label>
        <input v-model="form.title" />
        <span v-if="erreurs.title" class="champ-erreur">{{ erreurs.title[0] }}</span>
      </div>
      <div class="ligne">
        <div class="champ">
          <label>Prix</label>
          <input v-model.number="form.price" type="number" min="0" />
          <span v-if="erreurs.price" class="champ-erreur">{{ erreurs.price[0] }}</span>
        </div>
        <div class="champ">
          <label>Durée (heures)</label>
          <input v-model.number="form.duration_hours" type="number" min="1" />
          <span v-if="erreurs.duration_hours" class="champ-erreur">{{ erreurs.duration_hours[0] }}</span>
        </div>
      </div>
      <div class="champ">
        <label>Formateur</label>
        <select v-model="form.instructor_id">
          <option value="">-- choisir --</option>
          <option v-for="f in formateurs" :key="f.id" :value="f.id">{{ f.name }} ({{ f.specialty }})</option>
        </select>
        <span v-if="erreurs.instructor_id" class="champ-erreur">{{ erreurs.instructor_id[0] }}</span>
      </div>
      <div class="champ">
        <label>Description <span class="petit">(laisser vide pour la générer par IA)</span></label>
        <textarea v-model="form.description" rows="4"></textarea>
      </div>
    </form>

    <template #pied>
      <template v-if="mode === 'detail' && courant">
        <button @click="fermer">Fermer</button>
        <button v-if="!chargementDetail && !courant.description" :disabled="enGeneration === courant.id" @click="genererDescription(courant)">
          {{ enGeneration === courant.id ? 'Génération...' : 'Générer (IA)' }}
        </button>
        <button class="danger" @click="supprimer(courant, true)">Supprimer</button>
        <button class="principal" @click="ouvrirEdition(courant)">Modifier</button>
      </template>
      <template v-else>
        <button type="button" @click="fermer">Annuler</button>
        <button class="principal" type="submit" form="form-cours">
          {{ mode === 'creation' ? 'Ajouter' : 'Enregistrer' }}
        </button>
      </template>
    </template>
  </Modal>
</template>