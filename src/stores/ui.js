import { reactive } from 'vue'

export const ui = reactive({ toasts: [], dialog: null })
let n = 0

export function toast(message, type = 'success') {
  const id = ++n
  ui.toasts.push({ id, message, type })
  setTimeout(() => { ui.toasts = ui.toasts.filter((t) => t.id !== id) }, 4000)
}

export function confirmDialog({ title, message, confirmText = 'Supprimer' }) {
  return new Promise((resolve) => {
    ui.dialog = { title, message, confirmText, resolve }
  })
}