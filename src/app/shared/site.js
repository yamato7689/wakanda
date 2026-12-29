// Los clientes entran por un dominio propio, conectado en Firebase Hosting. Solo
// cambia el título y la forma de iniciar sesión: qué ve cada cuenta depende de
// sus permisos, no del dominio. El nombre del dominio no se escribe
// aquí: cambiarlo no exige tocar el código.
const FAMILY_HOSTS = /(^|\.)(web\.app|firebaseapp\.com|localhost)$|^127\.0\.0\.1$/

export const isClientHost = (hostname) => !FAMILY_HOSTS.test(hostname)

export const isClientSite = isClientHost(window.location.hostname)
