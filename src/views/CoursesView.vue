<script setup>
import { ref, watch, onMounted } from 'vue'
import { http } from '@/api/http'
import { toast, confirmDialog } from '@/stores/ui'
import { initials, money } from '@/utils'
import Icon from '@/components/Icon.vue'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const courses = ref([])
const instructors = ref([])
const meta = ref({ total: 0, current_page: 1, last_page: 1 })
const page = ref(1)
const fInstructor = ref('')
const sortDir = ref('')
const loading = ref(true)

const modal = ref(false)
const editingId = ref(null)
const blank = () => ({ title: '', description: '', price: '', duration_hours: '', instructor_id: '' })
const form = ref(blank())
const errors = ref({})
const saving = ref(false)
const generatingId = ref(null)

async function load() {
  loading.value = true
  try {
    const q = new URLSearchParams({ page: page.value, per_page: 9 })
    if (fInstructor.value) q.set('instructor_id', fInstructor.value)
    if (sortDir.value) { q.set('sort', 'price'); q.set('direction', sortDir.value) }
    const res = await http(`/courses?${q}`)
    courses.value = res.data
    meta.value = res.meta
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.value = blank()
  errors.value = {}
  modal.value = true
}

function openEdit(c) {
  editingId.value = c.id
  form.value = { title: c.title, description: c.description ?? '', price: c.price, duration_hours: c.duration_hours, instructor_id: c.instructor_id }
  errors.value = {}
  modal.value = true
}

async function save() {
  saving.value = true
  errors.value = {}
  const body = { ...form.value, description: form.value.description || null }
  try {
    if (editingId.value) await http(`/courses/${editingId.value}`, { method: 'PUT', body })
    else await http('/courses', { method: 'POST', body })
    toast(editingId.value ? 'Cours modifié.' : 'Cours créé.')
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

async function remove(c) {
  const ok = await confirmDialog({ title: 'Supprimer le cours', message: `Supprimer « ${c.title} » ?` })
  if (!ok) return
  try {
    await http(`/courses/${c.id}`, { method: 'DELETE' })
    toast('Cours supprimé.')
    if (courses.value.length === 1 && page.value > 1) page.value--
    await load()
  } catch (e) {
    toast(e.message, 'error') // 409 : inscriptions actives
  }
}

async function generate(c) {
  generatingId.value = c.id
  try {
    const res = await http(`/courses/${c.id}/generate-description`, { method: 'POST' })
    toast(res.message)
    await load()
  } catch (e) {
    toast(e.message, 'error') // 503 : service IA indisponible
  } finally {
    generatingId.value = null
  }
}

watch([fInstructor, sortDir], () => { page.value = 1; load() })
onMounted(async () => {
  try { instructors.value = (await http('/instructors?per_page=100')).data } catch (e) { toast(e.message, 'error') }
  load()
})
</script>

<template>
  <div class="page-head">
    <div><h1>Cours</h1><p>Catalogue des formations proposées.</p></div>
    <button class="btn" @click="openCreate"><Icon name="plus" :size="16" /> Nouveau cours</button>
  </div>

  <div class="toolbar">
    <select v-model="fInstructor">
      <option value="">Tous les formateurs</option>
      <option v-for="i in instructors" :key="i.id" :value="i.id">{{ i.name }}</option>
    </select>
    <select v-model="sortDir">
      <option value="">Tri par défaut</option>
      <option value="asc">Prix croissant</option>
      <option value="desc">Prix décroissant</option>
    </select>
  </div>

  <div class="grid">
    <template v-if="loading">
      <div v-for="n in 6" :key="n" class="card tile">
        <div class="sk" style="width: 40%"></div><div class="sk" style="height: 20px; width: 80%"></div>
        <div class="sk"></div><div class="sk" style="width: 70%"></div>
      </div>
    </template>

    <article v-for="c in courses" v-else :key="c.id" class="card tile">
      <div class="tile-top">
        <span class="chip"><Icon name="clock" :size="13" /> {{ c.duration_hours }} h</span>
        <span class="price">{{ money(c.price) }}</span>
      </div>
      <h3>{{ c.title }}</h3>
      <div class="by">
        <div class="avatar sm">{{ initials(c.instructor?.name) }}</div>
        <div><strong>{{ c.instructor?.name || '—' }}</strong><small>{{ c.instructor?.specialty }}</small></div>
      </div>
      <p class="desc" :class="{ none: !c.description }">{{ c.description || 'Aucune description pour le moment.' }}</p>
      <div class="tile-foot">
        <button v-if="!c.description" class="btn ai sm" :disabled="generatingId === c.id" @click="generate(c)">
          <Icon name="sparkles" :size="14" /> {{ generatingId === c.id ? 'Génération…' : 'Générer (IA)' }}
        </button>
        <button class="btn ghost sm" @click="openEdit(c)"><Icon name="edit" :size="14" /> Modifier</button>
        <button class="btn danger sm" @click="remove(c)"><Icon name="trash" :size="14" /></button>
      </div>
    </article>
  </div>

  <div v-if="!loading && courses.length === 0" class="card empty">Aucun cours trouvé.</div>
  <div v-if="meta.total" class="card" style="margin-top: 1rem"><Pagination :meta="meta" @change="(p) => { page = p; load() }" /></div>

  <Modal :open="modal" :title="editingId ? 'Modifier le cours' : 'Nouveau cours'" width="580px" @close="modal = false">
    <form id="course-form" @submit.prevent="save">
      <div class="field"><label>Titre</label><input v-model="form.title" /><span v-if="errors.title" class="err">{{ errors.title[0] }}</span></div>
      <div class="form-grid">
        <div class="field"><label>Prix</label><input v-model.number="form.price" type="number" min="0" /><span v-if="errors.price" class="err">{{ errors.price[0] }}</span></div>
        <div class="field"><label>Durée (heures)</label><input v-model.number="form.duration_hours" type="number" min="1" /><span v-if="errors.duration_hours" class="err">{{ errors.duration_hours[0] }}</span></div>
      </div>
      <div class="field">
        <label>Formateur</label>
        <select v-model="form.instructor_id">
          <option value="">— Choisir —</option>
          <option v-for="i in instructors" :key="i.id" :value="i.id">{{ i.name }} ({{ i.specialty }})</option>
        </select>
        <span v-if="errors.instructor_id" class="err">{{ errors.instructor_id[0] }}</span>
      </div>
      <div class="field">
        <label>Description <span class="muted">(laisser vide pour la générer par IA)</span></label>
        <textarea v-model="form.description" rows="3"></textarea>
      </div>
    </form>
    <template #footer>
      <button class="btn ghost" type="button" @click="modal = false">Annuler</button>
      <button class="btn" type="submit" form="course-form" :disabled="saving">{{ saving ? 'Enregistrement…' : 'Enregistrer' }}</button>
    </template>
  </Modal>
</template>