import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/ui'
import AccountProfile from '../auth/AccountProfile'
import ProvisionAccount from '../auth/ProvisionAccount'
import CheckoutSettings from './CheckoutSettings'

export default function SettingsPage() {
  return <>
    <PageHeader title="Application Settings" description="Manage your account, staff accounts and checkout." />
    <AccountProfile />
    <ProvisionAccount />
    <CheckoutSettings />
    <Link className="subtle-link mb-4" to="/delivery-charges">Manage PIN-zone delivery charges</Link>
  </>
}
