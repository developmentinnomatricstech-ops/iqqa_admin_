import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../features/auth/AuthContext'
import { getAccessToken } from './apiClient'

const RealtimeContext = createContext(null)

const TOPIC_MAP = {
  dashboard: ['dashboard'],
  stats: ['dashboard'],
  order: ['orders', 'dashboard', 'payments', 'history'],
  orders: ['orders', 'dashboard', 'payments', 'history'],
  payment: ['payments', 'orders', 'history'],
  payments: ['payments', 'orders', 'history'],
  seller: ['sellers', 'stores', 'dashboard'],
  sellers: ['sellers', 'stores', 'dashboard'],
  store: ['stores', 'sellers', 'dashboard'],
  stores: ['stores', 'sellers', 'dashboard'],
  product: ['products', 'inventory', 'categories', 'dashboard'],
  products: ['products', 'inventory', 'categories', 'dashboard'],
  inventory: ['inventory', 'products', 'dashboard'],
  stock: ['inventory', 'products', 'dashboard'],
  taxonomy: ['categories', 'products'],
  category: ['categories', 'products'],
  categories: ['categories', 'products'],
  partner: ['partners'],
  partners: ['partners'],
  delivery: ['partners', 'orders'],
  banner: ['banners'],
  banners: ['banners'],
  homepage: ['banners'],
  coupon: ['coupons'],
  coupons: ['coupons'],
  offer: ['coupons'],
  offers: ['coupons'],
  zone: ['delivery-charges'],
  zones: ['delivery-charges'],
  'delivery-charges': ['delivery-charges'],
  history: ['history'],
}

function resolveSocketConfig() {
  const explicit = import.meta.env.VITE_SOCKET_URL?.trim()
  const path = import.meta.env.VITE_SOCKET_PATH?.trim() || '/socket.io'
  if (explicit) {
    return { url: explicit, path }
  }
  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim() || ''
  if (/^https?:\/\//i.test(apiBase)) {
    return { url: new URL(apiBase).origin, path }
  }
  return { url: undefined, path }
}

function resolveTopics(eventName, payload) {
  const topics = new Set()
  const explicitTopic = payload?.topic || payload?.resource || payload?.entity
  if (explicitTopic) {
    const key = String(explicitTopic).toLowerCase()
    const mapped = TOPIC_MAP[key] || [key]
    mapped.forEach((t) => topics.add(t))
  }
  const normalized = String(eventName || '').toLowerCase()
  for (const [prefix, mapped] of Object.entries(TOPIC_MAP)) {
    if (normalized === prefix || normalized.startsWith(`${prefix}:`) || normalized.startsWith(`${prefix}.`) || normalized.startsWith(`${prefix}_`)) {
      mapped.forEach((t) => topics.add(t))
    }
  }
  if (topics.size === 0 && /(updated|created|deleted|changed|sync|refresh)/.test(normalized)) {
    topics.add('*')
  }
  return [...topics]
}

