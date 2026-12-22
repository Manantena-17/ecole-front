<script setup>
import { ref, computed, onMounted } from 'vue'
import { http } from '@/api/http'
import { auth } from '@/stores/auth'
import { formatDate, prix, statuts } from '@/utils'
import Icon from '@/components/Icon.vue'

const donnees = ref(null)
const recentes = ref([])
const erreur = ref('')

async function total(chemin) {
  const rep = await http(chemin)
  return rep.meta.total
}

onMounted(async () => {
  try {
    const [etudiants, formateurs, cours, inscriptions, enAttente, actives, terminees, payees, recents] =
      await Promise.all([
        total('/students?per_page=1'),
        total('/instructors?per_page=1'),
        total('/courses?per_page=1'),
        total('/enrollments?per_page=1'),
        total('/enrollments?status=pending&per_page=1'),
        total('/enrollments?status=active&per_page=1'),
        total('/enrollments?status=completed&per_page=1'),
        total('/enrollments?payment_status=paid&per_page=1'),
        http('/enrollments?per_page=5'),
      ])
    donnees.value = { etudiants, formateurs, cours, inscriptions, enAttente, actives, terminees, payees }
    recentes.value = recents.data
  } catch (e) {
    erreur.value = e.message
  }
})

// Les 6 cartes de statistiques
const cartes = computed(() => {
  const d = donnees.value
  if (!d) return []
  return [
    { libelle: 'Étudiants', valeur: d.etudiants, icone: 'users' },
    { libelle: 'Formateurs', valeur: d.formateurs, icone: 'award' },
    { libelle: 'Cours', valeur: d.cours, icone: 'book' },
    { libelle: 'Inscriptions', valeur: d.inscriptions, icone: 'clipboard' },
    { libelle: 'Inscriptions terminées', valeur: d.terminees, icone: 'check' },
    { libelle: 'Inscriptions payées', valeur: d.payees, icone: 'card' },
  ]
})

// Graphique en barres : inscriptions par statut
const barres = computed(() => {
  const d = donnees.value
  if (!d) return []
  const liste = [
    { nom: 'En attente', valeur: d.enAttente, couleur: '#f0a53a' },
    { nom: 'Actives', valeur: d.actives, couleur: '#2f6fe0' },
    { nom: 'Terminées', valeur: d.terminees, couleur: '#2fa56b' },
  ]
  const max = Math.max(...liste.map((b) => b.valeur), 1)
  return liste.map((b) => ({ ...b, hauteur: Math.round((b.valeur / max) * 85) }))
})

// Anneau : part des inscriptions payées
const pourcentagePaye = computed(() => {
  const d = donnees.value
  if (!d || !d.inscriptions) return 0
  return Math.round((d.payees / d.inscriptions) * 100)
})
const impayees = computed(() => (donnees.value ? donnees.value.inscriptions - donnees.value.payees : 0))
</script>

<template>
  <div class="titre-carte">
    <h1>Dashboard</h1>
    <p>Bonjour {{ auth.user?.name }}, voici le résumé de l'école.</p>
  </div>

  <div v-if="erreur" class="erreur">{{ erreur }}</div>
  <p v-if="!donnees && !erreur" class="petit">Chargement...</p>

  <template v-if="donnees">
    <div class="cartes">
      <div v-for="c in cartes" :key="c.libelle" class="stat">
        <div class="stat-icone"><Icon :nom="c.icone" :taille="22" /></div>
        <div>
          <strong>{{ c.valeur }}</strong>
          <span>{{ c.libelle }}</span>
        </div>
      </div>
    </div>

    <div class="deux">
      <div class="carte">
        <h2>Inscriptions par statut</h2>
        <div class="graph-barres">
          <div v-for="b in barres" :key="b.nom" class="colonne">
            <div class="zone">
              <span class="valeur">{{ b.valeur }}</span>
              <div class="barre-g" :style="{ height: b.hauteur + '%', background: b.couleur }"></div>
            </div>
            <span class="nom">{{ b.nom }}</span>
          </div>
        </div>
      </div>

      <div class="carte">
        <h2>Paiements</h2>
        <div class="anneau-zone">
          <svg viewBox="0 0 42 42" class="anneau">
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#e3e8f0" stroke-width="6" />
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#2f6fe0" stroke-width="6"
                    :stroke-dasharray="pourcentagePaye + ' ' + (100 - pourcentagePaye)" stroke-dashoffset="25" />
            <text x="21" y="23" text-anchor="middle" font-size="7" font-weight="700" fill="#1a2233">{{ pourcentagePaye }}%</text>
          </svg>
          <div class="legende">
            <p><span class="point" style="background: #2f6fe0"></span> Payées : {{ donnees.payees }}</p>
            <p><span class="point" style="background: #e3e8f0"></span> Impayées : {{ impayees }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="carte" style="margin-top: 16px">
      <h2>Dernières inscriptions</h2>
      <table>
        <thead>
          <tr><th>Étudiant</th><th>Cours</th><th>Prix</th><th>Statut</th><th>Date</th></tr>
        </thead>
        <tbody>
          <tr v-for="i in recentes" :key="i.id">
            <td>{{ i.student ? i.student.name : '-' }}</td>
            <td>{{ i.course ? i.course.title : '-' }}</td>
            <td>{{ i.course ? prix(i.course.price) : '-' }}</td>
            <td>{{ statuts[i.status] }}</td>
            <td>{{ formatDate(i.created_at) }}</td>
          </tr>
          <tr v-if="recentes.length === 0"><td colspan="5">Aucune inscription.</td></tr>
        </tbody>
      </table>
    </div>
  </template>
</template>