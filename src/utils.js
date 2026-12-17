export const CURRENCY = 'Ar' // change en '€' si tu préfères

export const money = (v) => `${Number(v).toLocaleString('fr-FR')} ${CURRENCY}`

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export const STATUS = {
  pending: ['En attente', 'amber'],
  active: ['Actif', 'blue'],
  completed: ['Terminé', 'green'],
  unpaid: ['Impayé', 'red'],
  paid: ['Payé', 'green'],
}