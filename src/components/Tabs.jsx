export default function Tabs({ items, value, onChange, label }) {
  return <div aria-label={label} className="mb-4 flex w-full flex-wrap gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_1px_2px_#09090b06] sm:w-fit">
    {items.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
      className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${value === id ? 'bg-ink text-white shadow-sm' : 'text-muted hover:bg-neutral-100 hover:text-ink'}`}>{name}</button>)}
  </div>
}
