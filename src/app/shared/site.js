import { useLayoutEffect } from 'react'

// La familia entra por wakanda.<dominio> o por las direcciones de Firebase; todo
// otro dominio conectado en Firebase Hosting es de los clientes. Solo cambia el
// aspecto y la forma de iniciar sesión: qué ve cada cuenta depende de sus
// permisos, no del dominio.
export const FAMILY_HOSTS = /(^|\.)(web\.app|firebaseapp\.com|localhost)$|^127\.0\.0\.1$|^wakanda\./

export const isClientHost = (hostname) => !FAMILY_HOSTS.test(hostname)

export const isClientSite = isClientHost(window.location.hostname)

// Nombre de quien cobra, como lo ven los clientes
export const PAYEE = 'Jonnathan'

// La barra del navegador en el celular toma el color de fondo de la página
export const paintBrowserBar = () => {
  const background = getComputedStyle(document.documentElement).getPropertyValue('--onyx-950')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', `rgb(${background.trim()})`)
}

// Aspecto de la página: el de los clientes (claro, sin temas) o el de la familia
export const useClientLook = (client) => {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    if (client) {
      dataset.site = 'pagos'
      document.title = 'Pagos'
    } else {
      delete dataset.site
      showFamilyName()
    }
    paintBrowserBar()
  }, [client])
}

// La página nace como «Pagos» (public/index.html). Esto le pone el nombre de la
// plataforma familiar a la pestaña y al icono que se guarda en el celular.
export const showFamilyName = () => {
  document.title = 'Wakanda · Plataforma familiar'
  const manifest = document.querySelector('link[rel="manifest"]')
  if (manifest) manifest.href = `${process.env.PUBLIC_URL}/manifest-familia.json`
}
