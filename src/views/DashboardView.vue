<script setup>
import { ref, onMounted, computed } from 'vue'
import { http } from '@/api/http'
import { auth } from '@/stores/auth'
import { toast } from '@/stores/ui'
import { initials, formatDate, money } from '@/utils'
import Icon from '@/components/Icon.vue'
import Badge from '@/components/Badge.vue'

const loading = ref(true)
const s = ref({ students: 0, courses: 0, instructors: 0, enrollments: 0, pending: 0, active: 0, completed: 0, paid: 0 })
const recent = ref([])

const total = async (path) => (await http(path)).meta.total

onMounted(async () => {
  try {
    const [students, courses, instructors, enrollments, pending, active, completed, paid, rec] = await Promise.all([
      total('/students?per_page=1'),
      total('/courses?per_page=1'),
      total('/instructors?per_page=1'),
      total('/enrollments?per_page=1'),
      total('/enrollments?status=pending&per_page=1'),
      total('/enrollments?status=active&per_page=1'),
      total('/enrollments?status=completed&per_page=1'),
      total('/enrollments?payment_status=paid&per_page=1'),
      http('/enrollments?per_page=5'),
    ])
    s.value = { students, courses, instructors, enrollments, pending, active, completed, paid }
    recent.value = rec.data
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
})

const cards = computed(() => [
  { label: 'Étudiants', value: s.value.students, icon: 'users', color: 'indigo' },
  { label: 'Cours', value: s.value.courses, icon: 'book', color: 'violet' },
  { label: 'Formateurs', value: s.value.instructors, icon: 'award', color: 'amber' },
  { label: 'Inscriptions', value: s.value.enrollments, icon: 'clipboard', color: 'green' },
])

const pct = (n) => (s.value.enrollments ? Math.round((n / s.value.enrollments) * 100) : 0)
</script>

<template>
  <div class="page-head">
    <div>
      <h1>Bonjour, {{ auth.user?.name }}</h1>
      <p>Voici un aperçu de votre école aujourd'hui.</p>
    </div>
  </div>

  <div class="stats">
    <div v-for="c in cards" :key="c.label" class="card stat">
      <div class="stat-icon" :class="c.color"><Icon :name="c.icon" :size="22" /></div>
      <div>
        <div v-if="loading" class="sk" style="width: 50px; height: 28px"></div>
        <strong v-else>{{ c.value }}</strong>
        <span>{{ c.label }}</span>
      </div>
    </div>
  </div>

  <div class="two">
    <div class="card pad">
      <h3 class="title">Répartition des inscriptions</h3>
      <div class="bar-row">
        <div class="top"><span>En attente</span><span>{{ s.pending }} · {{ pct(s.pending) }}%</span></div>
        <div class="bar"><i class="amber" :style="{ width: pct(s.pending) + '%' }"></i></div>
      </div>
      <div class="bar-row">
        <div class="top"><span>Actives</span><span>{{ s.active }} · {{ pct(s.active) }}%</span></div>
        <div class="bar"><i class="blue" :style="{ width: pct(s.active) + '%' }"></i></div>
      </div>
      <div class="bar-row">
        <div class="top"><span>Terminées</span><span>{{ s.completed }} · {{ pct(s.completed) }}%</span></div>
        <div class="bar"><i class="green" :style="{ width: pct(s.completed) + '%' }"></i></div>
      </div>
      <div class="bar-row" style="margin-bottom: 0">
        <div class="top"><span>Payées</span><span>{{ s.paid }} · {{ pct(s.paid) }}%</span></div>
        <div class="bar"><i class="violet" :style="{ width: pct(s.paid) + '%' }"></i></div>
      </div>
    </div>

    <div class="card pad">
      <h3 class="title">Dernières inscriptions</h3>
      <div v-if="!loading && recent.length === 0" class="empty">Aucune inscription pour le moment.</div>
      <div v-for="e in recent" :key="e.id" class="list-item">
        <div class="avatar sm">{{ initials(e.student?.name) }}</div>
        <div class="grow">
          <strong>{{ e.student?.name }}</strong>
          <small class="muted">{{ e.course?.title }} · {{ money(e.course?.price ?? 0) }} · {{ formatDate(e.created_at) }}</small>
        </div>
        <Badge :value="e.status" />
      </div>
    </div>
  </div>
</template>