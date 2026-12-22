import { useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, Field, Form, PageHeader } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { useAuth } from '../auth/AuthContext'
import { saveBusiness, setBusinessOpen } from './business.service'

function OperatingDay({ entry }) {
  const [closed, setClosed] = useState(entry.closed)
  return <div className="grid items-end gap-2 border-b border-line py-3 last:border-0 sm:grid-cols-[1.1fr_1fr_1fr_auto]">
    <span className="self-center text-sm font-semibold">{entry.day}</span>
    <Field label="Opens" aria-label={`${entry.day} opening time`} name={`${entry.day}-opens`} type="time" defaultValue={entry.opens}
      required={!closed} disabled={closed} />
    <Field label="Closes" aria-label={`${entry.day} closing time`} name={`${entry.day}-closes`} type="time" defaultValue={entry.closes}
      required={!closed} disabled={closed} />
    <label className="flex items-center gap-2 py-2 text-sm">
      <input type="checkbox" name={`${entry.day}-closed`} checked={closed} onChange={(event) => setClosed(event.target.checked)} className="size-4 accent-ink" /> Closed
    </label>
  </div>
}

export default function BusinessPage() {
  const sellerId = useAuth().session.user.sellerId
  const business = useData().businesses.find((item) => item.sellerId === sellerId)
  function toggleShop() {
    try {
      setBusinessOpen(sellerId, !business.isOpen)
      toast.success(business.isOpen ? 'Shop closed' : 'Shop opened')
    } catch (failure) { toast.error(failure.message) }
  }
  return <>
    <PageHeader title="Business Profile" description="Update your business details, operating hours and shop status." />
    <section className="panel mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-3 p-5">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold">Shop status</h2><Badge>{business.isOpen ? 'Open' : 'Closed'}</Badge></div>
      <Button variant={business.isOpen ? 'secondary' : 'primary'} onClick={toggleShop}>{business.isOpen ? 'Close shop' : 'Open shop'}</Button>
    </section>
    <section className="panel max-w-3xl p-5 sm:p-6">
      <Form onSave={(values) => {
        saveBusiness(sellerId, {
          name: values.get('name').trim(), owner: values.get('owner').trim(), phone: values.get('phone').trim(),
          email: values.get('email').trim(), address: values.get('address').trim(), registration: values.get('registration').trim(),
          businessType: values.get('businessType').trim(),
          hours: business.hours.map(({ day, opens, closes }) => ({
            day, closed: values.has(`${day}-closed`),
            opens: values.get(`${day}-opens`) ?? opens, closes: values.get(`${day}-closes`) ?? closes,
          })),
        })
      }}>
        <h2 className="font-bold sm:col-span-2">Shop details</h2>
        <Field label="Shop name" name="name" required defaultValue={business.name} />
        <Field label="Owner name" name="owner" required defaultValue={business.owner} />
        <Field label="Contact phone" name="phone" type="tel" required defaultValue={business.phone} />
        <Field label="Contact email" name="email" type="email" required defaultValue={business.email} />
        <Field full label="Business address" name="address" required defaultValue={business.address} />
        <Field label="Business type" name="businessType" required defaultValue={business.businessType} />
        <Field label="Business registration" name="registration" defaultValue={business.registration} />
        <section className="border-t border-line pt-4 sm:col-span-2">
          <h2 className="font-bold">Operating hours</h2>
          {business.hours.map((entry) => <OperatingDay key={entry.day} entry={entry} />)}
        </section>
      </Form>
    </section>
  </>
}
