import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { Field, Form } from '../../components/ui'
import { SessionStatus, useAuth } from './AuthContext'

export default function LoginPage() {
  const auth = useAuth()
  const { session, signIn } = auth
  const location = useLocation()
  const destination = location.state?.from
  if (auth.loading || auth.error) return <SessionStatus {...auth} />
  if (session) return <Navigate replace to={destination || '/'} />

  return <main className="grid min-h-dvh place-items-center bg-canvas p-4 sm:p-5">
    <div className="panel w-full max-w-md p-6 shadow-[0_12px_32px_-8px_#09090b14] sm:p-9">
      <div className="mb-6 flex items-center gap-3 border-b border-line pb-5 sm:mb-7">
        <img className="size-11 rounded-xl ring-1 ring-ink/10" src="/images/iqqa-logo.png" alt="IQQA" />
        <div><p className="text-[15px] font-extrabold tracking-[-0.02em] text-ink">IQQA Admin</p><p className="text-xs font-medium text-muted">Commerce workspace</p></div>
      </div>
      <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-ink text-accent shadow-sm">
        <LockKeyhole size={20} aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[30px]">Sign in</h1>
      <p className="mb-6 mt-1.5 text-[13.5px] leading-relaxed text-muted">Sign in with your IQQA account.</p>
      <Form onSave={(values) => signIn(values.get('email'), values.get('password'))} label={<>Sign in <ArrowRight size={16} /></>} success="Signed in">
        <Field full label="Email address" name="email" type="email" autoComplete="username" required />
        <Field full label="Password" name="password" type="password" autoComplete="current-password" maxLength={72} required />
      </Form>
    </div>
  </main>
}
