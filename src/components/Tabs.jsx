export default function Tabs({ items, value, onChange, label }) {
  return <div aria-label={label} className="mb-4 flex w-full flex-wrap gap-1 rounded-xl border border-line bg-white p-1 sm:w-fit">
    {items.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${value === id ? 'bg-ink text-white' : 'text-muted hover:bg-canvas hover:text-ink'}`}>{name}</button>)}
  </div>
}
