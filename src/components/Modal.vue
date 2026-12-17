<script setup>
import Icon from './Icon.vue'
defineProps({ open: Boolean, title: String, width: { type: String, default: '500px' } })
defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="overlay" @mousedown.self="$emit('close')">
        <div class="modal" :style="{ maxWidth: width }" role="dialog" aria-modal="true">
          <header class="modal-head">
            <h3>{{ title }}</h3>
            <button class="icon-btn" type="button" @click="$emit('close')"><Icon name="x" /></button>
          </header>
          <div class="modal-body"><slot /></div>
          <footer v-if="$slots.footer" class="modal-foot"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>