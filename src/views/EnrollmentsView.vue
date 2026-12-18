<script setup>
import { ref, watch, onMounted } from 'vue'
import { http } from '@/api/http'
import { toast } from '@/stores/ui'
import { initials, formatDate, money } from '@/utils'
import Icon from '@/components/Icon.vue'
import Badge from '@/components/Badge.vue'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const rows = ref([])
const meta = ref({ total: 0, current_page: 1, last_page: 1 })
const page = ref(1)
const fStatus = ref('')
const fPayment = ref('')
const loading = ref(true)

const modal = ref(false)
const students = ref([])
const courses = ref([])
const form = ref({ student_id: '', course_id: '' })
const errors = ref({})
const saving = ref(false)
const payModal = ref(false)
const payTarget = ref(null)
const paying = ref(false)


function openPay(e) {
  payTarget.value = e
  payModal.value = true
}

async function pay() {
  paying.value = true
  try {
    await new Promise((r) => setTimeout(r, 900)) // simulation du traitement
    await http(`/enrollments/${payTarget.value.id}/pay`, { method: 'POST' })
    toast('Paiement effectué. Inscription activée.')
    payModal.value = false
    await load()
  } catch (e) {
    toast(e.message, 'error') // 409 : déjà payée
  } finally {
    paying.value = false
  }
}


async function load() {
  loading.value = true
  try {
    const q = new URLSearchParams({ page: page.value, per_page: 8 })
    if (fStatus.value) q.set('status', fStatus.value)
    if (fPayment.value) q.set('payment_status', fPayment.value)
    const res = await http(`/enrollments?${q}`)
    rows.value = res.data
    meta.value = res.meta
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
}

async function openCreate() {
  form.value = { student_id: '', course_id: '' }
  errors.value = {}
  modal.value = true
  if (!students.value.length) {
    try {
      const [s, c] = await Promise.all([http('/students?per_page=100'), http('/courses?per_page=100')])
      students.value = s.data
      courses.value = c.data
    } catch (e) {
      toast(e.message, 'error')
    }
  }
}

async function save() {
  saving.value = true
  errors.value = {}
  try {
    await http('/enrollments', { method: 'POST', body: form.value })
    toast('Inscription créée.')
    modal.value = false
    page.value = 1
    await load()
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else toast(e.message, 'error') // 409 : déjà inscrit
  } finally {
    saving.value = false
  }
}

async function complete(e) {
  try {
    await http(`/enrollments/${e.id}/complete`, { method: 'PATCH' })
    toast('Inscription terminée.')
    await load()
  } catch (err) {
    toast(err.message, 'error')
  }
}

watch([fStatus, fPayment], () => { page.value = 1; load() })
onMounted(load)
</script>

<template>
  <div class="page-head">
    <div><h1>Inscriptions</h1><p>Suivi des inscriptions et des paiements.</p></div>
    <button class="btn" @click="openCreate"><Icon name="plus" :size="16" /> Inscrire un étudiant</button>
  </div>

  <div class="toolbar">
    <select v-model="fStatus">
      <option value="">Tous les statuts</option>
      <option value="pending">En attente</option>
      <option value="active">Actif</option>
      <option value="completed">Terminé</option>
    </select>
    <select v-model="fPayment">
      <option value="">Tous les paiements</option>
      <option value="unpaid">Impayé</option>
      <option value="paid">Payé</option>
    </select>
  </div>

  <div class="card">
    <div class="table-wrap">
      <table>
        <thead><tr><th>Étudiant</th><th>Cours</th><th>Statut</th><th>Paiement</th><th>Date</th><th></th></tr></thead>
        <tbody>
          <template v-if="loading">
            <tr v-for="n in 5" :key="n"><td colspan="6"><div class="sk"></div></td></tr>
          </template>
          <template v-else>
            <tr v-for="e in rows" :key="e.id">
              <td>
                <div class="cell">
                  <div class="avatar sm">{{ initials(e.student?.name) }}</div>
                  <div><strong>{{ e.student?.name }}</strong><small>{{ e.student?.email }}</small></div>
                </div>
              </td>
              <td><strong>{{ e.course?.title }}</strong><small class="muted" style="display: block">{{ money(e.course?.price ?? 0) }}</small></td>
              <td><Badge :value="e.status" /></td>
              <td><Badge :value="e.payment_status" /></td>
              <td>{{ formatDate(e.created_at) }}</td>
              <td>
                <div class="actions">
                  <button v-if="e.payment_status === 'unpaid'" class="btn sm" @click="openPay(e)">
                    <Icon name="card" :size="14" /> Payer
                  </button>
                  <button class="btn soft sm" :disabled="e.status === 'completed'" @click="complete(e)">
                    <Icon name="check" :size="14" /> Terminer
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="rows.length === 0"><td colspan="6" class="empty">Aucune inscription trouvée.</td></tr>
          </template>
        </tbody>
      </table>
    </div>
    <Pagination :meta="meta" @change="(p) => { page = p; load() }" />
  </div>

  <Modal :open="modal" title="Inscrire un étudiant" @close="modal = false">
    <form id="enrollment-form" @submit.prevent="save">
      <div class="field">
        <label>Étudiant</label>
        <select v-model="form.student_id">
          <option value="">— Choisir —</option>
          <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.email }})</option>
        </select>
        <span v-if="errors.student_id" class="err">{{ errors.student_id[0] }}</span>
      </div>
      <div class="field">
        <label>Cours</label>
        <select v-model="form.course_id">
          <option value="">— Choisir —</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }} · {{ money(c.price) }}</option>
        </select>
        <span v-if="errors.course_id" class="err">{{ errors.course_id[0] }}</span>
      </div>
    </form>
    <template #footer>
      <button class="btn ghost" type="button" @click="modal = false">Annuler</button>
      <button class="btn" type="submit" form="enrollment-form" :disabled="saving">{{ saving ? 'Inscription…' : 'Inscrire' }}</button>
    </template>
  </Modal>
  <Modal :open="payModal" title="Paiement de l'inscription" width="420px" @close="payModal = false">
  <template v-if="payTarget">
    <div class="cell" style="margin-bottom: 1rem">
      <div class="avatar">{{ initials(payTarget.student?.name) }}</div>
      <div><strong>{{ payTarget.student?.name }}</strong><small>{{ payTarget.course?.title }}</small></div>
    </div>
    <div class="card pad" style="background: var(--primary-soft); box-shadow: none">
      <div class="muted">Montant à payer</div>
      <div class="price" style="font-size: 1.8rem">{{ money(payTarget.course?.price ?? 0) }}</div>
    </div>
    <p class="muted" style="margin-top: .9rem">
      Paiement simulé : aucune donnée bancaire n'est demandée. Le serveur envoie un événement
      <code>payment.succeeded</code> signé au webhook.
    </p>
  </template>
  <template #footer>
    <button class="btn ghost" type="button" @click="payModal = false">Annuler</button>
    <button class="btn" :disabled="paying" @click="pay">
      <Icon name="card" :size="16" /> {{ paying ? 'Traitement…' : 'Confirmer le paiement' }}
    </button>
  </template>
</Modal>
</template>