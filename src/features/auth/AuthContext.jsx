import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Button, Spinner } from '../../components/ui'
import { setAccessToken } from '../../services/apiClient'
import { setHistoryActor } from '../history/historyStore'
import { getProfile, login, logout, readSession, saveProfile } from './auth.service'

const AuthContext = createContext(null)

function applySession(value) {
  setAccessToken(value?.accessToken)
  setHistoryActor(value?.user)
  return value ? { user: value.user } : null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    readSession().then((value) => {
      if (active) setSession(applySession(value))
    }).catch((failure) => {
      if (active) setError(failure.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    const expired = () => setSession(applySession(null))
    window.addEventListener('iqqa-session-expired', expired)
    return () => {
      active = false
      window.removeEventListener('iqqa-session-expired', expired)
    }
  }, [retry])

  async function signOut() {
    try {
      await logout()
      setSession(applySession(null))
    } catch (failure) { toast.error(failure.message) }
  }

  return <AuthContext.Provider value={{
    session, loading, error,
    retry: () => { setError(''); setLoading(true); setRetry((attempt) => attempt + 1) },
    signIn: async (identifier, password) => setSession(applySession(await login(identifier, password))),
    signOut,
    loadProfile: getProfile,
    updateProfile: async (values) => {
      const user = await saveProfile(values)
      setHistoryActor(user)
      setSession((current) => current?.user.id === user.id ? { user } : current)
      return user
    },
  }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

export function SessionStatus({ loading, error, retry }) {
  return <div className="grid min-h-dvh place-items-center bg-canvas p-4">
    <div className="panel w-full max-w-sm overflow-hidden shadow-[0_8px_24px_-6px_#09090b12] dark:shadow-[0_12px_32px_-6px_#00000080]">
      {loading && <div className="loading-bar" aria-hidden="true" />}
      <div className="p-6 text-center text-sm">
        {loading ? <div role="status" className="flex flex-col items-center gap-3.5 py-2">
          <div className="relative grid size-12 place-items-center">
            <Spinner size={48} className="absolute inset-0" />
            <img src="/images/iqqa-logo.png" alt="" aria-hidden="true" className="size-8 rounded-lg" />
          </div>
          <p className="font-semibold text-muted">Checking your session…</p>
        </div> : <>
          <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700 dark:border dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">{error}</p>
          <Button onClick={retry}>Try again</Button>
        </>}
      </div>
    </div>
  </div>
}

export function ProtectedRoute() {
  const auth = useAuth()
  const location = useLocation()
  if (auth.loading || auth.error) return <SessionStatus {...auth} />
  return auth.session ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}
