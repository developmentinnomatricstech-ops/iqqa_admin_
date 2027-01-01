import { useEffect, useRef, useState } from 'react'
import { RefreshCw, WifiOff, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Spinner } from './ui'

export default function OfflineModal() {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && !navigator.onLine)
  const [dismissed, setDismissed] = useState(false)
  const [checking, setChecking] = useState(false)
  const dialog = useRef(null)
  const wasOffline = useRef(offline)

  useEffect(() => {
    const goOffline = () => {
      wasOffline.current = true
      setOffline(true)
      setDismissed(false)
    }
    const goOnline = () => {
      const hadDropped = wasOffline.current
      wasOffline.current = false
      setOffline(false)
      setDismissed(false)
      if (hadDropped) toast.success('Back online. Connection restored.')
    }
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  const open = offline && !dismissed

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    else if (!open && element.open) element.close()
  }, [open])

  function recheck() {
    if (checking) return
    setChecking(true)
    if (navigator.onLine) {
      wasOffline.current = false
      setOffline(false)
      setDismissed(false)
      setChecking(false)
      toast.success('Back online. Connection restored.')
      return
    }
    toast.error('Still offline. Check your internet connection.')
    setTimeout(() => setChecking(false), 300)
  }

  if (!open) return null

  return <dialog ref={dialog} role="alertdialog" aria-modal="true" aria-labelledby="offline-title" aria-describedby="offline-desc"
    onCancel={(event) => { event.preventDefault(); setDismissed(true) }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-[0_24px_60px_-12px_#09090b35] backdrop:bg-black/50 backdrop:backdrop-blur-[2px] focus:outline-none dark:shadow-[0_24px_60px_-12px_#00000095]">
    <div className="h-1 w-full bg-accent" aria-hidden="true" />
    <div className="p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="inline-flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/25">
          <WifiOff size={21} aria-hidden="true" />
        </div>
        <Button variant="ghost" aria-label="Dismiss offline notice" className="p-2" onClick={() => setDismissed(true)}>
          <X size={17} />
        </Button>
      </div>
      <h2 id="offline-title" className="text-lg font-extrabold tracking-[-0.02em] text-ink">You&apos;re offline</h2>
      <p id="offline-desc" className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
        No internet connection detected. Check your Wi-Fi or network connection and try again.
      </p>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs font-semibold text-muted">
        <span className="size-2 shrink-0 animate-pulse rounded-full bg-accent" aria-hidden="true" />
        <span>Waiting for internet connection…</span>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
        <Button onClick={() => setDismissed(true)}>Dismiss</Button>
        <Button variant="primary" disabled={checking} onClick={recheck}>
          {checking ? <Spinner size={14} /> : <RefreshCw size={14} />}
          {checking ? 'Checking…' : 'Check connection'}
        </Button>
      </div>
    </div>
  </dialog>
}
