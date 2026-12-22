import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Checkbox, Field, Filter, Form, SelectField } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { money } from '../../services/format'
import { deleteOffer, offerStatus, saveOffer } from './offers.service'

function OfferForm({ offer, close }) {
  const [kind, setKind] = useState(offer.kind || 'Coupon')
  return <Form onClose={close} onSave={(values) => {
    saveOffer({ ...offer, name: values.get('name').trim(), kind,
      code: kind === 'Coupon' ? values.get('code').trim().toUpperCase() : '',
      discountType: values.get('discountType'), amount: Number(values.get('amount')),
      minimumOrder: Number(values.get('minimumOrder')), startsOn: values.get('startsOn'),
      endsOn: values.get('endsOn'), isActive: values.has('isActive') })
    close()
  }}>
    <Field label="Offer name" name="name" defaultValue={offer.name} required />
    <SelectField label="Offer type" options={['Coupon', 'Promotion']} value={kind} onChange={(event) => setKind(event.target.value)} />
    {kind === 'Coupon' && <Field label="Coupon code" name="code" defaultValue={offer.code} required />}
    <SelectField label="Discount type" name="discountType" options={['Percentage', 'Fixed']} defaultValue={offer.discountType || 'Percentage'} />
    <Field label="Discount amount (% or ₹)" name="amount" type="number" step="0.01" min="0.01" required defaultValue={offer.amount} />
    <Field label="Minimum order (₹)" name="minimumOrder" type="number" step="0.01" min="0" required defaultValue={offer.minimumOrder ?? 0} />
    <Field label="Valid from" name="startsOn" type="date" required defaultValue={offer.startsOn} />
    <Field label="Valid through" name="endsOn" type="date" required defaultValue={offer.endsOn} />
    <Checkbox label="Enabled" name="isActive" defaultChecked={offer.isActive ?? true} />
  </Form>
}

export default function OffersPage() {
  const { offers } = useData()
  const [kind, setKind] = useState('')
  const columns = [
    { key: 'name', label: 'Offer', render: (offer) => <span className="font-semibold">{offer.name}</span> },
    { key: 'kind', label: 'Type' }, { key: 'code', label: 'Code', render: (offer) => offer.code || '—' },
    { key: 'amount', label: 'Discount', render: (offer) => offer.discountType === 'Fixed' ? money(offer.amount) : `${offer.amount}%` },
    { key: 'minimumOrder', label: 'Minimum order', render: (offer) => money(offer.minimumOrder) },
    { key: 'endsOn', label: 'Validity', render: (offer) => `${offer.startsOn} – ${offer.endsOn}` },
    { key: 'status', label: 'Status', render: (offer) => <Badge>{offerStatus(offer)}</Badge> },
  ]
  return <CrudPage title="Offers & Coupons" noun="offer" description="Configure promotions, coupon codes and eligibility."
    rows={offers.filter((offer) => !kind || kind === offer.kind)} columns={columns} onDelete={deleteOffer}
    searchFields={(offer) => [offer.name, offer.code]} filterKey={kind}
    filters={<Filter label="All offer types" value={kind} onChange={setKind} options={['Coupon', 'Promotion']} />}
    renderForm={(offer, close) => <OfferForm offer={offer} close={close} />} />
}
