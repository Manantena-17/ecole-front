<script setup>
import { watch, onUnmounted } from 'vue'

const props = defineProps({
  ouvert: Boolean,
  titre: String,
  largeur: { type: String, default: '560px' },
})
const emit = defineEmits(['fermer'])

function surEchap(e) {
  if (e.key === 'Escape') emit('fermer')
}

watch(() => props.ouvert, (o) => {
  document.body.style.overflow = o ? 'hidden' : '' // bloque le défilement derrière la fenêtre
  if (o) window.addEventListener('keydown', surEchap)
  else window.removeEventListener('keydown', surEchap)
})

onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', surEchap)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="ouvert" class="fond-modal" @mousedown.self="emit('fermer')">
      <div class="modal" :style="{ maxWidth: largeur }" role="dialog" aria-modal="true" aria-labelledby="modal-titre">
        <header class="modal-haut">
          <h2 id="modal-titre">{{ titre }}</h2>
          <button class="modal-x" type="button" aria-label="Fermer" @click="emit('fermer')">×</button>
        </header>
        <div class="modal-corps"><slot /></div>
        <footer v-if="$slots.pied" class="modal-pied"><slot name="pied" /></footer>
      </div>
    </div>
  </Teleport>
</template>