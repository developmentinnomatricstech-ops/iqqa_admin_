export function resolveFoodType(item) {
  if (!item) return null
  if (typeof item === 'string') return item.trim() || null
  const raw = item.foodType ?? item.food_type ?? item.dietaryType ?? item.dietType ?? item.vegType
  if (raw != null && String(raw).trim()) return String(raw).trim()
  if (typeof item.isVeg === 'boolean') return item.isVeg ? 'VEG' : 'NON_VEG'
  return null
}

function classifyFoodType(raw) {
  if (!raw) return null
  const key = String(raw).trim().toUpperCase().replace(/[\s-]+/g, '_')
  if (!key || key === 'NONE' || key === 'NOT_APPLICABLE' || key === 'NA') return null
  if (key === 'VEG' || key === 'VEGETARIAN') {
    return {
      label: 'Veg',
      indicator: 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400',
      dot: 'bg-emerald-600 dark:bg-emerald-400',
      pill: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-950/85 dark:text-[#f5f5f5] dark:ring-emerald-500/45',
    }
  }
  if (key === 'NON_VEG' || key === 'NONVEG' || key === 'NON_VEGETARIAN') {
    return {
      label: 'Non-Veg',
      indicator: 'border-red-600 text-red-600 dark:border-red-400 dark:text-red-400',
      dot: 'bg-red-600 dark:bg-red-400',
      pill: 'bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-950/85 dark:text-[#f5f5f5] dark:ring-red-500/45',
    }
  }
  if (key === 'EGG' || key === 'EGGETARIAN' || key === 'CONTAINS_EGG') {
    return {
      label: 'Egg',
      indicator: 'border-amber-600 text-amber-600 dark:border-amber-400 dark:text-amber-400',
      dot: 'bg-amber-600 dark:bg-amber-400',
      pill: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/85 dark:text-[#f5f5f5] dark:ring-amber-500/45',
    }
  }
  if (key === 'VEGAN') {
    return {
      label: 'Vegan',
      indicator: 'border-teal-600 text-teal-600 dark:border-teal-400 dark:text-teal-400',
      dot: 'bg-teal-600 dark:bg-teal-400',
      pill: 'bg-teal-50 text-teal-800 ring-teal-600/20 dark:bg-teal-950/85 dark:text-[#f5f5f5] dark:ring-teal-500/45',
    }
  }
  const formatted = String(raw).trim().replaceAll('_', ' ')
  return {
    label: formatted.charAt(0).toUpperCase() + formatted.slice(1),
    indicator: '',
    dot: '',
    pill: 'bg-surface-3 text-ink ring-line dark:text-[#f5f5f5]',
  }
}

export default function FoodTypeBadge({ item, value, fallback = '—' }) {
  const raw = value !== undefined ? value : resolveFoodType(item)
  const meta = classifyFoodType(raw)
  if (!meta) return fallback ? <span className="text-muted">{fallback}</span> : null

  return <span className={`inline-flex min-w-max items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] ring-1 ring-inset ${meta.pill}`}>
    {meta.indicator && <span className={`grid size-3 place-items-center rounded-[3px] border bg-white/80 dark:bg-black/30 ${meta.indicator}`} aria-hidden="true">
      <span className={`size-1.5 rounded-full ${meta.dot}`} />
    </span>}
    <span>{meta.label}</span>
  </span>
}
