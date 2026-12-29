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
    <div className="panel w-full max-w-md p-5 sm:p-9">
      <div className="mb-6 flex items-center gap-3 sm:mb-7">
        <img className="size-11 rounded-xl" src="/images/iqqa-logo.png" alt="IQQA" />
        <div><p className="text-sm font-bold">IQQA Admin</p><p className="text-xs text-muted">Commerce workspace</p></div>
      </div>
      <LockKeyhole size={22} className="mb-3 text-accent" />
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Sign in</h1>
      <p className="mb-6 mt-2 text-sm text-muted">Sign in with your IQQA account.</p>
      <Form onSave={(values) => signIn(values.get('email'), values.get('password'))} label={<>Sign in <ArrowRight size={16} /></>} success="Signed in">
        <Field full label="Email address" name="email" type="email" autoComplete="username" required />
        <Field full label="Password" name="password" type="password" autoComplete="current-password" maxLength={72} required />
      </Form>
    </div>
  </main>
}
