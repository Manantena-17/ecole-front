<script setup>
import { ref, watch, onMounted } from 'vue'
import { http } from '@/api/http'
import { toast, confirmDialog } from '@/stores/ui'
import { initials, formatDate } from '@/utils'
import Icon from '@/components/Icon.vue'
import Badge from '@/components/Badge.vue'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const rows = ref([])
const meta = ref({ total: 0, current_page: 1, last_page: 1 })
const page = ref(1)
const search = ref('')
const loading = ref(true)

const modal = ref(false)
const editingId = ref(null)
const form = ref({ name: '', email: '', phone: '' })
const errors = ref({})
const saving = ref(false)
const detail = ref(null)
let timer

async function load() {
  loading.value = true
  try {
    const q = new URLSearchParams({ page: page.value, per_page: 8 })
    if (search.value) q.set('name', search.value)
    const res = await http(`/students?${q}`)
    rows.value = res.data
    meta.value = res.meta
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.value = { name: '', email: '', phone: '' }
  errors.value = {}
  modal.value = true
}

function openEdit(s) {
  editingId.value = s.id
  form.value = { name: s.name, email: s.email, phone: s.phone ?? '' }
  errors.value = {}
  modal.value = true
}

async function save() {
  saving.value = true
  errors.value = {}
  const body = { ...form.value, phone: form.value.phone || null }
  try {
    if (editingId.value) await http(`/students/${editingId.value}`, { method: 'PUT', body })
    else await http('/students', { method: 'POST', body })
    toast(editingId.value ? 'Étudiant modifié.' : 'Étudiant créé.')
    modal.value = false
    if (!editingId.value) page.value = 1
    await load()
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else toast(e.message, 'error')
  } finally {
    saving.value = false
  }
}

async function remove(s) {
  const ok = await confirmDialog({ title: 'Supprimer l\'étudiant', message: `Supprimer ${s.name} ? Ses inscriptions seront aussi supprimées.` })
  if (!ok) return
  try {
    await http(`/students/${s.id}`, { method: 'DELETE' })
    toast('Étudiant supprimé.')
    if (rows.value.length === 1 && page.value > 1) page.value--
    await load()
  } catch (e) {
    toast(e.message, 'error')
  }
}

async function openDetail(s) {
  try {
    detail.value = (await http(`/students/${s.id}`)).data
  } catch (e) {
    toast(e.message, 'error')
  }
}

watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(() => { page.value = 1; load() }, 350)
})
onMounted(load)
</script>

<template>
  <div class="page-head">
    <div><h1>Étudiants</h1><p>Gérez les étudiants inscrits sur la plateforme.</p></div>
    <button class="btn" @click="openCreate"><Icon name="plus" :size="16" /> Nouvel étudiant</button>
  </div>

  <div class="toolbar">
    <div class="search"><Icon name="search" :size="16" /><input v-model="search" placeholder="Rechercher par nom…" /></div>
  </div>

  <div class="card">
    <div class="table-wrap">
      <table>
        <thead><tr><th>Étudiant</th><th>Téléphone</th><th>Inscrit le</th><th></th></tr></thead>
        <tbody>
          <template v-if="loading">
            <tr v-for="n in 5" :key="n"><td colspan="4"><div class="sk"></div></td></tr>
          </template>
          <template v-else>
            <tr v-for="s in rows" :key="s.id">
              <td>
                <div class="cell">
                  <div class="avatar">{{ initials(s.name) }}</div>
                  <div><strong>{{ s.name }}</strong><small>{{ s.email }}</small></div>
                </div>
              </td>
              <td>{{ s.phone || '—' }}</td>
              <td>{{ formatDate(s.enrolled_at) }}</td>
              <td>
                <div class="actions">
                  <button class="icon-btn" title="Détails" @click="openDetail(s)"><Icon name="eye" /></button>
                  <button class="icon-btn" title="Modifier" @click="openEdit(s)"><Icon name="edit" /></button>
                  <button class="icon-btn" title="Supprimer" @click="remove(s)"><Icon name="trash" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="rows.length === 0"><td colspan="4" class="empty">Aucun étudiant trouvé.</td></tr>
          </template>
        </tbody>
      </table>
    </div>
    <Pagination :meta="meta" @change="(p) => { page = p; load() }" />
  </div>

  <Modal :open="modal" :title="editingId ? 'Modifier l\'étudiant' : 'Nouvel étudiant'" @close="modal = false">
    <form id="student-form" @submit.prevent="save">
      <div class="field"><label>Nom complet</label><input v-model="form.name" /><span v-if="errors.name" class="err">{{ errors.name[0] }}</span></div>
      <div class="field"><label>Email</label><input v-model="form.email" type="email" /><span v-if="errors.email" class="err">{{ errors.email[0] }}</span></div>
      <div class="field"><label>Téléphone</label><input v-model="form.phone" /><span v-if="errors.phone" class="err">{{ errors.phone[0] }}</span></div>
    </form>
    <template #footer>
      <button class="btn ghost" type="button" @click="modal = false">Annuler</button>
      <button class="btn" type="submit" form="student-form" :disabled="saving">{{ saving ? 'Enregistrement…' : 'Enregistrer' }}</button>
    </template>
  </Modal>

  <Modal :open="!!detail" title="Détail de l'étudiant" @close="detail = null">
    <template v-if="detail">
      <div class="cell" style="margin-bottom: 1rem">
        <div class="avatar lg">{{ initials(detail.name) }}</div>
        <div><strong>{{ detail.name }}</strong><small>{{ detail.email }} · {{ detail.phone || 'pas de téléphone' }}</small></div>
      </div>
      <h3 class="title" style="font-size: .95rem; margin-bottom: .5rem">Inscriptions ({{ detail.enrollments?.length || 0 }})</h3>
      <div v-if="!detail.enrollments?.length" class="muted">Aucune inscription.</div>
      <div v-for="e in detail.enrollments" :key="e.id" class="list-item">
        <div class="grow"><strong>Cours n°{{ e.course_id }}</strong><small class="muted">{{ formatDate(e.created_at) }}</small></div>
        <Badge :value="e.status" /><Badge :value="e.payment_status" />
      </div>
    </template>
  </Modal>
</template>