import { useCallback, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, ConfirmDialog, Field, Form, PageHeader, PanelHeader } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { useAuth } from '../auth/AuthContext'
import CoverageMap from './CoverageMap'
import { deleteExclusion, saveCoverageSettings, saveExclusion } from './coverage.service'
import './coverage.css'

export default function CoveragePage() {
  const sellerId = useAuth().session.user.sellerId
  const coverage = useData().coverage.find((item) => item.sellerId === sellerId)
  const [draft, setDraft] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const onAddPoint = useCallback((point) => setDraft((current) =>
    current && { ...current, points: [...current.points, point] }), [])
  const onMovePoint = useCallback((index, point) => setDraft((current) =>
    current && { ...current, points: current.points.map((item, position) => position === index ? point : item) }), [])


  function removePoint(index) {
    setDraft((current) => ({ ...current, points: current.points.filter((_, position) => position !== index) }))
  }

  return <>
    <PageHeader title="Delivery Coverage" description="Set your shop’s delivery radius and draw areas you don’t serve." />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(310px,1fr)]">
      <section className="panel min-w-0 overflow-hidden">
        <PanelHeader title="Coverage map" subtitle={draft ? 'Click or tap to add a vertex. Drag a vertex to move it.' : `${coverage.radiusKm} km radius from your shop`} />
        <CoverageMap coverage={coverage} draft={draft} onAddPoint={onAddPoint} onMovePoint={onMovePoint} />
        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line p-4 text-xs text-muted">
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full bg-ink" /> Shop</span>
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#459367]" /> Serviceable radius</span>
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#bc4c43]" /> Excluded area</span>
        </div>
      </section>
      <div className="grid gap-4">
        <section className="panel p-4">
          <h2 className="mb-3 text-[15px] font-bold">Location and radius</h2>
          <Form label="Save coverage" onSave={(values) => saveCoverageSettings(sellerId, {
            center: { latitude: Number(values.get('latitude')), longitude: Number(values.get('longitude')) },
            radiusKm: Number(values.get('radiusKm')),
          })}>
            <Field label="Latitude" name="latitude" type="number" min="-85" max="85" step="any" required defaultValue={coverage.center.latitude} />
            <Field label="Longitude" name="longitude" type="number" min="-180" max="180" step="any" required defaultValue={coverage.center.longitude} />
            <Field full label="Delivery radius (km)" name="radiusKm" type="number" min="0.1" max="10" step="0.1" required defaultValue={coverage.radiusKm} />
          </Form>
        </section>
        <section className="panel p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">Excluded areas</h2>
            {!draft && <Button onClick={() => setDraft({ name: '', points: [] })}><Plus size={15} /> Draw area</Button>}
          </div>
          {draft ? <Form key={draft.id || 'new'} label="Save area" onClose={() => setDraft(null)} onSave={(values) => {
            saveExclusion(sellerId, { ...draft, name: values.get('name') })
            setDraft(null)
          }}>
            <Field full label="Area name" name="name" required defaultValue={draft.name} />
            <div className="sm:col-span-2">
              <p className="mb-2 text-xs text-muted">Choose at least three points. The map closes the boundary automatically.</p>
              {draft.points.length > 0 && <ol className="max-h-40 space-y-1 overflow-auto">
                {draft.points.map((point, index) => <li key={index} className="flex items-center justify-between gap-2 rounded-lg bg-canvas px-2 py-1 text-xs tabular-nums">
                  <span>{index + 1}. {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}</span>
                  <Button variant="ghost" aria-label={`Remove vertex ${index + 1}`} className="p-1.5" onClick={() => removePoint(index)}><Trash2 size={14} /></Button>
                </li>)}
              </ol>}
            </div>
          </Form> : coverage.exclusions.length ? <ul className="divide-y divide-line">
            {coverage.exclusions.map((area) => <li key={area.id} className="flex items-center justify-between gap-2 py-2.5">
              <div><p className="text-sm font-semibold">{area.name}</p><p className="text-xs text-muted">{area.points.length} vertices</p></div>
              <div className="flex gap-1">
                <Button variant="ghost" aria-label={`Edit ${area.name}`} className="p-2" onClick={() => setDraft(area)}><Pencil size={16} /></Button>
                <Button variant="ghost" aria-label={`Remove ${area.name}`} className="p-2" onClick={() => setDeleting(area)}><Trash2 size={16} /></Button>
              </div>
            </li>)}
          </ul> : <p className="text-sm text-muted">No excluded areas.</p>}
        </section>
      </div>
    </div>
    {deleting && <ConfirmDialog title="Remove excluded area?" action="Remove" message={`Remove “${deleting.name}” from your coverage exclusions?`}
      onClose={() => setDeleting(null)} onConfirm={() => { deleteExclusion(sellerId, deleting.id); toast.success('Excluded area removed') }} />}
  </>
}
