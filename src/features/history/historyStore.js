const STORAGE_KEY = 'iqqa-admin-history-v1'
const MAX_ENTRIES = 300
let actorName = ''

export function setHistoryActor(user) {
  actorName = user?.name || user?.email || ''
}

export function readLocalHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalHistory(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)))
    window.dispatchEvent(new Event('iqqa-history-changed'))
  } catch {}
}

export function appendLocalHistory(entry) {
  const next = [{
    id: `local-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    source: 'Local log',
    actor: actorName || 'Admin',
    ...entry,
  }, ...readLocalHistory()]
  writeLocalHistory(next)
}

export function clearLocalHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(new Event('iqqa-history-changed'))
  } catch {}
}

const routeRules = [
  { match: /^\/auth\/login$/, category: 'Authentication', title: () => 'Admin signed in' },
  { match: /^\/auth\/logout$/, category: 'Authentication', title: () => 'Admin signed out' },
  { match: /^\/auth\/me$/, category: 'Settings', title: () => 'Updated account profile' },
  { match: /^\/auth\/accounts$/, category: 'Settings', title: () => 'Created user account' },
  { match: /^\/sellers\/[^/]+\/review$/, category: 'Sellers', title: () => 'Reviewed seller application' },
  { match: /^\/sellers\/[^/]+\/store$/, category: 'Sellers', title: () => 'Updated seller store' },
  { match: /^\/sellers\/[^/]+\/profile$/, category: 'Sellers', title: () => 'Updated seller profile' },
  { match: /^\/catalog\/sellers\/[^/]+\/stores$/, category: 'Stores', title: () => 'Added seller store' },
  { match: /^\/catalog\/sellers\/[^/]+\/availability$/, category: 'Sellers', title: () => 'Changed seller availability' },
  { match: /^\/catalog\/products\/[^/]+\/review$/, category: 'Products', title: () => 'Reviewed product' },
  { match: /^\/catalog\/products\/[^/]+$/, category: 'Products', title: (m) => m === 'DELETE' ? 'Deleted product' : 'Updated product' },
  { match: /^\/catalog\/taxonomy\/[^/]+\/order$/, category: 'Categories', title: () => 'Reordered categories' },
  { match: /^\/catalog\/taxonomy/, category: 'Categories', title: (m) => m === 'DELETE' ? 'Deleted category entry' : m === 'POST' ? 'Created category entry' : 'Updated category entry' },
  { match: /^\/catalog\/stores\/[^/]+$/, category: 'Stores', title: () => 'Updated store details' },
  { match: /^\/admin\/delivery-applications\/[^/]+\/review$/, category: 'Delivery Partners', title: () => 'Reviewed delivery partner' },
  { match: /^\/admin\/payments\/[^/]+\/refunds$/, category: 'Payments', title: () => 'Issued payment refund' },
  { match: /^\/admin\/delivery-charges/, category: 'Delivery Charges', title: (m) => m === 'DELETE' ? 'Deleted delivery zone' : m === 'POST' ? 'Created delivery zone' : 'Updated delivery zone' },
  { match: /^\/admin\/delivery-finance\/policy$/, category: 'Delivery Finance', title: () => 'Updated delivery earnings policy' },
  { match: /^\/admin\/delivery-finance\/incentives/, category: 'Delivery Finance', title: (m) => m === 'POST' ? 'Created delivery incentive' : 'Updated delivery incentive' },
  { match: /^\/admin\/delivery-finance\/wallets\/[^/]+\/adjustments$/, category: 'Delivery Finance', title: () => 'Recorded partner wallet adjustment' },
  { match: /^\/admin\/delivery-finance\/earnings\/[^/]+\/verification$/, category: 'Delivery Finance', title: () => 'Verified delivery earnings' },
  { match: /^\/admin\/delivery-finance\/cash\/[^/]+\/handovers$/, category: 'Delivery Finance', title: () => 'Recorded COD cash handover' },
  { match: /^\/admin\/delivery-finance\/settlements\/[^/]+\/status$/, category: 'Delivery Finance', title: () => 'Updated partner settlement status' },
  { match: /^\/admin\/delivery-finance\/settlements\/[^/]+\/bank-destination\/reveal$/, category: 'Delivery Finance', title: () => 'Audited bank destination reveal' },
  { match: /^\/admin\/delivery-zones/, category: 'Delivery Charges', title: (m) => m === 'DELETE' ? 'Deleted delivery zone' : m === 'POST' ? 'Created delivery zone' : 'Updated delivery zone' },
  { match: /^\/admin\/checkout\/settings$/, category: 'Settings', title: () => 'Updated checkout settings' },
]

export function recordHttpActivity({ method, url, statusCode, ok, errorMessage }) {
  try {
    const upper = String(method || 'GET').toUpperCase()
    if (['GET', 'HEAD', 'OPTIONS'].includes(upper)) return
    const path = String(url || '').split('?')[0]
    if (!path || path === '/auth/refresh') return

    const rule = routeRules.find((item) => item.match.test(path))
    const category = rule?.category || 'Admin Actions'
    const title = rule ? rule.title(upper) : `${upper} ${path}`
    const status = ok ? 'Completed' : 'Failed'
    const detail = ok
      ? `${upper} ${path}${statusCode ? ` (${statusCode})` : ''}`
      : `${upper} ${path}${statusCode ? ` (${statusCode})` : ''}${errorMessage ? ` — ${errorMessage}` : ''}`

    appendLocalHistory({
      category,
      title,
      detail,
      status,
      reference: path,
    })
  } catch {}
}
