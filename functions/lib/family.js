const { email } = require('./billing')

/**
 * Quiénes de la familia entran a los módulos. La lista vive en Firestore y se
 * edita desde /acceso, así los correos nunca pasan por el repositorio.
 */
const createFamily = ({ db, now = () => new Date() }) => {
  const members = db.collection('family')
  const ref = (address) => members.doc(encodeURIComponent(address))

  const list = async () => ({
    members: (await members.orderBy('email').get()).docs.map((d) => ({ email: d.data().email })),
  })
  const add = async (data) => {
    const address = email(data.email)
    await ref(address).set({ email: address, createdAt: now().toISOString() })
    return list()
  }
  const remove = async (data) => {
    await ref(email(data.email)).delete()
    return list()
  }
  const has = async (address) => (await ref(address).get()).exists

  return { list, add, remove, has }
}

module.exports = { createFamily }
