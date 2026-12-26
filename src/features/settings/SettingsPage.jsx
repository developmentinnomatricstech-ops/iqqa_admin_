import { Link } from 'react-router-dom'
import { Checkbox, Field, Form, PageHeader } from '../../components/ui'
import { useData } from '../../services/DataContext'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import { saveSettings } from './settings.service'
import CheckoutSettings from './CheckoutSettings'

export default function SettingsPage() {
  const { settings } = useData()
  return <>
    <PageHeader title="Application Settings" description="Configure checkout, delivery, support and storefront availability." />
    <AccountProfile />
    <ProvisionAccount />
    <CheckoutSettings />
    <Link className="subtle-link mb-4" to="/delivery-charges">Manage PIN-zone delivery charges</Link>
    <section className="panel max-w-3xl p-5 sm:p-6">
      <Form onSave={(values) => saveSettings({
        minimumOrder: Number(values.get('minimumOrder')),
        estimatedMinutes: Number(values.get('estimatedMinutes')),
        supportEmail: values.get('supportEmail').trim(), supportPhone: values.get('supportPhone').trim(),
        onlineEnabled: values.has('onlineEnabled'), maintenanceMode: values.has('maintenanceMode'),
      })}>
        <h2 className="font-bold sm:col-span-2">Delivery and checkout</h2>
        <Field label="Minimum order amount (₹)" name="minimumOrder" type="number" min="0" step="0.01" required defaultValue={settings.minimumOrder} />
        <Field label="Estimated delivery time (minutes)" name="estimatedMinutes" type="number" min="1" step="1" required defaultValue={settings.estimatedMinutes} />
        <h2 className="border-t border-line pt-4 font-bold sm:col-span-2">Support</h2>
        <Field label="Support email" name="supportEmail" type="email" required defaultValue={settings.supportEmail} />
        <Field label="Support phone" name="supportPhone" type="tel" required defaultValue={settings.supportPhone} />
        <h2 className="border-t border-line pt-4 font-bold sm:col-span-2">Payment and availability</h2>
        <Checkbox label="Enable online payments" name="onlineEnabled" defaultChecked={settings.onlineEnabled} />
        <Checkbox label="Application maintenance mode" name="maintenanceMode" defaultChecked={settings.maintenanceMode} />
      </Form>
    </section>
  </>
}
