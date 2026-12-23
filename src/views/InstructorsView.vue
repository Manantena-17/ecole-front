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
const chargementDetail = ref(false)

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
  chargementDetail.value = true
  try {
    const rep = await http('/courses?instructor_id=' + f.id + '&per_page=100')
    if (courant.value && courant.value.id === f.id) coursDuFormateur.value = rep.data
  } catch (e) {
    if (courant.value && courant.value.id === f.id) erreurModal.value = e.message
  } finally {
    if (courant.value && courant.value.id === f.id) chargementDetail.value = false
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
          <button type="button" @click="ouvrirDetail(f)">Voir</button>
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
      <div class="detail-entete">
        <span class="detail-etiquette">Formateur #{{ courant.id }}</span>
        <h3>{{ courant.name }}</h3>
        <p>{{ courant.specialty || 'Spécialité non renseignée' }}</p>
      </div>
      <dl class="fiche">
        <dt>Email</dt><dd><a :href="'mailto:' + courant.email">{{ courant.email }}</a></dd>
        <dt>Spécialité</dt><dd>{{ courant.specialty || '—' }}</dd>
      </dl>
      <section class="detail-section">
        <h3>Cours associés <span class="detail-compte">{{ chargementDetail ? '…' : erreurModal ? '—' : coursDuFormateur.length }}</span></h3>
        <p v-if="chargementDetail" class="chargement-modal" role="status">Chargement des cours…</p>
        <p v-else-if="!erreurModal && coursDuFormateur.length === 0" class="petit">Aucun cours pour ce formateur.</p>
        <ul v-else class="liste-cours-modal">
          <li v-for="c in coursDuFormateur" :key="c.id">
            <div><strong>{{ c.title }}</strong><span>{{ c.duration_hours }} h</span></div>
            <span class="detail-prix">{{ prix(c.price) }}</span>
          </li>
        </ul>
      </section>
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