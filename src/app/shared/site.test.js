import fs from 'fs'
import { FAMILY_HOSTS, isClientHost } from './site'

test('un dominio propio es el sitio de los clientes', () => {
  expect(isClientHost('payments.jonnathan.dev')).toBe(true)
  expect(isClientHost('web.app.jonnathan.dev')).toBe(true)
})

test('las direcciones de Firebase, wakanda.<dominio> y el computador local son de la familia', () => {
  const hosts = ['wakanda.jonnathan.dev', 'wakanda-815df.web.app', 'wakanda-815df--pr4-abc.web.app', 'wakanda-815df.firebaseapp.com', 'localhost', '127.0.0.1']
  hosts.forEach((host) => expect(isClientHost(host)).toBe(false))
})

test('public/index.html usa la misma lista de dominios', () => {
  expect(fs.readFileSync('public/index.html', 'utf8')).toContain(FAMILY_HOSTS.source)
})
