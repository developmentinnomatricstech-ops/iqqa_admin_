import { saveRecord } from '../../services/localData'

export function saveCustomerStatus(customer, isActive) {
  saveRecord('customers', { id: customer.id, isActive })
}

export function customerOrders(orders, customerId) {
  return orders.filter((order) => order.customerId === customerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
