import { dueIn } from './format'

test('dice en palabras cuánto falta para la fecha límite', () => {
  const now = '2026-12-29'
  expect(dueIn('2026-12-29', now)).toBe('Vence hoy')
  expect(dueIn('2026-12-30', now)).toBe('Vence mañana')
  expect(dueIn('2027-01-03', now)).toBe('Vence en 5 días')
  expect(dueIn('2026-12-28', now)).toBe('Venció ayer')
  expect(dueIn('2026-12-20', now)).toBe('Venció hace 9 días')
})
