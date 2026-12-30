import { call } from '../../../shared/firebase'

// Las funciones entregan el PDF como texto base64
const save = ({ filename, pdf }) => {
  const bytes = Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0))
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Safari sigue leyendo el archivo un momento después del clic
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

export const downloadAsClient = async (invoice) => save(await call('getDocument', { token: invoice.payToken }))

export const downloadAsAdmin = async (invoice) =>
  save(await call('billingAdmin', { action: 'invoiceDocument', data: { id: invoice.id } }))
