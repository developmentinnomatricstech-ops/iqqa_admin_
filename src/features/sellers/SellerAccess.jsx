import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { SessionStatus } from '../auth/AuthContext'
import { getSeller } from './sellers.service'

export default function SellerAccess() {
  const [seller, setSeller] = useState(null)
  const [error, setError] = useState('')
  const [attempt, retry] = useState(0)

  useEffect(() => {
    let active = true
    let refreshing = false
    async function update() {
      if (refreshing) return
      refreshing = true
      try {
        const record = await getSeller()
        if (active) { setSeller(record); setError('') }
      } catch (failure) {
        if (active) setError(failure.message)
      } finally { refreshing = false }
    }
    update()
    window.addEventListener('focus', update)
    const timer = setInterval(update, 30000)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', update)
    }
  }, [attempt])

  if (error || !seller) return <SessionStatus loading={!error} error={error} retry={() => {
    setError('')
    setSeller(null)
    retry((previous) => previous + 1)
  }} />
  if (seller.status !== 'APPROVED') return <Navigate to="/onboarding" replace />
  return <Outlet context={{ seller, setSeller }} />
}
