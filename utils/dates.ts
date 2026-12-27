export function formatDate(date: string, language: string) {
  return new Date(date.slice(0, 10)).toLocaleDateString(language, { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export function formatTime(date: string, language: string) {
  return new Date(date).toLocaleString(language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function formatRange(start: string | null, end: string | null, language: string) {
  return (start ? formatDate(start, language) : '…') + ' – ' + (end ? formatDate(end, language) : '…')
}

export function toApiDate(value: string, endOfDay = false) {
  return value ? value + (endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z') : null
}
