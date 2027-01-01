export default function Tabs({ items, value, onChange, label }) {
  return <div aria-label={label} className="mb-4 flex w-full flex-wrap gap-1 rounded-xl border border-line bg-surface p-1 shadow-[0_1px_2px_#09090b06] dark:shadow-none sm:w-fit">
    {items.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
      className={`min-h-9 flex-1 rounded-lg px-3 py-2 text-center text-[13px] font-semibold transition-all sm:min-h-0 sm:flex-none sm:px-3.5 ${value === id ? 'bg-[#09090b] text-white shadow-sm dark:bg-[#c2410c] dark:text-[#f5f5f5]' : 'text-muted hover:bg-surface-3 hover:text-ink dark:text-[#f5f5f5]/85 dark:hover:text-[#f5f5f5]'}`}>{name}</button>)}
  </div>
}
