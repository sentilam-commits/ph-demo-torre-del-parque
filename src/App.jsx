import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminDashboard } from './components/AdminDashboard'
import { LoginScreen } from './components/LoginScreen'
import { OwnerPortal } from './components/OwnerPortal'
import { createDataStore } from './lib/dataStore'

function App() {
  const store = useMemo(() => createDataStore(), [])
  const [viewer, setViewer] = useState(null)
  const [data, setData] = useState(null)
  const [booting, setBooting] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshData = useCallback(
    async (profile = viewer) => {
      if (!profile) return
      setLoading(true)
      try {
        const nextData = await store.loadData(profile)
        setData(nextData)
        setError('')
      } catch (err) {
        setError(err.message || 'No se pudo cargar la información.')
      } finally {
        setLoading(false)
      }
    },
    [store, viewer],
  )

  useEffect(() => {
    let mounted = true

    async function boot() {
      try {
        const profile = await store.getCurrentSession()
        if (!mounted || !profile) return
        setViewer(profile)
        const nextData = await store.loadData(profile)
        if (mounted) setData(nextData)
      } catch (err) {
        if (mounted) setError(err.message || 'No se pudo iniciar la sesión.')
      } finally {
        if (mounted) setBooting(false)
      }
    }

    boot()
    return () => {
      mounted = false
    }
  }, [store])

  async function handleLogin(role) {
    setLoading(true)
    setError('')
    try {
      const profile = await store.signInAs(role)
      const nextData = await store.loadData(profile)
      setViewer(profile)
      setData(nextData)
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOut() {
    await store.signOut()
    setViewer(null)
    setData(null)
    setError('')
  }

  const actions = {
    addCharge: async (payload) => {
      await store.addCharge(viewer, payload)
      await refreshData()
    },
    approvePayment: async (paymentId) => {
      await store.approvePayment(viewer, paymentId)
      await refreshData()
    },
    rejectPayment: async (paymentId, reason) => {
      await store.rejectPayment(viewer, paymentId, reason)
      await refreshData()
    },
    registerPayment: async (payload) => {
      await store.registerPayment(viewer, payload)
      await refreshData()
    },
    createAnnouncement: async (payload) => {
      await store.createAnnouncement(viewer, payload)
      await refreshData()
    },
  }

  if (booting) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/10 px-5 py-4 text-sm shadow-2xl">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-300" />
          Preparando demo...
        </div>
      </main>
    )
  }

  if (!viewer || !data) {
    return (
      <LoginScreen
        error={error}
        loading={loading}
        mode={store.mode}
        onLogin={handleLogin}
      />
    )
  }

  if (viewer.role === 'admin') {
    return (
      <AdminDashboard
        actions={actions}
        data={data}
        error={error}
        loading={loading}
        onRefresh={() => refreshData()}
        onSignOut={handleSignOut}
        viewer={viewer}
      />
    )
  }

  return (
    <OwnerPortal
      actions={actions}
      data={data}
      error={error}
      loading={loading}
      onRefresh={() => refreshData()}
      onSignOut={handleSignOut}
      viewer={viewer}
    />
  )
}

export default App
