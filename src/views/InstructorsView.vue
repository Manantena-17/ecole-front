<script setup>
import { ref, computed, onMounted } from 'vue'
import { http } from '@/api/http'
import { prix } from '@/utils'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const formateurs = ref([])
const meta = ref(null)
const page = ref(1)
const message = ref('')
const erreur = ref('')

// Fenêtre modale : 'detail' (consulter), 'creation' ou 'edition'
const modalOuverte = ref(false)
const mode = ref('detail')
const courant = ref(null)
const coursDuFormateur = ref([])
const form = ref({ name: '', email: '', specialty: '' })
const erreurs = ref({})
const erreurModal = ref('')

const titreModal = computed(() => {
  if (mode.value === 'creation') return 'Ajouter un formateur'
  if (mode.value === 'edition') return 'Modifier le formateur'
  return 'Fiche du formateur'
})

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

function fermer() {
  modalOuverte.value = false
}

function ouvrirCreation() {
  mode.value = 'creation'
  courant.value = null
  form.value = { name: '', email: '', specialty: '' }
  erreurs.value = {}
  erreurModal.value = ''
  modalOuverte.value = true
}

function ouvrirEdition(f) {
  mode.value = 'edition'
  courant.value = f
  form.value = { name: f.name, email: f.email, specialty: f.specialty }
  erreurs.value = {}
  erreurModal.value = ''
  modalOuverte.value = true
}

async function ouvrirDetail(f) {
  mode.value = 'detail'
  courant.value = f
  coursDuFormateur.value = []
  erreurModal.value = ''
  modalOuverte.value = true
  try {
    const rep = await http('/courses?instructor_id=' + f.id + '&per_page=100')
    coursDuFormateur.value = rep.data
  } catch (e) {
    erreurModal.value = e.message
  }
}

async function enregistrer() {
  erreurs.value = {}
  erreurModal.value = ''
  message.value = ''
  erreur.value = ''
  try {
    if (mode.value === 'creation') {
      await http('/instructors', { method: 'POST', body: form.value })
      message.value = 'Formateur ajouté.'
      page.value = 1
    } else {
      await http('/instructors/' + courant.value.id, { method: 'PUT', body: form.value })
      message.value = 'Formateur modifié.'
    }
    fermer()
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreurModal.value = e.message
  }
}

onMounted(charger)
</script>

<template>
  <h1>Formateurs</h1>

  <div v-if="message" class="ok">{{ message }}</div>
  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <div class="barre">
    <button class="principal" @click="ouvrirCreation">Ajouter un formateur</button>
  </div>

  <table>
    <thead><tr><th>ID</th><th>Nom</th><th>Email</th><th>Spécialité</th><th>Actions</th></tr></thead>
    <tbody>
      <tr v-for="f in formateurs" :key="f.id">
        <td>{{ f.id }}</td>
        <td>{{ f.name }}</td>
        <td>{{ f.email }}</td>
        <td>{{ f.specialty }}</td>
        <td class="actions">
          <button @click="ouvrirDetail(f)">Voir</button>
          <button @click="ouvrirEdition(f)">Modifier</button>
        </td>
      </tr>
      <tr v-if="formateurs.length === 0"><td colspan="5">Aucun formateur.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />

  <Modal :ouvert="modalOuverte" :titre="titreModal" @fermer="fermer">
    <div v-if="erreurModal" class="erreur">{{ erreurModal }}</div>

    <template v-if="mode === 'detail' && courant">
      <dl class="fiche">
        <dt>Nom</dt><dd>{{ courant.name }}</dd>
        <dt>Email</dt><dd>{{ courant.email }}</dd>
        <dt>Spécialité</dt><dd>{{ courant.specialty }}</dd>
      </dl>
      <h2>Cours ({{ coursDuFormateur.length }})</h2>
      <p v-if="coursDuFormateur.length === 0" class="petit">Aucun cours pour ce formateur.</p>
      <ul v-else class="liste-simple">
        <li v-for="c in coursDuFormateur" :key="c.id">{{ c.title }} — {{ prix(c.price) }} — {{ c.duration_hours }} h</li>
      </ul>
    </template>

    <form v-else id="form-formateur" @submit.prevent="enregistrer">
      <div class="champ">
        <label>Nom</label>
        <input v-model="form.name" />
        <span v-if="erreurs.name" class="champ-erreur">{{ erreurs.name[0] }}</span>
      </div>
      <div class="champ">
        <label>Email</label>
        <input v-model="form.email" />
        <span v-if="erreurs.email" class="champ-erreur">{{ erreurs.email[0] }}</span>
      </div>
      <div class="champ">
        <label>Spécialité</label>
        <input v-model="form.specialty" />
        <span v-if="erreurs.specialty" class="champ-erreur">{{ erreurs.specialty[0] }}</span>
      </div>
    </form>

    <template #pied>
      <template v-if="mode === 'detail'">
        <button @click="fermer">Fermer</button>
        <button class="principal" @click="ouvrirEdition(courant)">Modifier</button>
      </template>
      <template v-else>
        <button type="button" @click="fermer">Annuler</button>
        <button class="principal" type="submit" form="form-formateur">
          {{ mode === 'creation' ? 'Ajouter' : 'Enregistrer' }}
        </button>
      </template>
    </template>
  </Modal>
</template>