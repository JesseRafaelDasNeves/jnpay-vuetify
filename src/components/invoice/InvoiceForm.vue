<template>
  <v-form ref="form" v-model="valid" @submit.prevent="submit">
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="localInvoice.number"
          label="Número da Fatura"
          placeholder="FAT-001"
          required
          :rules="[v => !!v || 'Número é obrigatório']"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="localInvoice.issueDate"
          label="Data de Emissão"
          type="date"
          required
          :rules="[v => !!v || 'Data é obrigatória']"
        />
      </v-col>
    </v-row>

    <v-divider class="my-6" />

    <div class="d-flex align-center justify-space-between mb-4">
      <h3 class="text-h6">Itens da Fatura</h3>
      <v-btn
        prepend-icon="mdi-plus"
        variant="text"
        color="primary"
        @click="addItem"
      >
        Adicionar Item
      </v-btn>
    </div>

    <v-row v-for="(item, index) in localInvoice.items" :key="index" align="center">
      <v-col cols="12" md="7">
        <v-text-field
          v-model="item.description"
          label="Descrição"
          placeholder="Descrição do item"
          hide-details
          :rules="[v => !!v || 'Descrição é obrigatória']"
        />
      </v-col>
      <v-col cols="10" md="4">
        <v-text-field
          v-model="item.amount"
          label="Valor (R$)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0,00"
          hide-details
          :rules="[v => !!v || 'Valor é obrigatório']"
        />
      </v-col>
      <v-col cols="2" md="1" class="text-right">
        <v-btn
          icon="mdi-trash-can-outline"
          color="error"
          variant="text"
          :disabled="localInvoice.items.length === 1"
          @click="removeItem(index)"
        />
      </v-col>
    </v-row>

    <v-divider class="my-6" />

    <div class="d-flex align-center justify-end ga-4 mb-6">
      <v-chip variant="outlined">
        {{ descriptionStatusInvoice(localInvoice.status || InvoiceStatusE.PENDING) }}
      </v-chip>
      <span class="text-h6 font-weight-bold">
        Valor Total: {{ formatCurrency(totalValue) }}
      </span>
    </div>

    <div class="d-flex justify-end ga-2">
      <v-btn
        variant="outlined"
        to="/invoice"
        :disabled="loading"
      >
        Cancelar
      </v-btn>
      <v-btn
        color="primary"
        type="submit"
        :loading="loading"
        :disabled="!valid"
      >
        {{ isEdit ? 'Salvar Alterações' : 'Criar Fatura' }}
      </v-btn>
    </div>
  </v-form>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { InvoiceStatusE, type Invoice, type InvoiceItem } from '@/interfaces/invoice.interface'
import { formatCurrency, descriptionStatusInvoice } from '@/helpers/invoice.helper'

const props = defineProps<{
  invoice?: Invoice
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', data: Partial<Invoice>): void
}>()

const valid = ref(false)
const form = ref<any>(null)

const isEdit = computed(() => !!props.invoice?.id)

const localInvoice = ref<Partial<Invoice>>({
  number: '',
  issueDate: new Date().toISOString().substr(0, 10),
  status: InvoiceStatusE.PENDING,
  items: [{ description: '', amount: '' }],
})

watch(() => props.invoice, (newVal) => {
  if (newVal) {
    localInvoice.value = { ...newVal, items: newVal.items.map(i => ({ ...i })) }
  }
}, { immediate: true })

const totalValue = computed(() => {
  return localInvoice.value.items?.reduce((sum, item) => {
    const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount as string) || 0
    return sum + amount
  }, 0) || 0
})

function addItem() {
  localInvoice.value.items?.push({ description: '', amount: '' })
}

function removeItem(index: number) {
  if (localInvoice.value.items && localInvoice.value.items.length > 1) {
    localInvoice.value.items.splice(index, 1)
  }
}

async function submit() {
  const { valid } = await form.value.validate()
  if (valid) {
    emit('submit', localInvoice.value)
  }
}
</script>
