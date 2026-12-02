export function statusLabel(status) {
  return (
    {
      AGENDADO: 'Agendado',
      CONFIRMADO: 'Confirmado',
      EM_ANDAMENTO: 'Em atendimento',
      CONCLUIDO: 'Concluído',
      CANCELADO: 'Cancelado',
    }[status] || status
  )
}

export function statusSeverity(status) {
  return (
    {
      AGENDADO: 'info',
      CONFIRMADO: 'success',
      EM_ANDAMENTO: 'warn',
      CONCLUIDO: 'success',
      CANCELADO: 'danger',
    }[status] || 'secondary'
  )
}

export function formatDate(value, includeTime = true) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' } : {}),
  }).format(new Date(value))
}

export function formatTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value))
}

export function localDateTime(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
