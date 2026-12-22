import { mockData } from '../data/mock'

<<<<<<< HEAD
const storageKey = 'iqqa-admin-data-v1'
=======
const storagePrefix = 'iqqa-seller-data-v1'
let storageKey = storagePrefix

export function setDemoWorkspace(accountId) {
  const next = accountId ? `${storagePrefix}:${accountId}` : storagePrefix
  if (storageKey === next) return
  storageKey = next
  window.dispatchEvent(new Event('iqqa-seller-data-changed'))
}
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3

export function readData() {
  const stored = localStorage.getItem(storageKey)
  if (!stored) return structuredClone(mockData)
  try {
    return { ...structuredClone(mockData), ...JSON.parse(stored) }
  } catch {
    return structuredClone(mockData)
  }
}

export function changeData(update) {
  const data = readData()
  update(data)
  try {
    localStorage.setItem(storageKey, JSON.stringify(data))
  } catch {
    throw new Error('Local storage is full or unavailable. Try smaller images or free up browser storage.')
  }
<<<<<<< HEAD
  window.dispatchEvent(new Event('iqqa-data-changed'))
}

export function saveRecord(collection, values, prefix = '') {
  changeData((data) => {
    const records = data[collection]
    const index = records.findIndex((record) => record.id === values.id)
    if (index < 0) records.push({ ...values, id: values.id || `${prefix}${crypto.randomUUID().slice(0, 8)}` })
    else records[index] = { ...records[index], ...values }
  })
}

export function deleteRecord(collection, id) {
  changeData((data) => { data[collection] = data[collection].filter((record) => record.id !== id) })
=======
  window.dispatchEvent(new Event('iqqa-seller-data-changed'))
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
}
