export const chargeTypeLabels = {
  monthly_fee: 'Mantenimiento',
  arrears: 'Mora acumulada',
  special_assessment: 'Cuota extraordinaria',
  fine: 'Multa',
}

export const paymentStatusLabels = {
  pending: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado',
}

const defaultBreakdown = {
  monthly_fee: 0,
  arrears: 0,
  special_assessment: 0,
  fine: 0,
}

export function money(amount = 0, currency = 'USD') {
  return new Intl.NumberFormat('es-PA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0)
}

export function formatDate(value) {
  if (!value) return 'Sin fecha'
  return new Intl.DateTimeFormat('es-PA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(toDisplayDate(value))
}

export function formatDateTime(value) {
  if (!value) return 'Sin fecha'
  return new Intl.DateTimeFormat('es-PA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function toDisplayDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00`)
  }

  return new Date(value)
}

export function getOwnerForUnit(data, unit) {
  return data.profiles.find((profile) => profile.id === unit.ownerId)
}

export function getChargesForUnit(data, unitId) {
  return data.charges.filter((charge) => charge.unitId === unitId && !charge.voidedAt)
}

export function getPaymentsForUnit(data, unitId) {
  return data.payments.filter((payment) => payment.unitId === unitId)
}

export function getChargePaidAmount(data, chargeId) {
  return data.paymentAllocations
    .filter((allocation) => allocation.chargeId === chargeId)
    .filter((allocation) => {
      const payment = data.payments.find((item) => item.id === allocation.paymentId)
      return payment?.status === 'approved'
    })
    .reduce((sum, allocation) => sum + Number(allocation.amount), 0)
}

export function getChargeBalance(data, charge) {
  return Math.max(Number(charge.amount) - getChargePaidAmount(data, charge.id), 0)
}

export function getUnitSummary(data, unit) {
  const charges = getChargesForUnit(data, unit.id)
  const payments = getPaymentsForUnit(data, unit.id)
  const breakdown = { ...defaultBreakdown }

  charges.forEach((charge) => {
    breakdown[charge.type] += getChargeBalance(data, charge)
  })

  const totalDue = Object.values(breakdown).reduce((sum, value) => sum + value, 0)
  const pendingPayments = payments
    .filter((payment) => payment.status === 'pending')
    .reduce((sum, payment) => sum + Number(payment.amount), 0)

  return {
    unit,
    owner: getOwnerForUnit(data, unit),
    totalDue,
    pendingPayments,
    status: totalDue <= 0 ? 'current' : 'overdue',
    breakdown,
  }
}

export function getAllUnitSummaries(data) {
  return data.units.map((unit) => getUnitSummary(data, unit))
}

export function getAccountMovements(data, unitId) {
  const charges = getChargesForUnit(data, unitId).map((charge) => {
    const balance = getChargeBalance(data, charge)
    return {
      id: `charge-${charge.id}`,
      sourceId: charge.id,
      kind: 'charge',
      date: charge.dueDate || charge.createdAt,
      title: charge.title,
      description: charge.description,
      type: charge.type,
      status: balance <= 0 ? 'paid' : 'open',
      amount: Number(charge.amount),
      balance,
    }
  })

  const payments = getPaymentsForUnit(data, unitId).map((payment) => ({
    id: `payment-${payment.id}`,
    sourceId: payment.id,
    kind: 'payment',
    date: payment.reviewedAt || payment.submittedAt,
    title: payment.status === 'approved' ? 'Pago confirmado' : 'Pago registrado',
    description:
      payment.status === 'pending'
        ? 'Pendiente de aprobacion por administracion.'
        : payment.status === 'rejected'
          ? payment.rejectionReason || 'Pago rechazado.'
          : 'Comprobante aprobado.',
    type: 'payment',
    status: payment.status,
    amount: -Number(payment.amount),
    receiptUrl: payment.receiptUrl,
  }))

  return [...charges, ...payments].sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function getOpenChargesOldestFirst(data, unitId) {
  return getChargesForUnit(data, unitId)
    .map((charge) => ({ ...charge, balance: getChargeBalance(data, charge) }))
    .filter((charge) => charge.balance > 0)
    .sort((a, b) => new Date(a.dueDate || a.createdAt) - new Date(b.dueDate || b.createdAt))
}
