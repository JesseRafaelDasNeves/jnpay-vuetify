<template>
  <v-container>
    <v-row v-if="invoice" justify="center">
      <v-col cols="12" lg="8">
        <div class="d-flex align-center justify-space-between mb-6">
          <h1 class="text-h4 font-weight-bold">Detalhes da Fatura</h1>
          <v-btn variant="outlined" to="/invoice">Voltar</v-btn>
        </div>

        <v-card variant="outlined" class="mb-6">
          <v-card-text class="d-flex flex-wrap justify-space-between ga-4">
            <div>
              <div class="text-caption text-uppercase text-medium-emphasis">Número da Fatura</div>
              <div class="text-h6 font-weight-bold">{{ invoice.number }}</div>
            </div>
            <div>
              <div class="text-caption text-uppercase text-medium-emphasis">Status</div>
              <v-chip :color="colorStatusInvoice(invoice.status)" variant="flat" size="small">
                {{ descriptionStatusInvoice(invoice.status) }}
              </v-chip>
            </div>
            <div>
              <div class="text-caption text-uppercase text-medium-emphasis">Data de Emissão</div>
              <div class="text-h6 font-weight-bold">{{ invoice.issueDate }}</div>
            </div>
          </v-card-text>
        </v-card>

        <v-card variant="outlined" class="mb-6 overflow-hidden">
          <v-table>
            <thead>
              <tr class="bg-grey-lighten-4">
                <th class="text-left">Descrição do Item</th>
                <th class="text-right" style="width: 150px">Valor Total</th>
                <th class="text-center" style="width: 200px">Progresso</th>
                <th class="text-right" style="width: 150px">Valor Pago</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in invoice.items" :key="index">
                <td>{{ item.description }}</td>
                <td class="text-right font-mono">{{ formatCurrency(item.amount) }}</td>
                <td class="px-4">
                  <div class="d-flex align-center justify-space-between text-caption mb-1">
                    <span>{{ item.percentagePaid || 0 }}% Pago</span>
                  </div>
                  <v-progress-linear
                    :model-value="item.percentagePaid || 0"
                    color="primary"
                    height="8"
                    rounded
                  />
                </td>
                <td class="text-right font-mono font-weight-bold">
                  {{ formatCurrency(calculateItemPaid(item)) }}
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>

        <v-row justify="end">
          <v-col cols="12" md="5">
            <v-card variant="outlined">
              <v-card-title>Totalizadores</v-card-title>
              <v-card-text class="pt-2">
                <div class="d-flex justify-space-between mb-2">
                  <span>Valor Total da Fatura</span>
                  <span class="font-mono">{{ formatCurrency(totalAmount) }}</span>
                </div>
                <div class="d-flex justify-space-between mb-2">
                  <span>Valor Pago</span>
                  <span class="font-mono text-success">{{ formatCurrency(invoice.paidAmount || 0) }}</span>
                </div>
                <v-divider class="my-3" />
                <div class="d-flex justify-space-between text-h6 font-weight-bold">
                  <span>SALDO DEVEDOR</span>
                  <span class="font-mono">{{ formatCurrency(pendingAmount) }}</span>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
    <v-skeleton-loader v-else type="article, table" />
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { invoiceService } from '@/services/invoice.service'
import type { Invoice, InvoiceItem } from '@/interfaces/invoice.interface'
import { descriptionStatusInvoice, colorStatusInvoice, formatCurrency } from '@/helpers/invoice.helper'

const route = useRoute()
const router = useRouter()
const invoice = ref<Invoice>()

const totalAmount = computed(() => {
  return invoice.value?.items.reduce((sum, item) => {
    const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount) || 0
    return sum + amount
  }, 0) || 0
})

const pendingAmount = computed(() => {
  return totalAmount.value - (invoice.value?.paidAmount || 0)
})

function calculateItemPaid(item: InvoiceItem): number {
  const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount) || 0
  return amount * ((item.percentagePaid || 0) / 100)
}

async function loadInvoice() {
  const id = route.params.id as string
  try {
    invoice.value = await invoiceService.getById(id)
  } catch (error) {
    console.error(error)
    router.push('/invoice')
  }
}

onMounted(loadInvoice)
</script>
