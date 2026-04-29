<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" lg="8">
        <h1 class="text-h4 font-weight-bold mb-6">Nova Fatura</h1>
        <v-card variant="outlined" class="pa-6">
          <InvoiceForm
            :loading="loading"
            @submit="handleSubmit"
          />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { invoiceService } from '@/services/invoice.service'
import type { Invoice } from '@/interfaces/invoice.interface'
import InvoiceForm from '@/components/invoice/InvoiceForm.vue'

const router = useRouter()
const loading = ref(false)

async function handleSubmit(data: Partial<Invoice>) {
  loading.value = true
  try {
    await invoiceService.create(data)
    router.push('/invoice')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>
