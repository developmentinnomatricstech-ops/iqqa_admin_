import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui'
import { setAccessToken } from '../../services/apiClient'
<<<<<<< HEAD
import { getProfile, login, logout, readSession, saveProfile } from './auth.service'
=======
import { demoSellerId } from '../../data/mock'
import { setDemoWorkspace } from '../../services/localData'
import { getProfile, login, logout, readSession, registerSeller, saveProfile } from './auth.service'
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3

const AuthContext = createContext(null)

function applySession(value) {
  setAccessToken(value?.accessToken)
<<<<<<< HEAD
  return value ? { user: value.user } : null
=======
  setDemoWorkspace(value?.user.id)
  return value ? { user: { ...value.user, sellerId: demoSellerId } } : null
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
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
<<<<<<< HEAD
=======
    registerSeller: async (fields) => setSession(applySession(await registerSeller(fields))),
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
    signOut,
    loadProfile: getProfile,
    updateProfile: async (values) => {
      const user = await saveProfile(values)
<<<<<<< HEAD
      setSession((current) => current?.user.id === user.id ? { user } : current)
=======
      setSession((current) => current?.user.id === user.id ? { user: { ...current.user, ...user } } : current)
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
      return user
    },
  }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

export function SessionStatus({ loading, error, retry }) {
  return <div className="grid min-h-dvh place-items-center p-4">
    <div className="panel p-5 text-center text-sm">
      {loading ? <p role="status">Checking your session…</p> : <>
        <p role="alert" className="mb-3 text-red-700">{error}</p>
        <Button onClick={retry}>Try again</Button>
      </>}
    </div>
  </div>
}

export function ProtectedRoute() {
  const auth = useAuth()
  const location = useLocation()
  if (auth.loading || auth.error) return <SessionStatus {...auth} />
  return auth.session ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}
