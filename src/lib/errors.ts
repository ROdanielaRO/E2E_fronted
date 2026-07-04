export function getErrorMessage(error: unknown, fallback = 'Ocurrió un error. Intenta nuevamente.'): string {
  const err = error as { response?: { data?: unknown }; message?: string }
  const data = err?.response?.data
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (typeof record.error === 'string') return record.error
    const messages = Object.values(record).filter((v): v is string => typeof v === 'string')
    if (messages.length > 0) return messages.join(' ')
  }
  if (typeof data === 'string' && data.trim() !== '') return data
  if (err?.message === 'Network Error') {
    return 'No se pudo conectar con el servidor. ¿Está encendido el backend en el puerto 8080?'
  }
  return fallback
}
