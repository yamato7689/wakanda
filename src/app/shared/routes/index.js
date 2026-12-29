import { visibleModules, modulePath } from '../modules'

// Páginas del sitio familiar, generadas a partir del catálogo de módulos
export const menuFor = (isAdmin) => [
  { path: '/', name: 'Inicio' },
  ...visibleModules(isAdmin).map((m) => ({
    path: modulePath(m),
    name: m.name,
    soon: m.status === 'pronto',
  })),
  ...(isAdmin ? [{ path: '/acceso', name: 'Acceso' }] : []),
]

// El menú solo lleva a lo que ya funciona; lo demás está en el inicio
export const readyMenuFor = (isAdmin) => menuFor(isAdmin).filter((item) => !item.soon)

// Páginas a las que se puede volver después de iniciar sesión
export const destinations = ['/mis-pagos', ...menuFor(true).map((r) => r.path)]
