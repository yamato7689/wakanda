// Los clientes entran por un dominio propio, conectado en Firebase Hosting. La
// familia usa la dirección que da Firebase. El nombre del dominio no se escribe
// aquí: cambiarlo no exige tocar el código.
const FAMILY_HOSTS = /(^|\.)(web\.app|firebaseapp\.com|localhost)$|^127\.0\.0\.1$/

export const isClientHost = (hostname) => !FAMILY_HOSTS.test(hostname)

export const isClientSite = isClientHost(window.location.hostname)
