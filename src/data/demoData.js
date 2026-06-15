const buildingId = 'building-torre-del-parque'

function demoReceiptDataUrl() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="760" height="980" viewBox="0 0 760 980">
    <rect width="760" height="980" fill="#f8fafc"/>
    <rect x="70" y="60" width="620" height="860" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <text x="110" y="140" font-family="Arial" font-size="28" font-weight="700" fill="#0f172a">Banco Nacional de Panama</text>
    <text x="110" y="185" font-family="Arial" font-size="18" fill="#475569">Comprobante de transferencia</text>
    <line x1="110" x2="650" y1="225" y2="225" stroke="#e2e8f0" stroke-width="2"/>
    <text x="110" y="285" font-family="Arial" font-size="18" fill="#64748b">Fecha</text>
    <text x="360" y="285" font-family="Arial" font-size="20" font-weight="700" fill="#0f172a">10 Jun 2026</text>
    <text x="110" y="345" font-family="Arial" font-size="18" fill="#64748b">Beneficiario</text>
    <text x="360" y="345" font-family="Arial" font-size="20" font-weight="700" fill="#0f172a">PH Residencial Torre del Parque</text>
    <text x="110" y="405" font-family="Arial" font-size="18" fill="#64748b">Concepto</text>
    <text x="360" y="405" font-family="Arial" font-size="20" font-weight="700" fill="#0f172a">Cuota mantenimiento Apto 1B</text>
    <text x="110" y="465" font-family="Arial" font-size="18" fill="#64748b">Monto</text>
    <text x="360" y="465" font-family="Arial" font-size="32" font-weight="700" fill="#047857">$130.00</text>
    <rect x="110" y="540" width="540" height="160" rx="16" fill="#ecfeff" stroke="#67e8f9"/>
    <text x="150" y="610" font-family="Arial" font-size="20" font-weight="700" fill="#155e75">Operacion procesada</text>
    <text x="150" y="655" font-family="Arial" font-size="16" fill="#0e7490">Referencia DEMO-TRX-2026-001B</text>
    <text x="110" y="800" font-family="Arial" font-size="14" fill="#64748b">Documento de ejemplo precargado para la demo.</text>
  </svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function createDemoData() {
  const adminId = 'profile-admin-carolina'
  const owners = [
    {
      id: 'profile-sofia-calderon',
      role: 'owner',
      fullName: 'Sofia Calderon',
      email: 'sofia.calderon@example.com',
      phone: '+507 6000-1420',
    },
    {
      id: 'profile-ricardo-vega',
      role: 'owner',
      fullName: 'Ricardo Vega',
      email: 'ricardo.vega@example.com',
      phone: '+507 6000-2281',
    },
    {
      id: 'profile-elena-wong',
      role: 'owner',
      fullName: 'Elena Wong',
      email: 'elena.wong@example.com',
      phone: '+507 6000-5930',
    },
    {
      id: 'profile-luis-herrera',
      role: 'owner',
      fullName: 'Luis Herrera',
      email: 'luis.herrera@example.com',
      phone: '+507 6000-7740',
    },
    {
      id: 'profile-marcela-diaz',
      role: 'owner',
      fullName: 'Marcela Diaz',
      email: 'marcela.diaz@example.com',
      phone: '+507 6000-3102',
    },
    {
      id: 'profile-andres-nunez',
      role: 'owner',
      fullName: 'Andres Nunez',
      email: 'andres.nunez@example.com',
      phone: '+507 6000-9182',
    },
    {
      id: 'profile-valeria-santos',
      role: 'owner',
      fullName: 'Valeria Santos',
      email: 'valeria.santos@example.com',
      phone: '+507 6000-1188',
    },
    {
      id: 'profile-felipe-gomez',
      role: 'owner',
      fullName: 'Felipe Gomez',
      email: 'felipe.gomez@example.com',
      phone: '+507 6000-6715',
    },
    {
      id: 'profile-teresa-lim',
      role: 'owner',
      fullName: 'Teresa Lim',
      email: 'teresa.lim@example.com',
      phone: '+507 6000-4419',
    },
  ]

  const units = [
    ['unit-4b', 'Apto 4B', '4', 145, owners[0].id],
    ['unit-2a', 'Apto 2A', '2', 125, owners[1].id],
    ['unit-5c', 'Apto 5C', '5', 185, owners[2].id],
    ['unit-3a', 'Apto 3A', '3', 95, owners[3].id],
    ['unit-1b', 'Apto 1B', '1', 130, owners[4].id],
    ['unit-6a', 'Apto 6A', '6', 150, owners[5].id],
    ['unit-7d', 'Apto 7D', '7', 160, owners[6].id],
    ['unit-8b', 'Apto 8B', '8', 175, owners[7].id],
    ['unit-9a', 'Apto 9A', '9', 200, owners[8].id],
  ].map(([id, code, floor, monthlyFee, ownerId]) => ({
    id,
    buildingId,
    ownerId,
    code,
    floor,
    monthlyFee,
    createdAt: '2026-01-02T14:00:00.000Z',
  }))

  const charges = [
    charge('charge-4b-jun', 'unit-4b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 145, '2026-06-05'),
    charge('charge-2a-arrears', 'unit-2a', 'arrears', 'Mora acumulada abril y mayo', 'Saldo pendiente de meses anteriores.', 250, '2026-05-31'),
    charge('charge-2a-jun', 'unit-2a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 125, '2026-06-05'),
    charge('charge-5c-jun', 'unit-5c', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 185, '2026-06-05'),
    charge('charge-5c-fachada', 'unit-5c', 'special_assessment', 'Reparacion de fachada', 'Cuota extraordinaria aprobada en asamblea.', 280, '2026-06-20'),
    charge('charge-3a-jun', 'unit-3a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 95, '2026-06-05'),
    charge('charge-3a-fine', 'unit-3a', 'fine', 'Multa por ruido fuera de horario', 'Reporte de seguridad del 2 de junio.', 75, '2026-06-12'),
    charge('charge-1b-may', 'unit-1b', 'arrears', 'Saldo pendiente mayo', 'Mantenimiento pendiente de mayo.', 130, '2026-05-05'),
    charge('charge-1b-jun', 'unit-1b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 130, '2026-06-05'),
    charge('charge-6a-jun', 'unit-6a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 150, '2026-06-05'),
    charge('charge-7d-jun', 'unit-7d', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 160, '2026-06-05'),
    charge('charge-8b-jun', 'unit-8b', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 175, '2026-06-05'),
    charge('charge-9a-jun', 'unit-9a', 'monthly_fee', 'Cuota de mantenimiento junio', 'Cuota mensual del PH.', 200, '2026-06-05'),
  ]

  const payments = [
    payment('payment-4b-approved', 'unit-4b', owners[0].id, 145, 'approved', '2026-06-04T15:20:00.000Z'),
    payment('payment-6a-approved', 'unit-6a', owners[5].id, 150, 'approved', '2026-06-06T16:10:00.000Z'),
    payment('payment-8b-partial', 'unit-8b', owners[7].id, 100, 'approved', '2026-06-07T18:00:00.000Z'),
    {
      ...payment('payment-1b-pending', 'unit-1b', owners[4].id, 130, 'pending', '2026-06-10T14:35:00.000Z'),
      receiptPath: 'demo/payment-1b-pending.svg',
      receiptMimeType: 'image/svg+xml',
      receiptUrl: demoReceiptDataUrl(),
    },
  ]

  const paymentAllocations = [
    allocation('allocation-4b-jun', 'payment-4b-approved', 'charge-4b-jun', 145),
    allocation('allocation-6a-jun', 'payment-6a-approved', 'charge-6a-jun', 150),
    allocation('allocation-8b-jun', 'payment-8b-partial', 'charge-8b-jun', 100),
  ]

  return {
    building: {
      id: buildingId,
      name: 'Residencial Torre del Parque',
      address: 'Via Espana, Ciudad de Panama',
      currency: 'USD',
      createdAt: '2026-01-02T14:00:00.000Z',
    },
    profiles: [
      {
        id: adminId,
        buildingId,
        role: 'admin',
        fullName: 'Carolina Mendez',
        email: 'admin@torreparque.demo',
        phone: '+507 6000-0101',
        createdAt: '2026-01-02T14:00:00.000Z',
      },
      ...owners.map((owner) => ({
        ...owner,
        buildingId,
        createdAt: '2026-01-02T14:00:00.000Z',
      })),
    ],
    units,
    charges,
    payments,
    paymentAllocations,
    announcements: [
      announcement('announcement-ascensor', 'Mantenimiento del ascensor este viernes', 'El ascensor principal estara fuera de servicio de 9:00 a.m. a 12:00 p.m. por mantenimiento preventivo.', '2026-06-12T13:00:00.000Z', adminId),
      announcement('announcement-fumigacion', 'Fumigacion mensual de areas comunes', 'La fumigacion de pasillos y lobby se realizara el sabado 20 de junio a partir de las 8:00 a.m.', '2026-06-08T15:30:00.000Z', adminId),
      announcement('announcement-asamblea', 'Recordatorio de asamblea ordinaria', 'La proxima asamblea se celebrara en el salon social. Se revisara presupuesto y avance de la fachada.', '2026-06-01T20:00:00.000Z', adminId),
    ],
  }
}

function charge(id, unitId, type, title, description, amount, dueDate) {
  return {
    id,
    buildingId,
    unitId,
    type,
    title,
    description,
    amount,
    dueDate,
    periodMonth: type === 'monthly_fee' ? '2026-06-01' : null,
    createdBy: 'profile-admin-carolina',
    createdAt: `${dueDate}T13:00:00.000Z`,
    voidedAt: null,
  }
}

function payment(id, unitId, submittedBy, amount, status, submittedAt) {
  return {
    id,
    buildingId,
    unitId,
    submittedBy,
    amount,
    receiptPath: `demo/${id}.pdf`,
    receiptMimeType: 'application/pdf',
    receiptUrl: null,
    status,
    submittedAt,
    reviewedBy: status === 'pending' ? null : 'profile-admin-carolina',
    reviewedAt: status === 'pending' ? null : submittedAt,
    rejectionReason: null,
  }
}

function allocation(id, paymentId, chargeId, amount) {
  return {
    id,
    paymentId,
    chargeId,
    amount,
    createdAt: '2026-06-10T16:00:00.000Z',
  }
}

function announcement(id, title, body, publishedAt, createdBy) {
  return {
    id,
    buildingId,
    title,
    body,
    publishedAt,
    createdBy,
  }
}
