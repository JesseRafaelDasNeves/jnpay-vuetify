<template>
  <v-container>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">Faturas</h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        to="/invoice/create"
      >
        Criar Fatura
      </v-btn>
    </div>

    <v-card variant="outlined">
      <v-data-table
        :headers="headers"
        :items="invoices"
        :loading="loading"
        hover
      >
        <template #[`item.status`]="{ item }">
          <v-chip
            :color="colorStatusInvoice(item.status)"
            size="small"
            variant="flat"
          >
            {{ descriptionStatusInvoice(item.status) }}
          </v-chip>
        </template>

        <template #[`item.issueDate`]="{ item }">
          {{ item.issueDate }}
        </template>

        <template #[`item.totalValue`]="{ item }">
          {{ formatCurrency(sumAmountItems(item.items)) }}
        </template>

        <template #[`item.paidAmount`]="{ item }">
          {{ formatCurrency(item.paidAmount || 0) }}
        </template>

        <template #[`item.actions`]="{ item }">
          <div class="d-flex ga-2">
            <v-btn
              icon="mdi-pencil"
              size="x-small"
              variant="text"
              color="primary"
              title="Editar"
              :disabled="item.status !== InvoiceStatusE.PENDING"
              :to="`/invoice/${item.id}/edit`"
            />
            <v-btn
              icon="mdi-delete"
              size="x-small"
              variant="text"
              color="error"
              title="Excluir"
              :disabled="item.status !== InvoiceStatusE.PENDING"
              @click="confirmDelete(item)"
            />
            <v-btn
              icon="mdi-credit-card"
              size="x-small"
              variant="text"
              color="success"
              title="Pagar"
              :disabled="item.status === InvoiceStatusE.PAID"
              :to="`/invoice/${item.id}/pay`"
            />
            <v-btn
              icon="mdi-eye"
              size="x-small"
              variant="text"
              color="info"
              title="Ver detalhes"
              :to="`/invoice/${item.id}`"
            />
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card>
        <v-card-title class="text-h5">Excluir Fatura</v-card-title>
        <v-card-text>
          Tem certeza que deseja excluir esta fatura? Esta ação não pode ser desfeita.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" variant="flat" @click="handleDelete">Continuar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { invoiceService } from '@/services/invoice.service'
import { InvoiceStatusE, type Invoice } from '@/interfaces/invoice.interface'
import { descriptionStatusInvoice, colorStatusInvoice, formatCurrency } from '@/helpers/invoice.helper'

const invoices = ref<Invoice[]>([])
const loading = ref(true)
const deleteDialog = ref(false)
const invoiceToDelete = ref<Invoice | null>(null)

const headers = [
  { title: 'Número', key: 'number', align: 'start' as const },
  { title: 'Data de Emissão', key: 'issueDate' },
  { title: 'Status', key: 'status' },
  { title: 'Valor Total', key: 'totalValue', align: 'end' as const },
  { title: 'Valor Pago', key: 'paidAmount', align: 'end' as const },
  { title: 'Ações', key: 'actions', sortable: false, align: 'end' as const },
]

async function loadInvoices() {
  loading.value = true
  try {
    invoices.value = await invoiceService.getAll()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function sumAmountItems(items: Invoice['items']): number {
  return items.reduce((total, item) => {
    const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount) || 0
    return total + amount
  }, 0)
}

function confirmDelete(item: Invoice) {
  invoiceToDelete.value = item
  deleteDialog.value = true
}

async function handleDelete() {
  if (!invoiceToDelete.value) return
  try {
    await invoiceService.delete(invoiceToDelete.value.id)
    await loadInvoices()
    deleteDialog.value = false
  } catch (error) {
    console.error(error)
  }
}

onMounted(loadInvoices)
</script>
