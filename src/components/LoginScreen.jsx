import {
  Building2,
  CheckCircle2,
  Home,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react'

export function LoginScreen({ error, loading, mode, onLogin }) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="space-y-8">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-sky-100">
            <Building2 size={18} />
            Residencial Torre del Parque
          </div>

          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
              Administracion clara para propietarios y juntas de condominio.
            </h1>
            <p className="text-lg leading-8 text-slate-300">
              Portal demo para consultar saldos, registrar comprobantes y aprobar pagos
              con trazabilidad.
            </p>
          </div>

          <div className="grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ['Cuentas claras', Wallet],
              ['Pagos verificables', CheckCircle2],
              ['Comunicados al dia', Sparkles],
            ].map(([label, Icon]) => (
              <div
                className="rounded-xl border border-white/10 bg-white/10 px-4 py-4 text-sm font-medium text-slate-100"
                key={label}
              >
                <Icon className="mb-3 text-sky-200" size={22} />
                {label}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white p-5 text-slate-950 shadow-2xl sm:p-7">
          <div className="mb-6 space-y-2">
            <p className="label">Ingreso rapido</p>
            <h2 className="text-2xl font-semibold">Selecciona una vista demo</h2>
            <p className="text-sm leading-6 text-slate-500">
              {mode === 'supabase'
                ? 'Conectado a Supabase con usuarios de prueba.'
                : 'Modo demo local activo. Los cambios se guardan en este navegador.'}
            </p>
          </div>

          {error ? (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <div className="grid gap-3">
            <button
              className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-sky-200 hover:bg-sky-50 disabled:opacity-60"
              disabled={loading}
              onClick={() => onLogin('admin')}
              type="button"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-700 text-white">
                  <ShieldCheck size={22} />
                </span>
                <span>
                  <span className="block font-semibold text-slate-950">
                    Entrar como Administrador
                  </span>
                  <span className="block text-sm text-slate-500">
                    Panel interno y conciliacion de pagos
                  </span>
                </span>
              </span>
              <span className="text-sm font-semibold text-sky-700">Abrir</span>
            </button>

            <button
              className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-emerald-200 hover:bg-emerald-50 disabled:opacity-60"
              disabled={loading}
              onClick={() => onLogin('owner')}
              type="button"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-700 text-white">
                  <Home size={22} />
                </span>
                <span>
                  <span className="block font-semibold text-slate-950">
                    Entrar como Propietario
                  </span>
                  <span className="block text-sm text-slate-500">
                    Estado de cuenta y comprobantes
                  </span>
                </span>
              </span>
              <span className="text-sm font-semibold text-emerald-700">Abrir</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
