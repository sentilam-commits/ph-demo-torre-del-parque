import { useMemo, useState } from 'react'
import {
  Bell,
  CheckCircle2,
  FileUp,
  Home,
  LogOut,
  Receipt,
  RefreshCw,
  Upload,
  Wallet,
} from 'lucide-react'
import { Badge } from './Badge'
import { Modal } from './Modal'
import {
  chargeTypeLabels,
  formatDate,
  formatDateTime,
  getAccountMovements,
  getPaymentsForUnit,
  getUnitSummary,
  money,
  paymentStatusLabels,
} from '../lib/accounting'

export function OwnerPortal({
  actions,
  data,
  error,
  loading,
  onRefresh,
  onSignOut,
  viewer,
}) {
  const unit = data.units.find((item) => item.ownerId === viewer.id)
  const summary = useMemo(() => getUnitSummary(data, unit), [data, unit])
  const movements = useMemo(() => getAccountMovements(data, unit.id), [data, unit.id])
  const payments = getPaymentsForUnit(data, unit.id)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-700 text-white">
              <Home size={23} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{data.building.name}</p>
              <h1 className="text-xl font-semibold">Portal del propietario</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-600">
              {viewer.fullName} · {unit.code}
            </span>
            <button className="btn-secondary" disabled={loading} onClick={onRefresh} type="button">
              <RefreshCw size={16} />
              Actualizar
            </button>
            <button className="btn-secondary" onClick={onSignOut} type="button">
              <LogOut size={16} />
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-900 px-5 py-6 text-white sm:px-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-300">Estado de cuenta</p>
                  <h2 className="mt-2 text-3xl font-semibold">{unit.code}</h2>
                  <p className="mt-1 text-slate-300">{viewer.fullName}</p>
                </div>
                <OwnerStatusBadge status={summary.status} />
              </div>
            </div>

            <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-medium text-slate-500">Total pendiente</p>
                <p className="mt-2 text-5xl font-semibold tracking-normal text-slate-950">
                  {money(summary.totalDue)}
                </p>
                {summary.pendingPayments > 0 ? (
                  <p className="mt-3 text-sm text-amber-700">
                    Tienes {money(summary.pendingPayments)} registrado y pendiente de aprobacion.
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Los pagos aprobados se reflejan automaticamente en este saldo.
                  </p>
                )}
              </div>

              <div className="flex items-end">
                <button className="btn-primary w-full sm:w-auto" onClick={() => setPaymentModalOpen(true)} type="button">
                  <FileUp size={18} />
                  Registrar pago
                </button>
              </div>
            </div>
          </div>

          <div className="surface p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-sky-50 text-sky-700">
                <Wallet size={21} />
              </div>
              <div>
                <p className="label">Desglose</p>
                <h2 className="text-lg font-semibold">Que compone tu saldo</h2>
              </div>
            </div>
            <div className="grid gap-3">
              {Object.entries(summary.breakdown).map(([type, amount]) => (
                <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3" key={type}>
                  <span className="text-sm text-slate-600">{chargeTypeLabels[type]}</span>
                  <span className="font-semibold">{money(amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="surface overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
              <Receipt className="text-sky-700" size={21} />
              <h2 className="text-lg font-semibold">Historial de movimientos</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {movements.map((movement) => (
                <OwnerMovement key={movement.id} movement={movement} />
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="surface overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                <CheckCircle2 className="text-emerald-700" size={21} />
                <h2 className="text-lg font-semibold">Mis pagos</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <PaymentStatusRow key={payment.id} payment={payment} />
                ))}
              </div>
            </div>

            <div className="surface overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                <Bell className="text-sky-700" size={21} />
                <h2 className="text-lg font-semibold">Comunicados</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {data.announcements.map((announcement) => (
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
          </div>
        </section>
      </div>

      {paymentModalOpen ? (
        <PaymentModal
          actions={actions}
          loading={loading}
          onClose={() => setPaymentModalOpen(false)}
          summary={summary}
        />
      ) : null}
    </main>
  )
}

function PaymentModal({ actions, loading, onClose, summary }) {
  const [amount, setAmount] = useState(summary.totalDue > 0 ? String(summary.totalDue) : '')
  const [file, setFile] = useState(null)

  async function submit(event) {
    event.preventDefault()
    if (!file) return
    await actions.registerPayment({
      unitId: summary.unit.id,
      amount,
      file,
    })
    onClose()
  }

  return (
    <Modal onClose={onClose} title="Registrar pago">
      <form className="space-y-4" onSubmit={submit}>
        <div className="rounded-lg border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          Saldo actual de {summary.unit.code}: <strong>{money(summary.totalDue)}</strong>
        </div>
        <label className="grid gap-1.5">
          <span className="label">Monto transferido</span>
          <input
            className="input"
            min="0"
            onChange={(event) => setAmount(event.target.value)}
            step="0.01"
            type="number"
            value={amount}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Comprobante</span>
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <Upload className="mx-auto mb-3 text-slate-400" size={26} />
            <input
              accept="image/*,application/pdf"
              className="mx-auto block max-w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sky-700 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              type="file"
            />
            {file ? <p className="mt-3 text-sm font-medium text-slate-700">{file.name}</p> : null}
          </div>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-secondary" onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="btn-primary" disabled={loading || !amount || !file} type="submit">
            Enviar a aprobacion
          </button>
        </div>
      </form>
    </Modal>
  )
}

function OwnerMovement({ movement }) {
  return (
    <article className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_auto]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{movement.title}</h3>
          {movement.kind === 'payment' ? (
            <Badge variant={movement.status}>{paymentStatusLabels[movement.status]}</Badge>
          ) : movement.status === 'paid' ? (
            <Badge variant="approved">Pagado</Badge>
          ) : (
            <Badge variant="neutral">Abierto</Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-500">{movement.description}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {formatDate(movement.date)}
        </p>
      </div>
      <p className={`text-lg font-semibold ${movement.amount < 0 ? 'text-emerald-700' : 'text-slate-950'}`}>
        {money(movement.amount)}
      </p>
    </article>
  )
}

function PaymentStatusRow({ payment }) {
  return (
    <div className="px-5 py-4 text-sm">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="font-semibold">{money(payment.amount)}</span>
        <Badge variant={payment.status}>{paymentStatusLabels[payment.status]}</Badge>
      </div>
      <p className="text-slate-500">{formatDateTime(payment.submittedAt)}</p>
      {payment.receiptUrl ? (
        <a className="mt-3 inline-flex font-semibold text-sky-700" href={payment.receiptUrl} rel="noreferrer" target="_blank">
          Ver comprobante
        </a>
      ) : null}
    </div>
  )
}

function OwnerStatusBadge({ status }) {
  return status === 'current' ? (
    <Badge variant="current">Al dia</Badge>
  ) : (
    <Badge variant="overdue">Saldo pendiente</Badge>
  )
}
