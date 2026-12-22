import { Link, Navigate } from 'react-router-dom'
import { Field, Form } from '../../components/ui'
import { SessionStatus, useAuth } from '../auth/AuthContext'

export default function RegistrationPage() {
  const auth = useAuth()
  if (auth.loading || auth.error) return <SessionStatus {...auth} />
  if (auth.session) return <Navigate to="/onboarding" replace />

  return <main className="grid min-h-dvh place-items-center p-5">
    <section className="panel w-full max-w-lg p-6 sm:p-8">
      <img className="mb-4 size-11 rounded-xl" src="/images/iqqa-logo.png" alt="IQQA" />
      <h1 className="text-2xl font-bold">Create a seller account</h1>
      <p className="mb-5 mt-2 text-sm text-muted">Register to submit your shop for manual review.</p>
      <Form label="Create account" success="Seller account created" onSave={(values) => auth.registerSeller({
        name: values.get('name'), email: values.get('email'), phone: values.get('phone'), password: values.get('password'),
      })}>
        <Field label="Full name" name="name" autoComplete="name" maxLength={100} required />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={24} required />
        <Field label="Email" name="email" type="email" autoComplete="email" required full />
        <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required full />
      </Form>
      <Link className="subtle-link mt-4" to="/login">Already registered? Sign in</Link>
    </section>
  </main>
}
