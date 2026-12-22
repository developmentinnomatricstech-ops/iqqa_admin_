import { changeData } from '../../services/localData'

<<<<<<< HEAD
export function saveSettings(settings) {
  if (!settings.codEnabled && !settings.onlineEnabled && !settings.maintenanceMode) {
    throw new Error('Enable a payment method or turn on maintenance mode.')
  }
  changeData((data) => { data.settings = { ...settings, updatedAt: new Date().toISOString() } })
=======
export function saveAccount(sellerId, account) {
  if (!account.name.trim() || !account.email.trim() || !account.phone.trim()) throw new Error('Enter your name, email and phone number.')
  changeData((data) => {
    const index = data.accounts.findIndex((item) => item.sellerId === sellerId)
    if (index === -1) throw new Error('Seller account not found.')
    data.accounts[index] = { ...data.accounts[index], ...account }
  })
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
}
