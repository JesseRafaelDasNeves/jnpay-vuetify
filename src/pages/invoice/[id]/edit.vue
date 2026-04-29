<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" lg="8">
        <h1 class="text-h4 font-weight-bold mb-6">Editar Fatura</h1>
        <v-card variant="outlined" class="pa-6">
          <v-skeleton-loader v-if="fetching" type="article" />
          <InvoiceForm
            v-else
            :invoice="invoice"
            :loading="loading"
            @submit="handleSubmit"
          />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { invoiceService } from '@/services/invoice.service'
import type { Invoice } from '@/interfaces/invoice.interface'
import InvoiceForm from '@/components/invoice/InvoiceForm.vue'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const fetching = ref(true)
const invoice = ref<Invoice>()

async function loadInvoice() {
  const id = route.params.id as string
  try {
    invoice.value = await invoiceService.getById(id)
  } catch (error) {
    console.error(error)
    router.push('/invoice')
  } finally {
    fetching.value = false
  }
}

async function handleSubmit(data: Partial<Invoice>) {
  if (!invoice.value?.id) return
  loading.value = true
  try {
    await invoiceService.update(invoice.value.id, data)
    router.push('/invoice')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(loadInvoice)
</script>
