// Los clientes entran por un dominio propio, conectado en Firebase Hosting. Solo
// cambia el título y la forma de iniciar sesión: qué ve cada cuenta depende de
// sus permisos, no del dominio. El nombre del dominio no se escribe
// aquí: cambiarlo no exige tocar el código.
const FAMILY_HOSTS = /(^|\.)(web\.app|firebaseapp\.com|localhost)$|^127\.0\.0\.1$/

export const isClientHost = (hostname) => !FAMILY_HOSTS.test(hostname)

export const isClientSite = isClientHost(window.location.hostname)

// La página nace como «Pagos» (public/index.html). Esto le pone el nombre de la
// plataforma familiar a la pestaña y al icono que se guarda en el celular.
export const showFamilyName = () => {
  document.title = 'Wakanda · Plataforma familiar'
  const manifest = document.querySelector('link[rel="manifest"]')
  if (manifest) manifest.href = `${process.env.PUBLIC_URL}/manifest-familia.json`
}
