<script setup>
import { ui } from '@/stores/ui'
import Icon from './Icon.vue'
import Modal from './Modal.vue'

function answer(v) {
  ui.dialog.resolve(v)
  ui.dialog = null
}
</script>

<template>
  <div class="toasts">
    <TransitionGroup name="toast">
      <div v-for="t in ui.toasts" :key="t.id" class="toast" :class="t.type">
        <Icon :name="t.type === 'error' ? 'x' : 'check'" :size="16" />
        <span>{{ t.message }}</span>
      </div>
    </TransitionGroup>
  </div>

  <Modal :open="!!ui.dialog" :title="ui.dialog?.title" width="400px" @close="answer(false)">
    <p style="margin: 0">{{ ui.dialog?.message }}</p>
    <template #footer>
      <button class="btn ghost" @click="answer(false)">Annuler</button>
      <button class="btn danger" @click="answer(true)">{{ ui.dialog?.confirmText }}</button>
    </template>
  </Modal>
</template>