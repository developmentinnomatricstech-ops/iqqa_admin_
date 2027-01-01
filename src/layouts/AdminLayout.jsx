import { useEffect, useRef, useState } from 'react'
import { ChartNoAxesColumnIncreasing, ChevronLeft, ChevronRight, LayoutGrid, LogOut, Menu, Package, RefreshCw, ShoppingBag, Store, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Button, ConfirmDialog } from '../components/ui'
import { useAuth } from '../features/auth/AuthContext'
import { timestamp } from '../services/format'
import { useRealtime } from '../services/RealtimeContext'
import { ThemeToggle } from '../services/ThemeContext'
import { navigation } from './navigation'

const mobilePrimary = [
  { path: '/', label: 'Home', icon: ChartNoAxesColumnIncreasing },
  { path: '/orders', label: 'Orders', icon: ShoppingBag },
  { path: '/sellers', label: 'Sellers', icon: Store },
  { path: '/products', label: 'Products', icon: Package },
]
const primaryPaths = new Set(mobilePrimary.map((item) => item.path))

function Sidebar({ collapsed = false, onNavigate }) {
  return <div className="flex h-full flex-col bg-surface">
    <NavLink to="/" onClick={onNavigate} className={`flex h-16 shrink-0 items-center gap-3 border-b border-line ${collapsed ? 'justify-center' : 'pl-5 pr-12 lg:px-5'}`}>
      <img src="/images/iqqa-logo.png" alt="IQQA" className="size-9 shrink-0 rounded-xl ring-1 ring-ink/10 shadow-xs" />
      {!collapsed && <div className="min-w-0">
        <p className="text-[15px] font-extrabold tracking-[-0.025em] text-ink">IQQA Admin</p>
      </div>}
    </NavLink>
    <nav aria-label="Main" className={`flex-1 overflow-y-auto scroll-smooth overscroll-contain py-3.5 ${collapsed ? 'px-2.5' : 'px-3'}`}>
      {navigation.map((group) => <div key={group.title} className="mb-4 last:mb-0">
        {collapsed ? <div className="mx-2 mb-2 border-t border-line" /> : <div className="mb-1.5 flex items-center gap-2 px-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted/80 dark:text-[#f5f5f5]/75">{group.title}</p>
          <span className="h-px flex-1 bg-line/80" aria-hidden="true" />
        </div>}
        {group.items.map(({ path, name, icon: Icon }) => <NavLink key={path} to={path} end onClick={onNavigate} title={collapsed ? name : undefined}
          className={({ isActive }) => `group relative mb-0.5 flex min-h-10.5 items-center gap-3 rounded-xl text-[13px] tracking-[-0.005em] transition-all duration-200 active:scale-[0.98] focus-visible:outline-offset-1 lg:min-h-9.5 ${collapsed ? 'justify-center px-0' : 'px-3'} ${isActive ? 'bg-[#09090b] font-semibold text-white shadow-[0_4px_14px_-4px_#09090b55] dark:bg-surface-3 dark:text-[#f5f5f5] dark:ring-1 dark:ring-accent/45 dark:shadow-none' : 'font-medium text-muted hover:translate-x-0.5 hover:bg-surface-3/80 hover:text-ink dark:text-[#f5f5f5]/90 dark:hover:text-[#f5f5f5]'}`}>
          {({ isActive }) => <>
            {isActive && !collapsed && <span className="absolute left-1 h-4 w-1 rounded-full bg-accent transition-all duration-200" aria-hidden="true" />}
            <Icon size={17} strokeWidth={isActive ? 2.1 : 1.8} aria-hidden="true" className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-accent' : 'text-muted group-hover:text-accent'}`} />
            {collapsed ? <span className="sr-only">{name}</span> : <span className="truncate">{name}</span>}
          </>}
        </NavLink>)}
      </div>)}
    </nav>
    {!collapsed && <div className="border-t border-line bg-surface-2 px-4 py-3">
      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-tight text-muted">
        <span className="size-2 shrink-0 rounded-full bg-accent ring-2 ring-accent/20" aria-hidden="true" />
        <span className="truncate">IQQA · Admin workspace</span>
      </div>
    </div>}
  </div>
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const { session, signOut } = useAuth()
  const realtime = useRealtime()
  const { pathname } = useLocation()
  const firstRender = useRef(true)
  const page = navigation.flatMap((group) => group.items).find((item) => item.path === pathname)
  const moreActive = mobileOpen || !primaryPaths.has(pathname)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }, [pathname])

  return <div className="min-h-dvh lg:flex">
    <aside className={`sticky top-0 z-30 hidden h-dvh shrink-0 border-r border-line bg-surface transition-[width] duration-250 ease-out lg:block ${collapsed ? 'w-[72px]' : 'w-[256px]'}`}>
      <Sidebar collapsed={collapsed} />
      <button type="button" onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="btn-fx absolute -right-3.5 top-1/2 z-30 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-[0_2px_8px_#09090b18] hover:border-accent hover:text-accent dark:bg-surface-2 dark:text-[#f5f5f5] dark:shadow-[0_2px_10px_#00000090] lg:inline-flex">
        {collapsed ? <ChevronRight size={15} aria-hidden="true" /> : <ChevronLeft size={15} aria-hidden="true" />}
      </button>
    </aside>
    {mobileOpen && <div className="fixed inset-0 z-30 lg:hidden">
      <button aria-label="Close navigation" className="absolute inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity duration-200" onClick={() => setMobileOpen(false)} />
      <aside className="drawer-enter absolute inset-y-0 left-0 w-[264px] max-w-[85vw] overflow-hidden border-r border-line bg-surface shadow-2xl">
        <Button variant="ghost" aria-label="Close menu" className="absolute right-2.5 top-3.5 z-10 p-2" onClick={() => setMobileOpen(false)}><X size={18} /></Button>
        <Sidebar onNavigate={() => setMobileOpen(false)} />
      </aside>
    </div>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-line border-t-2 border-t-accent bg-surface/95 px-2.5 backdrop-blur-md sm:h-16 sm:gap-3 sm:px-7">
        <div className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2.5">
          <Button variant="ghost" aria-label="Open navigation" aria-expanded={mobileOpen} className="p-2 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={19} /></Button>
          <span className="truncate text-[14px] font-bold tracking-[-0.015em] text-ink sm:text-[15px]">{page?.name || 'Admin'}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {realtime && realtime.status !== 'idle' && <button type="button" onClick={realtime.refreshNow}
            aria-label={realtime.status === 'live' ? 'Live Socket.IO connected. Refresh now' : 'Auto-sync active. Refresh and reconnect'}
            title={realtime.status === 'live' ? 'Socket.IO connected · Click to sync now' : 'Auto-sync active · Click to sync & reconnect'}
            className="btn-fx inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent/50 hover:bg-surface-3 sm:min-h-0 sm:px-3">
            <span className={`size-2 shrink-0 rounded-full ${realtime.status === 'live' ? 'animate-pulse bg-emerald-500' : realtime.status === 'connecting' ? 'animate-pulse bg-amber-500' : 'bg-accent'}`} aria-hidden="true" />
            <span className="hidden sm:inline">{realtime.status === 'live' ? 'Live Socket.IO' : realtime.status === 'connecting' ? 'Connecting' : 'Auto-sync'}</span>
            {realtime.lastSyncedAt && <span className="hidden text-muted md:inline">· {timestamp(realtime.lastSyncedAt)}</span>}
            <RefreshCw size={11} className="text-muted" aria-hidden="true" />
          </button>}
          <ThemeToggle />
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface-2 p-1 sm:gap-2.5 sm:pr-3">
            <div className="grid size-8 place-items-center rounded-full bg-[#09090b] text-xs font-extrabold tracking-tight text-[#f97316] dark:bg-surface-3 dark:text-accent dark:ring-1 dark:ring-accent/40">IA</div>
            <div className="hidden leading-tight sm:block"><p className="text-xs font-bold tracking-tight text-ink">{session.user.name}</p><p className="text-[11px] font-medium text-muted">Administrator</p></div>
          </div>
          <Button variant="ghost" aria-label="Log out" title="Log out" className="p-2" onClick={() => setConfirmLogout(true)}><LogOut size={17} /></Button>
        </div>
      </header>
      <main key={pathname} className="enter mx-auto max-w-[1550px] overflow-x-hidden px-3 pb-24 pt-4 sm:px-6 sm:pt-6 lg:pb-6"><Outlet /></main>
    </div>
    <nav aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_#09090b12] backdrop-blur-md dark:shadow-[0_-6px_24px_-6px_#00000080] lg:hidden">
      <div className="grid grid-cols-5 px-1.5 py-1.5">
        {mobilePrimary.map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} end onClick={() => setMobileOpen(false)}
          className={({ isActive }) => `group flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 ${isActive ? 'text-[#ea580c] dark:text-accent' : 'text-muted hover:text-ink dark:text-[#f5f5f5]/80'}`}>
          {({ isActive }) => <>
            <span className={`grid h-7 w-12 place-items-center rounded-full transition-all duration-200 group-hover:scale-105 ${isActive ? 'bg-accent-soft text-[#ea580c] dark:bg-accent-soft dark:text-accent' : 'text-muted group-hover:bg-surface-2 group-hover:text-ink dark:text-[#f5f5f5]/80'}`}>
              <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} aria-hidden="true" />
            </span>
            <span className="truncate leading-tight">{label}</span>
          </>}
        </NavLink>)}
        <button type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-label="Open all navigation sections"
          className={`group flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 ${moreActive ? 'text-[#ea580c] dark:text-accent' : 'text-muted hover:text-ink dark:text-[#f5f5f5]/80'}`}>
          <span className={`grid h-7 w-12 place-items-center rounded-full transition-all duration-200 group-hover:scale-105 ${moreActive ? 'bg-accent-soft text-[#ea580c] dark:bg-accent-soft dark:text-accent' : 'text-muted group-hover:bg-surface-2 group-hover:text-ink dark:text-[#f5f5f5]/80'}`}>
            <LayoutGrid size={18} strokeWidth={moreActive ? 2.1 : 1.8} aria-hidden="true" />
          </span>
          <span className="truncate leading-tight">More</span>
        </button>
      </div>
    </nav>
    {confirmLogout && <ConfirmDialog
      title="Log out?"
      message="Are you sure you want to log out of your admin session?"
      action="Okay"
      variant="primary"
      onClose={() => setConfirmLogout(false)}
      onConfirm={signOut}
    />}
  </div>
}
