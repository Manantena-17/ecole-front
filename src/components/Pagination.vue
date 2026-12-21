<script setup>
defineProps({ meta: Object })
defineEmits(['changer'])
</script>

<template>
  <p class="pagination">
    <button :disabled="meta.current_page <= 1" @click="$emit('changer', meta.current_page - 1)">Précédent</button>
    <span>Page {{ meta.current_page }} sur {{ meta.last_page }} ({{ meta.total }} résultats)</span>
    <button :disabled="meta.current_page >= meta.last_page" @click="$emit('changer', meta.current_page + 1)">Suivant</button>
  </p>
</template>