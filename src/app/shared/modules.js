// Catálogo de módulos de la plataforma. Agregar aquí un módulo nuevo
// lo muestra en el menú lateral y en el panel de inicio.
// status: 'activo' (ya tiene páginas) | 'pronto' (en construcción)
// adminOnly: solo lo ven quienes administran la plataforma
export const modules = [
  {
    id: 'familia',
    name: 'Familia',
    description: 'Calendario compartido, recuerdos y avisos del hogar.',
    icon: 'family',
    status: 'pronto',
  },
  {
    id: 'trabajo',
    name: 'Trabajo',
    description: 'Tareas, proyectos y pendientes de cada miembro.',
    icon: 'work',
    status: 'pronto',
  },
  {
    id: 'estudio',
    name: 'Estudio',
    description: 'Apuntes, metas de aprendizaje y recursos escolares.',
    icon: 'study',
    status: 'pronto',
  },
  {
    id: 'recreacion',
    name: 'Recreación',
    description: 'Planes de fin de semana, juegos, viajes y películas.',
    icon: 'play',
    status: 'pronto',
  },
  {
    id: 'musica',
    name: 'Música',
    description: 'Memoriza acordes y practica en familia.',
    icon: 'music',
    status: 'activo',
    path: '/music/memorization',
  },
  {
    id: 'finanzas',
    name: 'Finanzas',
    description: 'Presupuesto familiar, gastos y metas de ahorro.',
    icon: 'coin',
    status: 'pronto',
  },
  {
    id: 'cobros',
    name: 'Cobros',
    description: 'Clientes, cobros mensuales y pagos con Wompi.',
    icon: 'card',
    status: 'activo',
    path: '/cobros',
    adminOnly: true,
  },
  {
    id: 'salud',
    name: 'Salud',
    description: 'Citas médicas, recordatorios y bienestar.',
    icon: 'heart',
    status: 'pronto',
  },
  {
    id: 'cocina',
    name: 'Cocina',
    description: 'Recetas de la familia y lista de compras.',
    icon: 'chef',
    status: 'pronto',
  },
]

export const visibleModules = (isAdmin) => modules.filter((m) => isAdmin || !m.adminOnly)

export const modulePath = (m) => m.path || `/modulo/${m.id}`
