<script setup>
defineProps({ meta: { type: Object, required: true } })
defineEmits(['change'])
</script>

<template>
  <div class="pager">
    <span class="muted">{{ meta.total }} résultat(s) · page {{ meta.current_page }} / {{ meta.last_page }}</span>
    <div class="pager-btns">
      <button class="btn ghost sm" :disabled="meta.current_page <= 1" @click="$emit('change', meta.current_page - 1)">‹ Précédent</button>
      <button class="btn ghost sm" :disabled="meta.current_page >= meta.last_page" @click="$emit('change', meta.current_page + 1)">Suivant ›</button>
    </div>
  </div>
</template>