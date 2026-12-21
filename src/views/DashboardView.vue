<script setup>
import { ref, onMounted } from 'vue'
import { http } from '@/api/http'
import { auth } from '@/stores/auth'
import { formatDate, prix, statuts } from '@/utils'

const compteurs = ref(null)
const recentes = ref([])
const erreur = ref('')

async function total(chemin) {
  const rep = await http(chemin)
  return rep.meta.total
}

function pourcentage(n) {
  if (!compteurs.value.inscriptions) return 0
  return Math.round((n / compteurs.value.inscriptions) * 100)
}

onMounted(async () => {
  try {
    compteurs.value = {
      etudiants: await total('/students?per_page=1'),
      cours: await total('/courses?per_page=1'),
      formateurs: await total('/instructors?per_page=1'),
      inscriptions: await total('/enrollments?per_page=1'),
      enAttente: await total('/enrollments?status=pending&per_page=1'),
      actives: await total('/enrollments?status=active&per_page=1'),
      terminees: await total('/enrollments?status=completed&per_page=1'),
      payees: await total('/enrollments?payment_status=paid&per_page=1'),
    }
    recentes.value = (await http('/enrollments?per_page=5')).data
  } catch (e) {
    erreur.value = e.message
  }
})
</script>

<template>
  <h1>Tableau de bord</h1>
  <p>Bonjour {{ auth.user?.name }}, voici un résumé de l'école.</p>

  <div v-if="erreur" class="erreur">{{ erreur }}</div>

  <template v-if="compteurs">
    <fieldset>
      <legend>Totaux</legend>
      <table style="max-width: 400px">
        <thead><tr><th>Élément</th><th>Nombre</th></tr></thead>
        <tbody>
          <tr><td>Étudiants</td><td>{{ compteurs.etudiants }}</td></tr>
          <tr><td>Cours</td><td>{{ compteurs.cours }}</td></tr>
          <tr><td>Formateurs</td><td>{{ compteurs.formateurs }}</td></tr>
          <tr><td>Inscriptions</td><td>{{ compteurs.inscriptions }}</td></tr>
        </tbody>
      </table>
    </fieldset>

    <fieldset>
      <legend>Répartition des inscriptions</legend>
      <table style="max-width: 400px">
        <thead><tr><th>Catégorie</th><th>Nombre</th><th>%</th></tr></thead>
        <tbody>
          <tr><td>En attente</td><td>{{ compteurs.enAttente }}</td><td>{{ pourcentage(compteurs.enAttente) }} %</td></tr>
          <tr><td>Actives</td><td>{{ compteurs.actives }}</td><td>{{ pourcentage(compteurs.actives) }} %</td></tr>
          <tr><td>Terminées</td><td>{{ compteurs.terminees }}</td><td>{{ pourcentage(compteurs.terminees) }} %</td></tr>
          <tr><td>Payées</td><td>{{ compteurs.payees }}</td><td>{{ pourcentage(compteurs.payees) }} %</td></tr>
        </tbody>
      </table>
    </fieldset>

    <fieldset>
      <legend>Dernières inscriptions</legend>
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
    </fieldset>
  </template>
</template>