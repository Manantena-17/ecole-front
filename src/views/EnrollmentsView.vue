<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import { formatDate, prix, statuts } from '@/utils'
import Pagination from '@/components/Pagination.vue'

const inscriptions = ref([])
const etudiants = ref([])
const cours = ref([])
const meta = ref(null)
const page = ref(1)
const filtreStatut = ref('')
const filtrePaiement = ref('')

const form = ref({ student_id: '', course_id: '' })
const erreurs = ref({})
const message = ref('')
const erreur = ref('')

async function charger() {
  try {
    const params = new URLSearchParams({ page: page.value, per_page: 10 })
    if (filtreStatut.value) params.set('status', filtreStatut.value)
    if (filtrePaiement.value) params.set('payment_status', filtrePaiement.value)
    const rep = await http('/enrollments?' + params)
    inscriptions.value = rep.data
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

async function inscrire() {
  erreurs.value = {}
  message.value = ''
  erreur.value = ''
  try {
    await http('/enrollments', { method: 'POST', body: form.value })
    message.value = 'Inscription créée.'
    form.value = { student_id: '', course_id: '' }
    page.value = 1
    charger()
  } catch (e) {
    if (e.status === 422) erreurs.value = e.errors || {}
    else erreur.value = e.message // 409 : déjà inscrit
  }
}

async function terminer(i) {
  message.value = ''
  erreur.value = ''
  try {
    await http('/enrollments/' + i.id + '/complete', { method: 'PATCH' })
    message.value = 'Inscription terminée.'
    charger()
  } catch (e) {
    erreur.value = e.message
  }
}

async function payer(i) {
  if (!confirm('Confirmer le paiement de ' + prix(i.course.price) + ' pour ' + i.student.name + ' ?')) return
  message.value = ''
  erreur.value = ''
  try {
    await http('/enrollments/' + i.id + '/pay', { method: 'POST' })
    message.value = 'Paiement effectué.'
    charger()
  } catch (e) {
    erreur.value = e.message
  }
}

onMounted(async () => {
  try {
    etudiants.value = (await http('/students?per_page=100')).data
    cours.value = (await http('/courses?per_page=100')).data
  } catch (e) {
    erreur.value = e.message
  }
  charger()
})
</script>

<template>
  <h1>Inscriptions</h1>

  <div v-if="message" class="ok">{{ message }}</div>
  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <form @submit.prevent="inscrire">
    <fieldset>
      <legend>Inscrire un étudiant à un cours</legend>
      <div class="ligne">
        <div class="champ large">
          <label>Étudiant</label>
          <select v-model="form.student_id">
            <option value="">-- choisir --</option>
            <option v-for="e in etudiants" :key="e.id" :value="e.id">{{ e.name }} ({{ e.email }})</option>
          </select>
          <span v-if="erreurs.student_id" class="champ-erreur">{{ erreurs.student_id[0] }}</span>
        </div>
        <div class="champ large">
          <label>Cours</label>
          <select v-model="form.course_id">
            <option value="">-- choisir --</option>
            <option v-for="c in cours" :key="c.id" :value="c.id">{{ c.title }}</option>
          </select>
          <span v-if="erreurs.course_id" class="champ-erreur">{{ erreurs.course_id[0] }}</span>
        </div>
      </div>
      <button class="principal">Inscrire</button>
    </fieldset>
  </form>

  <div class="barre">
    <label>Statut :</label>
    <select v-model="filtreStatut" @change="filtrer">
      <option value="">Tous</option>
      <option value="pending">En attente</option>
      <option value="active">Actif</option>
      <option value="completed">Terminé</option>
    </select>
    <label>Paiement :</label>
    <select v-model="filtrePaiement" @change="filtrer">
      <option value="">Tous</option>
      <option value="unpaid">Impayé</option>
      <option value="paid">Payé</option>
    </select>
  </div>

  <table>
    <thead>
      <tr><th>ID</th><th>Étudiant</th><th>Cours</th><th>Statut</th><th>Paiement</th><th>Date</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <tr v-for="i in inscriptions" :key="i.id">
        <td>{{ i.id }}</td>
        <td>{{ i.student ? i.student.name : '-' }}</td>
        <td>{{ i.course ? i.course.title : '-' }}</td>
        <td>{{ statuts[i.status] }}</td>
        <td>{{ statuts[i.payment_status] }}</td>
        <td>{{ formatDate(i.created_at) }}</td>
        <td class="actions">
          <button v-if="i.payment_status === 'unpaid'" @click="payer(i)">Payer</button>
          <button :disabled="i.status === 'completed'" @click="terminer(i)">Terminer</button>
        </td>
      </tr>
      <tr v-if="inscriptions.length === 0"><td colspan="7">Aucune inscription.</td></tr>
    </tbody>
  </table>

  <Pagination v-if="meta" :meta="meta" @changer="changerPage" />
</template>