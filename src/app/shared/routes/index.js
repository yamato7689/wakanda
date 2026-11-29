import { modules, modulePath } from '../modules'

// Enlaces del menú lateral, generados a partir del catálogo de módulos
export const routes = [
  { path: '/', name: 'Inicio', icon: 'home' },
  ...modules.map((m) => ({
    path: modulePath(m),
    name: m.name,
    icon: m.icon,
    soon: m.status === 'pronto',
  })),
]
