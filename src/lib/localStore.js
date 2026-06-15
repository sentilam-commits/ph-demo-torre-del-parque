import { createDemoData } from '../data/demoData'
import { getChargeBalance, getOpenChargesOldestFirst } from './accounting'

const storageKey = 'ph-demo-torre-del-parque:v2'
const sessionKey = 'ph-demo-torre-del-parque:session'

export function createLocalStore() {
  return {
    mode: 'demo-local',
    async getCurrentSession() {
      const role = localStorage.getItem(sessionKey)
      if (!role) return null
      return getProfileByRole(readData(), role)
    },
    async signInAs(role) {
      localStorage.setItem(sessionKey, role)
      return getProfileByRole(readData(), role)
    },
    async signOut() {
      localStorage.removeItem(sessionKey)
    },
    async loadData() {
      return readData()
    },
    async addCharge(viewer, payload) {
      assertAdmin(viewer)
      const data = readData()
      data.charges.push({
        id: crypto.randomUUID(),
        buildingId: data.building.id,
        unitId: payload.unitId,
        type: payload.type,
        title: payload.title,
        description: payload.description || '',
        amount: Number(payload.amount),
        dueDate: payload.dueDate,
        periodMonth: null,
        createdBy: viewer.id,
        createdAt: new Date().toISOString(),
        voidedAt: null,
      })
      writeData(data)
    },
    async registerPayment(viewer, payload) {
      const data = readData()
      const unit = data.units.find((item) => item.id === payload.unitId)
      if (!unit || unit.ownerId !== viewer.id) {
        throw new Error('Solo puedes registrar pagos para tu unidad.')
      }

      const paymentId = crypto.randomUUID()
      const receiptUrl = payload.file ? await fileToDataUrl(payload.file) : null

      data.payments.push({
        id: paymentId,
        buildingId: data.building.id,
        unitId: payload.unitId,
        submittedBy: viewer.id,
        amount: Number(payload.amount),
        receiptPath: payload.file ? `local/${paymentId}/${payload.file.name}` : null,
        receiptMimeType: payload.file?.type || null,
        receiptUrl,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        reviewedBy: null,
        reviewedAt: null,
        rejectionReason: null,
      })
      writeData(data)
    },
    async approvePayment(viewer, paymentId) {
      assertAdmin(viewer)
      const data = readData()
      const payment = data.payments.find((item) => item.id === paymentId)
      if (!payment || payment.status !== 'pending') {
        throw new Error('El pago ya no esta pendiente.')
      }

      payment.status = 'approved'
      payment.reviewedBy = viewer.id
      payment.reviewedAt = new Date().toISOString()

      let remaining = Number(payment.amount)
      const openCharges = getOpenChargesOldestFirst(data, payment.unitId)
      openCharges.forEach((charge) => {
        if (remaining <= 0) return
        const currentBalance = getChargeBalance(data, charge)
        const amount = Math.min(currentBalance, remaining)
        data.paymentAllocations.push({
          id: crypto.randomUUID(),
          paymentId: payment.id,
          chargeId: charge.id,
          amount,
          createdAt: new Date().toISOString(),
        })
        remaining -= amount
      })

      writeData(data)
    },
    async rejectPayment(viewer, paymentId, reason = '') {
      assertAdmin(viewer)
      const data = readData()
      const payment = data.payments.find((item) => item.id === paymentId)
      if (!payment || payment.status !== 'pending') {
        throw new Error('El pago ya no esta pendiente.')
      }

      payment.status = 'rejected'
      payment.reviewedBy = viewer.id
      payment.reviewedAt = new Date().toISOString()
      payment.rejectionReason = reason || 'Comprobante rechazado por administracion.'
      writeData(data)
    },
    async createAnnouncement(viewer, payload) {
      assertAdmin(viewer)
      const data = readData()
      data.announcements.unshift({
        id: crypto.randomUUID(),
        buildingId: data.building.id,
        title: payload.title,
        body: payload.body,
        publishedAt: new Date().toISOString(),
        createdBy: viewer.id,
      })
      writeData(data)
    },
  }
}

function readData() {
  const stored = localStorage.getItem(storageKey)
  if (stored) return JSON.parse(stored)
  const data = createDemoData()
  writeData(data)
  return data
}

function writeData(data) {
  localStorage.setItem(storageKey, JSON.stringify(data))
}

function getProfileByRole(data, role) {
  if (role === 'admin') return data.profiles.find((profile) => profile.role === 'admin')
  return data.profiles.find((profile) => profile.email === 'marcela.diaz@example.com')
}

function assertAdmin(viewer) {
  if (viewer?.role !== 'admin') {
    throw new Error('Esta accion requiere perfil administrador.')
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer el comprobante.'))
    reader.readAsDataURL(file)
  })
}
