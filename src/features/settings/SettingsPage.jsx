import { PageHeader } from '../../components/ui'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import CheckoutSettings from './CheckoutSettings'

export default function SettingsPage() {
  return <>
    <PageHeader title="Application Settings" description="Manage your account, staff accounts and checkout." />
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <AccountProfile />
      <div className="space-y-5">
        <ProvisionAccount />
        <CheckoutSettings />
      </div>
    </div>
  </>
}
