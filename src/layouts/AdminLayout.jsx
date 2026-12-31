import { useState } from 'react'
import { ChevronRight, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Button } from '../components/ui'
import { useAuth } from '../features/auth/AuthContext'
import { navigation } from './navigation'

function Sidebar({ collapsed = false, onNavigate }) {
  return <div className="flex h-full flex-col bg-white">
    <NavLink to="/" onClick={onNavigate} className={`flex h-[68px] shrink-0 items-center gap-3 border-b border-line ${collapsed ? 'justify-center' : 'pl-5 pr-12 lg:px-5'}`}>
      <img src="/images/iqqa-logo.png" alt="IQQA" className="size-9 shrink-0 rounded-xl ring-1 ring-ink/10 shadow-xs" />
      {!collapsed && <div className="min-w-0">
        <p className="text-[15px] font-extrabold tracking-[-0.025em] text-ink">IQQA Admin</p>
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
          <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span className="truncate">Commerce workspace</span>
        </p>
      </div>}
    </NavLink>
    <nav aria-label="Main" className={`flex-1 overflow-y-auto py-4 ${collapsed ? 'px-2.5' : 'px-3.5'}`}>
      {navigation.map((group) => <div key={group.title} className="mb-5 last:mb-0">
        {collapsed ? <div className="mx-2 mb-2.5 border-t border-line" /> : <div className="mb-2 flex items-center gap-2 px-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400">{group.title}</p>
          <span className="h-px flex-1 bg-line/70" aria-hidden="true" />
        </div>}
        {group.items.map(({ path, name, icon: Icon }) => <NavLink key={path} to={path} end onClick={onNavigate} title={collapsed ? name : undefined}
          className={({ isActive }) => `group relative mb-1 flex min-h-10 items-center gap-3 rounded-xl text-[13px] tracking-[-0.005em] transition-all ${collapsed ? 'justify-center px-0' : 'px-3'} ${isActive ? 'bg-ink font-semibold text-white shadow-[0_4px_12px_-4px_#09090b45]' : 'font-medium text-neutral-600 hover:bg-neutral-100/90 hover:text-ink'}`}>
          {({ isActive }) => <>
            {isActive && !collapsed && <span className="absolute left-1 h-4 w-1 rounded-full bg-accent" aria-hidden="true" />}
            <Icon size={17} strokeWidth={isActive ? 2.1 : 1.8} aria-hidden="true" className={`shrink-0 transition-colors ${isActive ? 'text-accent' : 'text-neutral-500 group-hover:text-accent'}`} />
            {collapsed ? <span className="sr-only">{name}</span> : <span className="truncate">{name}</span>}
          </>}
        </NavLink>)}
      </div>)}
    </nav>
    {!collapsed && <div className="border-t border-line bg-neutral-50/70 px-4 py-3.5">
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
  const { session, signOut } = useAuth()
  const { pathname } = useLocation()
  const page = navigation.flatMap((group) => group.items).find((item) => item.path === pathname)
  return <div className="min-h-dvh lg:flex">
    <aside className={`sticky top-0 hidden h-dvh shrink-0 border-r border-line bg-white transition-[width] duration-200 lg:block ${collapsed ? 'w-[72px]' : 'w-[248px]'}`}><Sidebar collapsed={collapsed} /></aside>
    {mobileOpen && <div className="fixed inset-0 z-30 lg:hidden">
      <button aria-label="Close navigation" className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
      <aside className="absolute inset-y-0 left-0 w-[260px] max-w-[85vw] overflow-hidden border-r border-line bg-white shadow-2xl">
        <Button variant="ghost" aria-label="Close menu" className="absolute right-2.5 top-4 z-10 p-2" onClick={() => setMobileOpen(false)}><X size={18} /></Button>
        <Sidebar onNavigate={() => setMobileOpen(false)} />
      </aside>
    </div>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-line bg-white/95 px-3 backdrop-blur-md sm:px-7">
        <div className="flex min-w-0 items-center gap-2 text-sm sm:gap-2.5">
          <Button variant="ghost" aria-label="Open navigation" aria-expanded={mobileOpen} className="p-2 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={19} /></Button>
          <Button variant="ghost" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} className="hidden p-2 lg:inline-flex" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </Button>
          <span className="hidden rounded-lg border border-line bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted sm:inline">Workspace</span>
          <ChevronRight className="hidden shrink-0 text-accent sm:block" size={14} />
          <span className="truncate text-[15px] font-bold tracking-[-0.015em] text-ink">{page?.name || 'Admin'}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="flex items-center gap-2.5 rounded-full border border-line bg-neutral-50/70 p-1 sm:pr-3">
            <div className="grid size-8 place-items-center rounded-full bg-ink text-xs font-extrabold tracking-tight text-accent">IA</div>
            <div className="hidden leading-tight sm:block"><p className="text-xs font-bold tracking-tight text-ink">{session.user.name}</p><p className="text-[11px] font-medium text-muted">Administrator</p></div>
          </div>
          <Button variant="ghost" aria-label="Log out" title="Log out" className="p-2" onClick={signOut}><LogOut size={17} /></Button>
        </div>
      </header>
      <main key={pathname} className="enter mx-auto max-w-[1550px] px-3 py-4 sm:px-7 sm:py-7"><Outlet /></main>
    </div>
  </div>
}
