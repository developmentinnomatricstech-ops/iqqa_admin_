import { PageHeader } from '../../components/ui'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import CheckoutSettings from './CheckoutSettings'
import SellerCommissionSettings from './SellerCommissionSettings'

export default function SettingsPage() {
  return <>
    <PageHeader title="Application Settings" description="Manage your account, staff accounts and checkout." />
    <AccountProfile />
    <ProvisionAccount />
    <CheckoutSettings />
    <SellerCommissionSettings />
  </>
}
