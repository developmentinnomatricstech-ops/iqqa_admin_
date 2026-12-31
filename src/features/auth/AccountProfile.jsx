import { useEffect, useState } from 'react'
import { UserCog } from 'lucide-react'
import { Button, Field, Form, FormSkeleton } from '../../components/ui'
import { useAuth } from './AuthContext'

export default function AccountProfile() {
  const auth = useAuth()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { loadProfile } = auth
  useEffect(() => {
    let active = true
    loadProfile().then((user) => { if (active) setProfile(user) })
      .catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [loadProfile, attempt])

  return <section className="panel p-5 sm:p-6">
    {error ? <>
      <p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button onClick={() => { setError(''); setAttempt(attempt + 1) }}>Retry profile</Button>
    </> : !profile ? <FormSkeleton fields={3} label="Loading profile…" /> :
      <Form onSave={(values) => auth.updateProfile({
        name: values.get('name').trim(), email: values.get('email').trim(), phone: values.get('phone').trim() || null,
      })}>
        <div className="flex items-center gap-3 border-b border-line pb-4 sm:col-span-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/20">
            <UserCog size={18} aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold tracking-tight text-ink">Account details</h2>
        </div>
        <Field label="Display name" name="name" required maxLength={100} defaultValue={profile.name} />
        <Field label="Account email" name="email" type="email" required maxLength={254} defaultValue={profile.email || ''} />
        <Field full label="Account phone" name="phone" type="tel" maxLength={24} defaultValue={profile.phone || ''} />
      </Form>}
  </section>
}
