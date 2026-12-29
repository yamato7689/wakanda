import { visibleModules, modulePath } from '../modules'

// Enlaces del menú lateral, generados a partir del catálogo de módulos
export const menuFor = (isAdmin) => [
  { path: '/', name: 'Inicio', icon: 'home' },
  ...visibleModules(isAdmin).map((m) => ({
    path: modulePath(m),
    name: m.name,
    icon: m.icon,
    soon: m.status === 'pronto',
  })),
  ...(isAdmin ? [{ path: '/acceso', name: 'Acceso', icon: 'lock' }] : []),
]

// Páginas a las que se puede volver después de iniciar sesión
export const destinations = ['/mis-pagos', ...menuFor(true).map((r) => r.path)]
