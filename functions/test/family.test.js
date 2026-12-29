// Necesita el emulador de Firestore: ver docs/cobros.md
const test = require('node:test')
const assert = require('node:assert/strict')
const { createFamily } = require('../lib/family')

test('da y quita acceso a un familiar', { skip: !process.env.FIRESTORE_EMULATOR_HOST && 'sin emulador de Firestore' }, async () => {
  const { initializeApp } = require('firebase-admin/app')
  const { getFirestore } = require('firebase-admin/firestore')
  const family = createFamily({ db: getFirestore(initializeApp({ projectId: `demo-family-${Date.now()}` }, 'family')) })

  assert.equal(await family.has('ana@x.co'), false)
  await family.add({ email: ' Ana@X.co ' })
  await family.add({ email: 'ana@x.co' })
  assert.deepEqual((await family.list()).members, [{ email: 'ana@x.co' }])
  assert.equal(await family.has('ana@x.co'), true)
  assert.equal(await family.has('cliente@x.co'), false)
  await assert.rejects(family.add({ email: 'sin-arroba' }), /correo no es válido/)

  await family.remove({ email: 'ana@x.co' })
  assert.equal(await family.has('ana@x.co'), false)
})
