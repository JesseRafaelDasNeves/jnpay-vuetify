<template>
  <v-container>
    <div v-if="invoice" class="mx-auto" style="max-width: 1200px">
      <div class="border-b-thin pb-6 mb-8">
        <div class="d-flex flex-column flex-md-row align-start align-md-end justify-space-between ga-6">
          <div class="ga-2">
            <h1 class="text-h3 font-weight-bold">Realizar Pagamento</h1>
            <p class="text-subtitle-1 text-medium-emphasis">Gerenciamento de faturas em aberto.</p>
          </div>
          <div class="text-right">
            <p class="text-caption text-uppercase font-weight-bold text-medium-emphasis">Saldo Devedor Atual</p>
            <p class="text-h2 font-weight-bold">{{ formatCurrency(pendingAmount) }}</p>
          </div>
        </div>
      </div>

      <v-row>
        <v-col cols="12" lg="8">
          <v-card variant="outlined" class="mb-6">
            <v-card-text class="d-flex justify-space-between py-2">
              <span>Número da Fatura: <span class="font-weight-bold">{{ invoice.number }}</span></span>
              <span>Status: <v-chip size="x-small" :color="colorStatusInvoice(invoice.status)">{{ descriptionStatusInvoice(invoice.status) }}</v-chip></span>
              <span>Data de Emissão: <span class="font-weight-bold">{{ invoice.issueDate }}</span></span>
            </v-card-text>
          </v-card>

          <v-card variant="outlined" class="overflow-hidden">
            <v-table>
              <thead>
                <tr class="bg-grey-lighten-4 text-uppercase text-caption">
                  <th class="text-left">Descrição do Item</th>
                  <th class="text-right" style="width: 130px">Valor Total</th>
                  <th class="text-center" style="width: 180px">Progresso</th>
                  <th class="text-right" style="width: 130px">Pendente</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in invoice.items" :key="index">
                  <td class="font-weight-medium">{{ item.description }}</td>
                  <td class="text-right font-mono">{{ formatCurrency(item.amount) }}</td>
                  <td class="px-4">
                    <div class="text-caption text-center mb-1">{{ item.percentagePaid || 0 }}% Pago</div>
                    <v-progress-linear :model-value="item.percentagePaid || 0" color="primary" height="6" rounded />
                  </td>
                  <td class="text-right font-mono font-weight-bold">{{ formatCurrency(calculateItemPending(item)) }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card variant="outlined" class="pa-4 sticky-top" style="top: 24px">
            <v-card-title class="px-0 pt-0">Finalizar Saldo</v-card-title>
            <v-form @submit.prevent="handlePayment">
              <div class="mb-4">
                <label class="text-caption font-weight-bold text-uppercase text-medium-emphasis">Valor a Pagar (R$)</label>
                <v-text-field
                  v-model="paymentAmount"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  variant="outlined"
                  class="text-h5 font-mono mt-1"
                  hide-details
                />
              </div>

              <v-divider class="my-4" />

              <div class="ga-3">
                <div class="d-flex justify-space-between text-body-2">
                  <span>Subtotal Pendente</span>
                  <span class="font-mono">{{ formatCurrency(pendingAmount) }}</span>
                </div>
                <div class="d-flex justify-space-between text-body-2 my-2">
                  <span>Encargos</span>
                  <span class="font-mono">R$ 0,00</span>
                </div>
                <v-divider class="my-2" />
                <div class="d-flex justify-space-between text-h6 font-weight-bold">
                  <span>TOTAL</span>
                  <span class="font-mono">{{ formatCurrency(paymentAmount) }}</span>
                </div>
              </div>

              <v-btn
                type="submit"
                color="primary"
                block
                size="large"
                prepend-icon="mdi-check-circle"
                class="mt-6"
                :loading="loading"
              >
                Efetuar Pagamento
              </v-btn>
            </v-form>
          </v-card>
          <v-btn block variant="text" to="/invoice" class="mt-4">Cancelar</v-btn>
        </v-col>
      </v-row>
    </div>
    <v-skeleton-loader v-else type="heading, article, table" />
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { invoiceService } from '@/services/invoice.service'
import type { Invoice, InvoiceItem } from '@/interfaces/invoice.interface'
import { formatCurrency, descriptionStatusInvoice, colorStatusInvoice } from '@/helpers/invoice.helper'

const route = useRoute()
const router = useRouter()
const invoice = ref<Invoice>()
const loading = ref(false)
const paymentAmount = ref('')

const totalAmount = computed(() => {
  return invoice.value?.items.reduce((sum, item) => {
    const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount) || 0
    return sum + amount
  }, 0) || 0
})

const pendingAmount = computed(() => {
  return totalAmount.value - (invoice.value?.paidAmount || 0)
})

function calculateItemPending(item: InvoiceItem): number {
  const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount) || 0
  return amount * (1 - (item.percentagePaid || 0) / 100)
}

async function loadInvoice() {
  const id = route.params.id as string
  try {
    invoice.value = await invoiceService.getById(id)
    paymentAmount.value = pendingAmount.value.toFixed(2)
  } catch (error) {
    console.error(error)
    router.push('/invoice')
  }
}

async function handlePayment() {
  if (!invoice.value?.id || !paymentAmount.value) return
  loading.value = true
  try {
    await invoiceService.pay(invoice.value.id, paymentAmount.value)
    router.push('/invoice')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(loadInvoice)
</script>

<style scoped>
.sticky-top {
  position: sticky;
}
</style>
