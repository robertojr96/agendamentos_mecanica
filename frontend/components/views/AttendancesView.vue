<script setup>
import { onMounted, ref } from 'vue'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { formatCurrency, formatDate } from '../utils/formatters.js'

const toast = useToast()

const loading = ref(false)
const attendances = ref([])

async function loadData() {
  loading.value = true
  try {
    attendances.value = await apiRequest('/atendimentos')
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <section class="list-toolbar">
    <div>
      <h2>Histórico de atendimento</h2>
      <p class="muted">Serviços concluídos e registrados pela oficina.</p>
    </div>
  </section>

  <section class="panel table-panel">
    <DataTable :value="attendances" :loading="loading" stripedRows>
      <template #empty>Nenhum atendimento concluído ainda.</template>

      <Column header="CONCLUÍDO EM">
        <template #body="{ data }">
          {{ formatDate(data.concluidoEm) }}
        </template>
      </Column>

      <Column header="CLIENTE">
        <template #body="{ data }">
          <strong>{{ data.agendamento.cliente.nome }}</strong>
          <small class="table-subtext">{{ data.agendamento.cliente.telefone }}</small>
        </template>
      </Column>

      <Column header="VEÍCULO">
        <template #body="{ data }">
          <span class="plate">{{ data.agendamento.veiculo.placa }}</span>
          <small class="table-subtext">
            {{ data.agendamento.veiculo.marca }} {{ data.agendamento.veiculo.modelo }}
          </small>
        </template>
      </Column>

      <Column header="SERVIÇO / OBSERVAÇÕES">
        <template #body="{ data }">
          <strong>{{ data.agendamento.servico }}</strong>
          <small v-if="data.observacoes" class="table-subtext">{{ data.observacoes }}</small>
        </template>
      </Column>

      <Column header="VALOR">
        <template #body="{ data }">
          {{ formatCurrency(data.valor) }}
        </template>
      </Column>
    </DataTable>
  </section>
</template>
