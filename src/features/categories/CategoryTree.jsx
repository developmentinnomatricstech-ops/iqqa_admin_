import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, GripVertical, Image, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, Button } from '../../components/ui'

export const levels = { groups: 'Group', categories: 'Category', subcategories: 'Subcategory' }
export const childLevel = { groups: 'categories', categories: 'subcategories' }

function byParent(rows) {
  const index = new Map()
  for (const row of rows) {
    if (!index.has(row.parentId)) index.set(row.parentId, [])
    index.get(row.parentId).push(row)
  }
  return index
}

export function makeTree({ groups, categories, subcategories }) {
  const children = byParent(categories)
  const leaves = byParent(subcategories)
  return groups.map((group) => ({
    ...group, kind: 'groups', children: (children.get(group.id) ?? []).map((category) => ({
      ...category, kind: 'categories', children: (leaves.get(category.id) ?? []).map((subcategory) => ({
        ...subcategory, kind: 'subcategories', children: [],
      })),
    })),
  }))
}

export function searchTree(rows, query) {
  if (!query) return rows
  return rows.flatMap((row) => {
    if (row.name.toLowerCase().includes(query)) return [row]
    const children = searchTree(row.children, query)
    return children.length ? [{ ...row, children }] : []
  })
}

export default function CategoryTree({ rows, expanded, onExpand, onAdd, onEdit, onMedia, onToggle, onDelete, onMove, onViewProducts, busy, searching }) {
  const [dragged, setDragged] = useState(null)
  const [targetId, setTargetId] = useState(null)
  function clearDrag() {
    setDragged(null)
    setTargetId(null)
  }

  function branch(siblings) {
    return <ul className="space-y-2">
      {siblings.map((row, index) => {
        const open = expanded.has(row.id)
        const nextLevel = childLevel[row.kind]
        const canOrder = !searching && !busy && siblings.length > 1
        const canDrop = canOrder && dragged && dragged.kind === row.kind &&
          dragged.parentId === row.parentId && dragged.id !== row.id
        const count = row.productCount
        const hasDependencies = row.children.length > 0 || count > 0
        const label = levels[row.kind]
        return <li key={row.id}>
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-all hover:border-ink/25 hover:shadow-[0_2px_8px_-4px_#09090b14] sm:px-3.5 ${targetId === row.id ? 'border-ink bg-surface-2' : 'border-line bg-surface'}`}
            onDragOver={(event) => {
              if (!canDrop) return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
              setTargetId(row.id)
            }}
            onDrop={(event) => {
              if (!canDrop) return
              event.preventDefault()
              onMove(siblings, dragged.id, index)
              clearDrag()
            }}>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className={`hidden shrink-0 p-1 sm:inline-flex ${canOrder ? 'cursor-grab text-muted/70 hover:text-ink' : 'text-muted/30'}`}
                draggable={canOrder} title={canOrder ? 'Drag to reorder' : undefined}
                onDragStart={(event) => {
                  if (!canOrder) return
                  event.dataTransfer.setData('text/plain', row.id)
                  event.dataTransfer.effectAllowed = 'move'
                  setDragged(row)
                }} onDragEnd={clearDrag}>
                <GripVertical size={16} aria-hidden="true" />
              </span>
              {row.children.length > 0
                ? <Button size="sm" variant="ghost" className="shrink-0 px-1.5" aria-expanded={open}
                    aria-label={(open ? 'Collapse ' : 'Expand ') + row.name} onClick={() => onExpand(row.id)}>
                    {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </Button>
                : <span className="hidden shrink-0 sm:inline-block sm:w-7.5" aria-hidden="true" />}
              {row.kind !== 'groups' && <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-2 text-muted">
                {row.imageUrl ? <img src={row.imageUrl} alt="" loading="lazy" className="size-full object-cover" /> : <Image size={17} aria-hidden="true" />}
              </span>}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="break-words text-sm font-bold tracking-[-0.01em] text-ink">{row.name}</span>
                  <Badge>{row.active ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs font-medium text-muted tabular-nums">
                  <span>{label} ·</span>
                  {count == null
                    ? <span>Product count unavailable</span>
                    : <button type="button" onClick={() => onViewProducts(row)}
                        className="rounded-md px-1.5 py-0.5 font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:bg-accent-soft hover:text-[#ea580c] hover:decoration-accent dark:hover:bg-surface-3 dark:hover:text-accent">
                        {count} {count === 1 ? 'product' : 'products'}
                      </button>}
                </div>
              </div>
            </div>
            <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
              {nextLevel && <Button size="sm" disabled={busy} onClick={() => onAdd(row)}><Plus size={14} /> Add {levels[nextLevel].toLowerCase()}</Button>}
              <Button size="sm" variant="ghost" disabled={busy} className="px-2" aria-label={'Edit ' + row.name} title="Edit" onClick={() => onEdit(row)}><Pencil size={14} /></Button>
              {row.kind !== 'groups' && <Button size="sm" variant="ghost" disabled={busy} className="px-2" aria-label={'Manage image for ' + row.name} title="Manage image" onClick={() => onMedia(row)}><Image size={14} /></Button>}
              <Button size="sm" variant="ghost" disabled={busy}
                className={row.active
                  ? 'border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/50 dark:hover:text-red-300'
                  : 'border-green-200 text-green-700 hover:border-green-300 hover:bg-green-50 hover:text-green-800 dark:border-green-900/60 dark:text-green-400 dark:hover:bg-green-950/50 dark:hover:text-green-300'}
                onClick={() => onToggle(row)}>{row.active ? 'Deactivate' : 'Activate'}</Button>
              <Button size="sm" variant="ghost" disabled={busy || searching || index === 0} className="px-2" aria-label={'Move ' + row.name + ' up'} title="Move up" onClick={() => onMove(siblings, row.id, index - 1)}><ArrowUp size={14} /></Button>
              <Button size="sm" variant="ghost" disabled={busy || searching || index === siblings.length - 1} className="px-2" aria-label={'Move ' + row.name + ' down'} title="Move down" onClick={() => onMove(siblings, row.id, index + 1)}><ArrowDown size={14} /></Button>
              <Button size="sm" variant="ghost" disabled={busy || hasDependencies}
                className="px-2 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:text-muted/40 dark:text-red-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/50"
                aria-label={'Delete ' + row.name}
                title={hasDependencies ? 'Remove child entries or product dependencies first' : 'Delete'} onClick={() => onDelete(row)}><Trash2 size={14} /></Button>
            </div>
          </div>
          {open && row.children.length > 0 && <div className="mt-2 ml-2 border-l-2 border-line/80 pl-2.5 sm:ml-5 sm:pl-4">{branch(row.children)}</div>}
        </li>
      })}
    </ul>
  }
  return branch(rows)
}
