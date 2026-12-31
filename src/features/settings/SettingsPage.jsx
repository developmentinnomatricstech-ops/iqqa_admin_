import { PageHeader } from '../../components/ui'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import CheckoutSettings from './CheckoutSettings'

export default function SettingsPage() {
  return <>
    <PageHeader title="Application Settings" description="Manage your account, staff accounts and checkout." />
    <div className="space-y-4">
      <AccountProfile />
      <ProvisionAccount />
      <CheckoutSettings />
    </div>
  </>
}
