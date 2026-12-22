const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTime = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export const money = (value) => currency.format(value)
export const date = (value) => shortDate.format(new Date(value))
export const timestamp = (value) => dateTime.format(new Date(value))
export const discount = (price, mrp) => Number(mrp) > Number(price) ? Math.round((mrp - price) / mrp * 100) : 0
export const matches = (query, ...fields) => fields.some((field) =>
  String(field ?? '').toLowerCase().includes(query.trim().toLowerCase()),
)
