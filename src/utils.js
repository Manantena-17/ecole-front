export function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('fr-FR') : '-'
}

export function prix(v) {
  return Number(v).toLocaleString('fr-FR') + ' Ar'
}

export const statuts = {
  pending: 'En attente',
  active: 'Actif',
  completed: 'Terminé',
  unpaid: 'Impayé',
  paid: 'Payé',
}