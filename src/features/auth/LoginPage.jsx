import { ArrowRight, LockKeyhole } from 'lucide-react'
<<<<<<< HEAD
import { Navigate, useLocation } from 'react-router-dom'
=======
import { Link, Navigate, useLocation } from 'react-router-dom'
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
import { Field, Form } from '../../components/ui'
import { SessionStatus, useAuth } from './AuthContext'

export default function LoginPage() {
  const auth = useAuth()
  const { session, signIn } = auth
  const location = useLocation()
  const destination = location.state?.from
  if (auth.loading || auth.error) return <SessionStatus {...auth} />
  if (session) return <Navigate replace to={destination || '/'} />

  return <main className="grid min-h-dvh place-items-center bg-canvas p-5">
    <div className="panel w-full max-w-md p-7 sm:p-9">
      <div className="mb-7 flex items-center gap-3">
        <img className="size-11 rounded-xl" src="/images/iqqa-logo.png" alt="IQQA" />
<<<<<<< HEAD
        <div><p className="text-sm font-bold">IQQA Admin</p><p className="text-xs text-muted">Commerce workspace</p></div>
=======
        <div><p className="text-sm font-bold">IQQA Seller</p><p className="text-xs text-muted">Seller workspace</p></div>
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
      </div>
      <LockKeyhole size={22} className="mb-3 text-accent" />
      <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
      <p className="mb-6 mt-2 text-sm text-muted">Sign in with your IQQA account.</p>
      <Form onSave={(values) => signIn(values.get('email'), values.get('password'))} label={<>Sign in <ArrowRight size={16} /></>} success="Signed in">
        <Field full label="Email address" name="email" type="email" autoComplete="username" required />
        <Field full label="Password" name="password" type="password" autoComplete="current-password" maxLength={72} required />
      </Form>
<<<<<<< HEAD
=======
      <Link className="subtle-link mt-4" to="/register">Create a seller account</Link>
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
    </div>
  </main>
}
