import { changeData } from '../../services/localData'

export function saveSettings(settings) {
  if (!settings.codEnabled && !settings.onlineEnabled && !settings.maintenanceMode) {
    throw new Error('Enable a payment method or turn on maintenance mode.')
  }
  changeData((data) => { data.settings = { ...settings, updatedAt: new Date().toISOString() } })
}
