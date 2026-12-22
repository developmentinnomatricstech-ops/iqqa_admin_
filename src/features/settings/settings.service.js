import { changeData } from '../../services/localData'

export function saveAccount(sellerId, account) {
  if (!account.name.trim() || !account.email.trim() || !account.phone.trim()) throw new Error('Enter your name, email and phone number.')
  changeData((data) => {
    const index = data.accounts.findIndex((item) => item.sellerId === sellerId)
    if (index === -1) throw new Error('Seller account not found.')
    data.accounts[index] = { ...data.accounts[index], ...account }
  })
}
