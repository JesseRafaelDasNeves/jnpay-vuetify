import { InvoiceStatusE } from '@/interfaces/invoice.interface'

export function descriptionStatusInvoice(status: string): string {
  switch (status) {
    case InvoiceStatusE.PENDING:
      return 'Pendente'
    case InvoiceStatusE.PARTIALLY_PAID:
      return 'Parcialmente Paga'
    case InvoiceStatusE.PAID:
      return 'Paga'
    default:
      return status
  }
}

export function colorStatusInvoice(status: string): string {
  switch (status) {
    case InvoiceStatusE.PAID:
      return 'success'
    case InvoiceStatusE.PENDING:
      return 'error'
    case InvoiceStatusE.PARTIALLY_PAID:
      return 'warning'
    default:
      return 'grey'
  }
}

export function formatCurrency(value: number | string): string {
  const amount = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount || 0)
}
