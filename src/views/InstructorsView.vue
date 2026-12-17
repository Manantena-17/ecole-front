<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import { toast } from '@/stores/ui'
import { initials } from '@/utils'
import Icon from '@/components/Icon.vue'
import Modal from '@/components/Modal.vue'
import Pagination from '@/components/Pagination.vue'

const rows = ref([])
const meta = ref({ total: 0, current_page: 1, last_page: 1 })
const page = ref(1)
const loading = ref(true)
const modal = ref(false)
const form = ref({ name: '', email: '', specialty: '' })
const errors = ref({})
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    const res = await http(`/instructors?page=${page.value}&per_page=9`)
    rows.value = res.data
    meta.value = res.meta
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  form.value = { name: '', email: '', specialty: '' }
  errors.value = {}
  modal.value = true
}

async function save() {
  saving.value = true
  errors.value = {}
  try {
    await http('/instructors', { method: 'POST', body: form.value })
    toast('Formateur créé.')
    modal.value = false
    page.value = 1
    await load()
  } catch (e) {
    if (e.status === 422) errors.value = e.errors || {}
    else toast(e.message, 'error')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page-head">
    <div><h1>Formateurs</h1><p>L'équipe pédagogique de l'école.</p></div>
    <button class="btn" @click="openCreate"><Icon name="plus" :size="16" /> Nouveau formateur</button>
  </div>

  <div class="grid">
    <template v-if="loading">
      <div v-for="n in 6" :key="n" class="card tile"><div class="sk" style="height: 20px; width: 60%"></div><div class="sk"></div></div>
    </template>
    <article v-for="i in rows" v-else :key="i.id" class="card tile">
      <div class="cell">
        <div class="avatar lg">{{ initials(i.name) }}</div>
        <div><h3>{{ i.name }}</h3><small class="muted">{{ i.email }}</small></div>
      </div>
      <span class="chip indigo" style="align-self: flex-start"><Icon name="award" :size="13" /> {{ i.specialty }}</span>
    </article>
  </div>

  <div v-if="!loading && rows.length === 0" class="card empty">Aucun formateur pour le moment.</div>
  <div v-if="meta.total" class="card" style="margin-top: 1rem"><Pagination :meta="meta" @change="(p) => { page = p; load() }" /></div>

  <Modal :open="modal" title="Nouveau formateur" @close="modal = false">
    <form id="instructor-form" @submit.prevent="save">
      <div class="field"><label>Nom complet</label><input v-model="form.name" /><span v-if="errors.name" class="err">{{ errors.name[0] }}</span></div>
      <div class="field"><label>Email</label><input v-model="form.email" type="email" /><span v-if="errors.email" class="err">{{ errors.email[0] }}</span></div>
      <div class="field"><label>Spécialité</label><input v-model="form.specialty" /><span v-if="errors.specialty" class="err">{{ errors.specialty[0] }}</span></div>
    </form>
    <template #footer>
      <button class="btn ghost" type="button" @click="modal = false">Annuler</button>
      <button class="btn" type="submit" form="instructor-form" :disabled="saving">{{ saving ? 'Enregistrement…' : 'Enregistrer' }}</button>
    </template>
  </Modal>
</template>