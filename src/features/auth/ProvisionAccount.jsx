import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Dialog, Button, Field, Form, SelectField } from '../../components/ui'
import { createAccount } from './auth.service'

export default function ProvisionAccount() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <section className="panel flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/20">
        <UserPlus size={18} aria-hidden="true" />
      </span>
      <h2 className="text-base font-bold tracking-tight text-ink">Seller and delivery partner accounts</h2>
    </div>
    <Button variant="primary" onClick={() => setOpen(true)}>Create account</Button>
    {open && <Dialog title="Create account" onClose={close}>
      <Form onClose={close} success="Account created" onSave={async (values) => {
        await createAccount({
          name: values.get('name').trim(), email: values.get('email').trim() || null,
          phone: values.get('phone').trim() || null, role: values.get('role'), password: values.get('password'),
        })
        close()
      }}>
        <SelectField full label="Role" name="role" options={[{ id: 'SELLER', name: 'Seller' }, { id: 'DELIVERY_PARTNER', name: 'Delivery partner' }]} />
        <Field full label="Full name" name="name" required maxLength={100} />
        <Field label="Email" name="email" type="email" maxLength={254} />
        <Field label="Phone" name="phone" type="tel" maxLength={24} />
        <Field full label="Initial password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required />
      </Form>
    </Dialog>}
  </section>
}