export function RealtimeProvider({ children }) {
  const { session } = useAuth()
  const [status, setStatus] = useState('idle') // 'idle' | 'connecting' | 'live' | 'auto-sync'
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [probeVersion, setProbeVersion] = useState(0)
  const listenersRef = useRef(new Set())
  const socketRef = useRef(null)

  const emitTopics = useCallback((incomingTopics) => {
    const list = Array.isArray(incomingTopics) && incomingTopics.length ? incomingTopics : ['*']
    setLastSyncedAt(new Date().toISOString())
    listenersRef.current.forEach((listener) => listener(list))
  }, [])

  useEffect(() => {
    if (!session) {
      socketRef.current?.disconnect()
      socketRef.current = null
      setStatus('idle')
      return
    }

    let cancelled = false
    let socket = null
    const controller = new AbortController()
    const { url, path } = resolveSocketConfig()
    const probeOrigin = url || window.location.origin
    const probeUrl = `${probeOrigin.replace(/\/$/, '')}${path}/?EIO=4&transport=polling`
    let hasConnectedSocket = false

    async function connectSocket() {
      setStatus('connecting')
      try {
        const timeout = setTimeout(() => controller.abort(), 4000)
        const probe = await fetch(probeUrl, { method: 'GET', credentials: 'include', signal: controller.signal })
        clearTimeout(timeout)
        if (cancelled) return
        // Socket.IO servers return 200 (handshake) or 400/401 (engine/auth error).
        // 404/501 means no Socket.IO server is mounted at this path yet.
        if (probe.status === 404 || probe.status === 501) {
          setStatus('auto-sync')
          return
        }
      } catch {
        if (cancelled) return
        setStatus('auto-sync')
        return
      }

      const token = getAccessToken()
      socket = io(url, {
        path,
        withCredentials: true,
        transports: ['websocket', 'polling'],
        auth: token ? { token, role: 'ADMIN' } : { role: 'ADMIN' },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      })
      hasConnectedSocket = true
      socketRef.current = socket

      socket.on('connect', () => {
        if (!cancelled) {
          setStatus('live')
          setLastSyncedAt(new Date().toISOString())
        }
      })

      socket.on('disconnect', () => {
        if (!cancelled) setStatus('auto-sync')
      })

      socket.on('connect_error', () => {
        if (!cancelled) setStatus('auto-sync')
      })

      socket.onAny((eventName, payload) => {
        if (cancelled) return
        const topics = resolveTopics(eventName, payload)
        if (topics.length) emitTopics(topics)
      })
    }

    connectSocket()

    const onTokenRefresh = () => {
      if (hasConnectedSocket && socketRef.current) {
        socketRef.current.auth = { token: getAccessToken(), role: 'ADMIN' }
      }
    }
    window.addEventListener('iqqa-auth-changed', onTokenRefresh)

    return () => {
      cancelled = true
      controller.abort()
      window.removeEventListener('iqqa-auth-changed', onTokenRefresh)
      if (socket) {
        socket.disconnect()
        if (socketRef.current === socket) socketRef.current = null
      }
    }
  }, [session, probeVersion, emitTopics])

  useEffect(() => {
    if (!session) return

    const syncIfVisible = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        emitTopics(['*'])
      }
    }

    // Fallback periodic background sync when Socket.IO is unavailable on the backend
    const intervalId = setInterval(() => {
      if (status !== 'live') syncIfVisible()
    }, 15000)

    window.addEventListener('focus', syncIfVisible)
    window.addEventListener('online', syncIfVisible)
    document.addEventListener('visibilitychange', syncIfVisible)

    return () => {
      clearInterval(intervalId)
      window.removeEventListener('focus', syncIfVisible)
      window.removeEventListener('online', syncIfVisible)
      document.removeEventListener('visibilitychange', syncIfVisible)
    }
  }, [session, status, emitTopics])

  const subscribe = useCallback((listener) => {
    listenersRef.current.add(listener)
    return () => listenersRef.current.delete(listener)
  }, [])

  const refreshNow = useCallback(() => {
    emitTopics(['*'])
    if (status !== 'live') {
      setProbeVersion((v) => v + 1)
    }
  }, [emitTopics, status])

  const value = useMemo(() => ({
    status,
    lastSyncedAt,
    subscribe,
    emitTopics,
    refreshNow,
  }), [status, lastSyncedAt, subscribe, emitTopics, refreshNow])

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
}

export function useRealtime() {
  return useContext(RealtimeContext)
}

export function useRealtimeRefresh(topics, onRefresh) {
  const realtime = useRealtime()
  const callbackRef = useRef(onRefresh)
  callbackRef.current = onRefresh
  const topicKey = Array.isArray(topics) ? topics.join('|') : String(topics || '*')

  useEffect(() => {
    if (!realtime) return
    const wanted = topicKey.split('|').filter(Boolean)
    let timer = null
    return realtime.subscribe((incoming) => {
      const matched = incoming.includes('*') || wanted.includes('*') || incoming.some((t) => wanted.includes(t))
      if (!matched) return
      clearTimeout(timer)
      timer = setTimeout(() => callbackRef.current?.(), 250)
    })
  }, [realtime, topicKey])
}
