import { useMemo, useState } from 'react'
import {
  Bell,
  Check,
  ClipboardList,
  Eye,
  LayoutDashboard,
  LogOut,
  Plus,
  Receipt,
  Search,
  Users,
  X,
} from 'lucide-react'
import { Badge } from './Badge'
import { Modal } from './Modal'
import {
  chargeTypeLabels,
  formatDate,
  formatDateTime,
  getAccountMovements,
  getAllUnitSummaries,
  getChargeBalance,
  money,
} from '../lib/accounting'

const tabs = [
  ['overview', 'Resumen', LayoutDashboard],
  ['owners', 'Propietarios', Users],
  ['payments', 'Pagos', Receipt],
  ['announcements', 'Comunicados', Bell],
]

export function AdminDashboard({
  actions,
  data,
  error,
  loading,
  onRefresh,
  onSignOut,
  viewer,
}) {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedUnitId, setSelectedUnitId] = useState(data.units[0]?.id)
  const [search, setSearch] = useState('')
  const [chargeModalOpen, setChargeModalOpen] = useState(false)

  const summaries = useMemo(() => getAllUnitSummaries(data), [data])
  const selectedSummary =
    summaries.find((summary) => summary.unit.id === selectedUnitId) || summaries[0]

  const pendingPayments = data.payments
    .filter((payment) => payment.status === 'pending')
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))

  const totalDue = summaries.reduce((sum, summary) => sum + summary.totalDue, 0)
  const pendingAmount = pendingPayments.reduce((sum, payment) => sum + Number(payment.amount), 0)
  const currentCount = summaries.filter((summary) => summary.status === 'current').length
  const overdueCount = summaries.length - currentCount

  const filteredSummaries = summaries.filter((summary) => {
    const text = `${summary.unit.code} ${summary.owner?.fullName}`.toLowerCase()
    return text.includes(search.toLowerCase())
  })

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-sky-800 text-white">
              <ClipboardList size={23} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Panel administrador</p>
              <h1 className="text-xl font-semibold">{data.building.name}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-600">
              {viewer.fullName}
            </span>
            <button className="btn-secondary" disabled={loading} onClick={onRefresh} type="button">
              Actualizar
            </button>
            <button className="btn-secondary" onClick={onSignOut} type="button">
              <LogOut size={17} />
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr]">
        <nav className="h-fit rounded-xl border border-slate-200 bg-white p-2 shadow-sm lg:sticky lg:top-6">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {tabs.map(([id, label, Icon]) => (
              <button
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  activeTab === id
                    ? 'bg-sky-700 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
                key={id}
                onClick={() => setActiveTab(id)}
                type="button"
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
        </nav>

        <section className="space-y-6">
          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          {activeTab === 'overview' ? (
            <OverviewTab
              currentCount={currentCount}
              overdueCount={overdueCount}
              pendingAmount={pendingAmount}
              pendingPayments={pendingPayments}
              summaries={summaries}
              totalDue={totalDue}
            />
          ) : null}

          {activeTab === 'owners' ? (
            <OwnersTab
              data={data}
              filteredSummaries={filteredSummaries}
              onAddCharge={() => setChargeModalOpen(true)}
              onSelectUnit={setSelectedUnitId}
              search={search}
              selectedSummary={selectedSummary}
              setSearch={setSearch}
            />
          ) : null}

          {activeTab === 'payments' ? (
            <PaymentsTab
              actions={actions}
              data={data}
              loading={loading}
              payments={pendingPayments}
            />
          ) : null}

          {activeTab === 'announcements' ? (
            <AnnouncementsTab actions={actions} announcements={data.announcements} loading={loading} />
          ) : null}
        </section>
      </div>

      {chargeModalOpen && selectedSummary ? (
        <ChargeModal
          actions={actions}
          loading={loading}
          onClose={() => setChargeModalOpen(false)}
          summary={selectedSummary}
        />
      ) : null}
    </main>
  )
}

function OverviewTab({ currentCount, overdueCount, pendingAmount, pendingPayments, summaries, totalDue }) {
  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric title="Saldo total por cobrar" value={money(totalDue)} tone="sky" />
        <Metric title="Pagos pendientes" value={money(pendingAmount)} tone="amber" />
        <Metric title="Unidades al dia" value={currentCount} tone="emerald" />
        <Metric title="Unidades con mora" value={overdueCount} tone="rose" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="surface overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold">Estado general de unidades</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Unidad</th>
                  <th className="px-5 py-3">Propietario</th>
                  <th className="px-5 py-3">Saldo</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3">Pago pendiente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summaries.map((summary) => (
                  <tr key={summary.unit.id}>
                    <td className="px-5 py-4 font-semibold">{summary.unit.code}</td>
                    <td className="px-5 py-4 text-slate-600">{summary.owner?.fullName}</td>
                    <td className="px-5 py-4 font-semibold">{money(summary.totalDue)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={summary.status} />
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {summary.pendingPayments > 0 ? money(summary.pendingPayments) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold">Bandeja inmediata</h2>
          </div>
          <div className="space-y-3 p-5">
            {pendingPayments.slice(0, 4).map((payment) => (
              <PaymentMiniCard key={payment.id} payment={payment} />
            ))}
            {pendingPayments.length === 0 ? (
              <p className="text-sm text-slate-500">No hay comprobantes pendientes.</p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  )
}

function OwnersTab({
  data,
  filteredSummaries,
  onAddCharge,
  onSelectUnit,
  search,
  selectedSummary,
  setSearch,
}) {
  return (
    <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Propietarios y unidades</h2>
          <label className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              className="input pl-9"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar unidad o propietario"
              value={search}
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Unidad</th>
                <th className="px-5 py-3">Propietario</th>
                <th className="px-5 py-3">Mantenimiento</th>
                <th className="px-5 py-3">Saldo</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Accion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSummaries.map((summary) => (
                <tr className="hover:bg-slate-50" key={summary.unit.id}>
                  <td className="px-5 py-4 font-semibold">{summary.unit.code}</td>
                  <td className="px-5 py-4 text-slate-600">{summary.owner?.fullName}</td>
                  <td className="px-5 py-4 text-slate-600">{money(summary.unit.monthlyFee)}</td>
                  <td className="px-5 py-4 font-semibold">{money(summary.totalDue)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={summary.status} />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      className="btn-secondary py-2"
                      onClick={() => onSelectUnit(summary.unit.id)}
                      type="button"
                    >
                      <Eye size={16} />
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSummary ? (
        <UnitDetail data={data} onAddCharge={onAddCharge} summary={selectedSummary} />
      ) : null}
    </section>
  )
}

function UnitDetail({ data, onAddCharge, summary }) {
  const charges = data.charges.filter((charge) => charge.unitId === summary.unit.id)
  const movements = getAccountMovements(data, summary.unit.id)

  return (
    <aside className="surface h-fit overflow-hidden">
      <div className="border-b border-slate-200 px-5 py-4">
        <p className="label">Detalle de cuenta</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{summary.unit.code}</h2>
          <StatusBadge status={summary.status} />
        </div>
        <p className="mt-1 text-sm text-slate-500">{summary.owner?.fullName}</p>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="text-sm text-slate-500">Saldo actual</p>
          <p className="mt-1 text-3xl font-semibold">{money(summary.totalDue)}</p>
        </div>

        <div className="grid gap-2">
          {Object.entries(summary.breakdown).map(([type, amount]) => (
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm" key={type}>
              <span className="text-slate-600">{chargeTypeLabels[type]}</span>
              <span className="font-semibold">{money(amount)}</span>
            </div>
          ))}
        </div>

        <button className="btn-primary w-full" onClick={onAddCharge} type="button">
          <Plus size={17} />
          Agregar cargo
        </button>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Cargos abiertos</h3>
          <div className="space-y-2">
            {charges
              .filter((charge) => getChargeBalance(data, charge) > 0)
              .map((charge) => (
                <div className="rounded-lg border border-slate-200 px-3 py-3 text-sm" key={charge.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{charge.title}</p>
                      <p className="text-xs text-slate-500">{formatDate(charge.dueDate)}</p>
                    </div>
                    <p className="font-semibold">{money(getChargeBalance(data, charge))}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Historial reciente</h3>
          <div className="space-y-3">
            {movements.slice(0, 5).map((movement) => (
              <MovementRow key={movement.id} movement={movement} />
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}

function PaymentsTab({ actions, data, loading, payments }) {
  async function approve(paymentId) {
    await actions.approvePayment(paymentId)
  }

  async function reject(paymentId) {
    const reason = window.prompt('Motivo del rechazo', 'Comprobante ilegible o monto no coincide.')
    if (reason === null) return
    await actions.rejectPayment(paymentId, reason)
  }

  return (
    <section className="surface overflow-hidden">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold">Pagos pendientes de aprobacion</h2>
      </div>

      <div className="divide-y divide-slate-100">
        {payments.map((payment) => {
          const unit = data.units.find((item) => item.id === payment.unitId)
          const owner = data.profiles.find((profile) => profile.id === unit?.ownerId)

          return (
            <article className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_auto]" key={payment.id}>
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold">{unit?.code}</h3>
                  <Badge variant="pending">Pendiente</Badge>
                </div>
                <p className="text-sm text-slate-600">{owner?.fullName}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Registrado el {formatDateTime(payment.submittedAt)}
                </p>
                <p className="mt-3 text-2xl font-semibold">{money(payment.amount)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                {payment.receiptUrl ? (
                  <a className="btn-secondary" href={payment.receiptUrl} rel="noreferrer" target="_blank">
                    <Eye size={17} />
                    Ver comprobante
                  </a>
                ) : null}
                <button className="btn-primary" disabled={loading} onClick={() => approve(payment.id)} type="button">
                  <Check size={17} />
                  Aprobar
                </button>
                <button className="btn-danger" disabled={loading} onClick={() => reject(payment.id)} type="button">
                  <X size={17} />
                  Rechazar
                </button>
              </div>
            </article>
          )
        })}
        {payments.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            No hay pagos pendientes por revisar.
          </div>
        ) : null}
      </div>
    </section>
  )
}

function AnnouncementsTab({ actions, announcements, loading }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (!title.trim() || !body.trim()) return
    await actions.createAnnouncement({ title: title.trim(), body: body.trim() })
    setTitle('')
    setBody('')
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <form className="surface h-fit space-y-4 p-5" onSubmit={submit}>
        <div>
          <p className="label">Nuevo comunicado</p>
          <h2 className="mt-1 text-lg font-semibold">Publicar aviso al edificio</h2>
        </div>
        <label className="grid gap-1.5">
          <span className="label">Titulo</span>
          <input className="input" onChange={(event) => setTitle(event.target.value)} value={title} />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Mensaje</span>
          <textarea
            className="input min-h-32 resize-y"
            onChange={(event) => setBody(event.target.value)}
            value={body}
          />
        </label>
        <button className="btn-primary w-full" disabled={loading || !title || !body} type="submit">
          <Bell size={17} />
          Publicar
        </button>
      </form>

      <div className="surface overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Comunicados publicados</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {announcements.map((announcement) => (
            <article className="px-5 py-4" key={announcement.id}>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {formatDate(announcement.publishedAt)}
              </p>
              <h3 className="mt-1 font-semibold">{announcement.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{announcement.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ChargeModal({ actions, loading, onClose, summary }) {
  const [type, setType] = useState('special_assessment')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10))

  async function submit(event) {
    event.preventDefault()
    await actions.addCharge({
      unitId: summary.unit.id,
      type,
      title: title.trim(),
      description: description.trim(),
      amount,
      dueDate,
    })
    onClose()
  }

  return (
    <Modal onClose={onClose} title={`Agregar cargo a ${summary.unit.code}`}>
      <form className="space-y-4" onSubmit={submit}>
        <label className="grid gap-1.5">
          <span className="label">Tipo</span>
          <select className="input" onChange={(event) => setType(event.target.value)} value={type}>
            <option value="special_assessment">Cuota extraordinaria</option>
            <option value="fine">Multa</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="label">Titulo</span>
          <input className="input" onChange={(event) => setTitle(event.target.value)} value={title} />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Descripcion</span>
          <textarea className="input min-h-24 resize-y" onChange={(event) => setDescription(event.target.value)} value={description} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="label">Monto</span>
            <input className="input" min="0" onChange={(event) => setAmount(event.target.value)} step="0.01" type="number" value={amount} />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Vencimiento</span>
            <input className="input" onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} />
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-secondary" onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="btn-primary" disabled={loading || !title || !amount} type="submit">
            Guardar cargo
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Metric({ title, value, tone }) {
  const tones = {
    sky: 'bg-sky-50 text-sky-800',
    amber: 'bg-amber-50 text-amber-800',
    emerald: 'bg-emerald-50 text-emerald-800',
    rose: 'bg-rose-50 text-rose-800',
  }

  return (
    <div className="surface p-5">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className={`mt-3 inline-flex rounded-lg px-3 py-2 text-2xl font-semibold ${tones[tone]}`}>
        {value}
      </p>
    </div>
  )
}

function PaymentMiniCard({ payment }) {
  return (
    <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900">{money(payment.amount)}</p>
        <Badge variant="pending">Pendiente</Badge>
      </div>
      <p className="mt-1 text-xs text-slate-500">{formatDateTime(payment.submittedAt)}</p>
    </div>
  )
}

function MovementRow({ movement }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <div className="min-w-0">
        <p className="truncate font-medium">{movement.title}</p>
        <p className="text-xs text-slate-500">{formatDate(movement.date)}</p>
      </div>
      <p className={`font-semibold ${movement.amount < 0 ? 'text-emerald-700' : 'text-slate-900'}`}>
        {money(movement.amount)}
      </p>
    </div>
  )
}

function StatusBadge({ status }) {
  return status === 'current' ? (
    <Badge variant="current">Al dia</Badge>
  ) : (
    <Badge variant="overdue">Con mora</Badge>
  )
}
