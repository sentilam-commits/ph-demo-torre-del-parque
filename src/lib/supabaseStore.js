import { demoCredentials, supabase } from './supabaseClient'

const receiptsBucket = 'payment-receipts'

export function createSupabaseStore() {
  return {
    mode: 'supabase',
    async getCurrentSession() {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      if (!data.session?.user) return null
      return getProfile(data.session.user.id)
    },
    async signInAs(role) {
      const credentials = demoCredentials[role]
      const { data, error } = await supabase.auth.signInWithPassword(credentials)
      if (error) {
        throw new Error(
          `No se pudo entrar como ${role === 'admin' ? 'administrador' : 'propietario'}. Revisa los usuarios demo en Supabase.`,
        )
      }
      return getProfile(data.user.id)
    },
    async signOut() {
      await supabase.auth.signOut()
    },
    async loadData(profile) {
      const buildingId = profile.buildingId
      const [building, profiles, units, charges, payments, paymentAllocations, announcements] =
        await Promise.all([
          selectOne('buildings', (query) => query.eq('id', buildingId)),
          selectMany('profiles', (query) => query.eq('building_id', buildingId).order('full_name')),
          selectMany('units', (query) => query.eq('building_id', buildingId).order('code')),
          selectMany('charges', (query) =>
            query.eq('building_id', buildingId).is('voided_at', null).order('due_date'),
          ),
          selectMany('payments', (query) =>
            query.eq('building_id', buildingId).order('submitted_at', { ascending: false }),
          ),
          selectMany('payment_allocations', (query) => query.order('created_at')),
          selectMany('announcements', (query) =>
            query.eq('building_id', buildingId).order('published_at', { ascending: false }),
          ),
        ])

      const mappedPayments = await Promise.all(payments.map(withSignedReceiptUrl))

      return {
        building: mapBuilding(building),
        profiles: profiles.map(mapProfile),
        units: units.map(mapUnit),
        charges: charges.map(mapCharge),
        payments: mappedPayments.map(mapPayment),
        paymentAllocations: paymentAllocations.map(mapAllocation),
        announcements: announcements.map(mapAnnouncement),
      }
    },
    async addCharge(viewer, payload) {
      const { error } = await supabase.from('charges').insert({
        building_id: viewer.buildingId,
        unit_id: payload.unitId,
        type: payload.type,
        title: payload.title,
        description: payload.description || '',
        amount: Number(payload.amount),
        due_date: payload.dueDate,
        period_month: null,
        created_by: viewer.id,
      })
      if (error) throw error
    },
    async registerPayment(viewer, payload) {
      const paymentId = crypto.randomUUID()
      const safeName = payload.file.name.replace(/[^\w.-]+/g, '-').toLowerCase()
      const receiptPath = `${viewer.id}/${paymentId}/${safeName}`

      const { error: uploadError } = await supabase.storage
        .from(receiptsBucket)
        .upload(receiptPath, payload.file, {
          contentType: payload.file.type,
          upsert: false,
        })
      if (uploadError) throw uploadError

      const { error } = await supabase.from('payments').insert({
        id: paymentId,
        building_id: viewer.buildingId,
        unit_id: payload.unitId,
        submitted_by: viewer.id,
        amount: Number(payload.amount),
        receipt_path: receiptPath,
        receipt_mime_type: payload.file.type,
        status: 'pending',
      })
      if (error) throw error
    },
    async approvePayment(_viewer, paymentId) {
      const { error } = await supabase.rpc('approve_payment', {
        target_payment_id: paymentId,
      })
      if (error) throw error
    },
    async rejectPayment(_viewer, paymentId, reason = '') {
      const { error } = await supabase.rpc('reject_payment', {
        target_payment_id: paymentId,
        reason: reason || 'Comprobante rechazado por administracion.',
      })
      if (error) throw error
    },
    async createAnnouncement(viewer, payload) {
      const { error } = await supabase.from('announcements').insert({
        building_id: viewer.buildingId,
        title: payload.title,
        body: payload.body,
        created_by: viewer.id,
      })
      if (error) throw error
    },
  }
}

async function getProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return mapProfile(data)
}

async function selectOne(table, apply) {
  const query = supabase.from(table).select('*')
  const { data, error } = await apply(query).single()
  if (error) throw error
  return data
}

async function selectMany(table, apply) {
  const query = supabase.from(table).select('*')
  const { data, error } = await apply(query)
  if (error) throw error
  return data || []
}

async function withSignedReceiptUrl(payment) {
  if (!payment.receipt_path) return payment
  const { data } = await supabase.storage
    .from(receiptsBucket)
    .createSignedUrl(payment.receipt_path, 60 * 10)
  return { ...payment, receipt_url: data?.signedUrl || null }
}

function mapBuilding(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    currency: row.currency,
    createdAt: row.created_at,
  }
}

function mapProfile(row) {
  return {
    id: row.id,
    buildingId: row.building_id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    createdAt: row.created_at,
  }
}

function mapUnit(row) {
  return {
    id: row.id,
    buildingId: row.building_id,
    ownerId: row.owner_id,
    code: row.code,
    floor: row.floor,
    monthlyFee: Number(row.monthly_fee),
    createdAt: row.created_at,
  }
}

function mapCharge(row) {
  return {
    id: row.id,
    buildingId: row.building_id,
    unitId: row.unit_id,
    type: row.type,
    title: row.title,
    description: row.description,
    amount: Number(row.amount),
    dueDate: row.due_date,
    periodMonth: row.period_month,
    createdBy: row.created_by,
    createdAt: row.created_at,
    voidedAt: row.voided_at,
  }
}

function mapPayment(row) {
  return {
    id: row.id,
    buildingId: row.building_id,
    unitId: row.unit_id,
    submittedBy: row.submitted_by,
    amount: Number(row.amount),
    receiptPath: row.receipt_path,
    receiptMimeType: row.receipt_mime_type,
    receiptUrl: row.receipt_url || null,
    status: row.status,
    submittedAt: row.submitted_at,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    rejectionReason: row.rejection_reason,
  }
}

function mapAllocation(row) {
  return {
    id: row.id,
    paymentId: row.payment_id,
    chargeId: row.charge_id,
    amount: Number(row.amount),
    createdAt: row.created_at,
  }
}

function mapAnnouncement(row) {
  return {
    id: row.id,
    buildingId: row.building_id,
    title: row.title,
    body: row.body,
    publishedAt: row.published_at,
    createdBy: row.created_by,
  }
}
