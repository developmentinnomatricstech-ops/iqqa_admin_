<<<<<<< HEAD
import { Checkbox, Field, Form, PageHeader } from '../../components/ui'
import { useData } from '../../services/DataContext'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import { saveSettings } from './settings.service'

export default function SettingsPage() {
  const { settings } = useData()
  return <>
    <PageHeader title="Application Settings" description="Configure checkout, delivery, support and storefront availability." />
    <AccountProfile />
    <ProvisionAccount />
    <section className="panel max-w-3xl p-5 sm:p-6">
      <Form onSave={(values) => saveSettings({
        freeDeliveryThreshold: Number(values.get('freeDeliveryThreshold')), minimumOrder: Number(values.get('minimumOrder')),
        estimatedMinutes: Number(values.get('estimatedMinutes')), deliveryCharge: Number(values.get('deliveryCharge')),
        supportEmail: values.get('supportEmail').trim(), supportPhone: values.get('supportPhone').trim(),
        codEnabled: values.has('codEnabled'), onlineEnabled: values.has('onlineEnabled'), maintenanceMode: values.has('maintenanceMode'),
      })}>
        <h2 className="font-bold sm:col-span-2">Delivery and checkout</h2>
        <Field label="Free-delivery threshold (₹)" name="freeDeliveryThreshold" type="number" min="0" step="0.01" required defaultValue={settings.freeDeliveryThreshold} />
        <Field label="Minimum order amount (₹)" name="minimumOrder" type="number" min="0" step="0.01" required defaultValue={settings.minimumOrder} />
        <Field label="Estimated delivery time (minutes)" name="estimatedMinutes" type="number" min="1" step="1" required defaultValue={settings.estimatedMinutes} />
        <Field label="Default delivery charge (₹)" name="deliveryCharge" type="number" min="0" step="0.01" required defaultValue={settings.deliveryCharge} />
        <h2 className="border-t border-line pt-4 font-bold sm:col-span-2">Support</h2>
        <Field label="Support email" name="supportEmail" type="email" required defaultValue={settings.supportEmail} />
        <Field label="Support phone" name="supportPhone" type="tel" required defaultValue={settings.supportPhone} />
        <h2 className="border-t border-line pt-4 font-bold sm:col-span-2">Payment and availability</h2>
        <Checkbox label="Enable cash on delivery" name="codEnabled" defaultChecked={settings.codEnabled} />
        <Checkbox label="Enable online payments" name="onlineEnabled" defaultChecked={settings.onlineEnabled} />
        <Checkbox label="Application maintenance mode" name="maintenanceMode" defaultChecked={settings.maintenanceMode} />
      </Form>
    </section>
=======
import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { Button, ConfirmDialog, PageHeader } from '../../components/ui'
import AccountProfile from '../auth/AccountProfile'
import { useAuth } from '../auth/AuthContext'

export default function SettingsPage() {
  const { signOut } = useAuth()
  const [confirming, setConfirming] = useState(false)
  return <>
    <PageHeader title="Settings" description="Manage your seller account and session." />
    <AccountProfile />
    <section className="panel mt-4 flex max-w-3xl items-center justify-between gap-3 p-5 sm:p-6">
      <h2 className="text-sm font-bold">Session</h2>
      <Button onClick={() => setConfirming(true)}><LogOut size={16} /> Log out</Button>
    </section>
    {confirming && <ConfirmDialog title="Log out?" message="You’ll need to sign in again to access your seller workspace."
      action="Log out" onClose={() => setConfirming(false)} onConfirm={signOut} />}
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
  </>
}
