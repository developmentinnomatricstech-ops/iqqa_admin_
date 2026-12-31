import { useState } from 'react'
import { Button } from '../../components/ui'

export const fileNames = {
  LOGO: 'Store logo', STORE_PHOTO: 'Store photograph', GST_CERTIFICATE: 'GST certificate',
  PAN_CARD: 'PAN card', MASKED_AADHAAR: 'Masked Aadhaar', ALTERNATIVE_ID: 'Alternative identity document',
}
export const isStoreImage = (type) => type === 'LOGO' || type === 'STORE_PHOTO'

export default function FileList({ files, onPreview, onUpload, required = [], onBusy = () => {} }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [preview, setPreview] = useState(null)

  async function handle(purpose, operation) {
    setBusy(purpose)
    onBusy(true)
    setError('')
    try { await operation() }
    catch (failure) { setError(failure.message) }
    finally { setBusy(''); onBusy(false) }
  }
  const types = onUpload ? Object.keys(fileNames) : files.map(({ purpose }) => purpose)
  if (!types.length) return <p className="text-sm text-muted">No files uploaded.</p>

  return <div className="space-y-3">
    {types.map((purpose) => {
      const file = files.find((item) => item.purpose === purpose)
      return <div key={purpose} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-3.5">
        <div className="text-sm font-semibold">{fileNames[purpose]}
          {required.includes(purpose) && <span className="ml-2 text-xs text-muted">Required</span>}
          <p className="text-xs font-normal text-muted">{file ? Math.ceil(file.size_bytes / 1024) + ' KB uploaded' : 'Awaiting file'}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {onUpload && <input aria-label={'Upload ' + fileNames[purpose]} type="file" className="w-full max-w-full text-xs sm:max-w-52" disabled={!!busy}
            accept={isStoreImage(purpose) ? 'image/jpeg,image/png' : 'image/jpeg,image/png,application/pdf'}
            onChange={(event) => {
              const selected = event.target.files[0]
              event.target.value = ''
              if (!selected) return
              if (selected.size > 5 * 1024 * 1024) return setError('Choose a file up to 5 MB.')
              setPreview(null)
              handle(purpose, () => onUpload(purpose, selected))
            }} />}
          {file && <Button disabled={!!busy} onClick={() => handle(purpose, async () => {
            const signed = await onPreview(purpose)
            setPreview({ ...signed, type: file.media_type, name: fileNames[purpose] })
          })}>Preview</Button>}
        </div>
      </div>
    })}
    {busy && <p role="status" className="text-sm text-muted">Working on {fileNames[busy]}...</p>}
    {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}
    {preview && <div className="rounded-lg border border-line p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a className="subtle-link" href={preview.url} target="_blank" rel="noopener noreferrer">Open {preview.name}</a>
        <Button onClick={() => setPreview(null)}>Close preview</Button>
      </div>
      <p className="text-xs text-muted">This private link expires {preview.expiresIn} seconds after opening the preview.</p>
      {preview.type.startsWith('image/') && <img className="mt-2 max-h-72 max-w-full" src={preview.url} alt={preview.name} referrerPolicy="no-referrer" />}
    </div>}
  </div>
}
