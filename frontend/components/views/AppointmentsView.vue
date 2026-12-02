<script setup>
import { computed, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import AppointmentModal from '../modals/AppointmentModal.vue'
import { apiRequest } from '../services/api.js'
import { useWorkshopStore } from '../stores/workshop.js'
import {
  formatCurrency,
  formatDate,
  formatTime,
  statusLabel,
  statusSeverity,
} from '../utils/formatters.js'

const toast = useToast()
const confirm = useConfirm()
const workshop = useWorkshopStore()

const loading = ref(false)
const query = ref('')
const clients = ref([])
const vehicles = ref([])
const services = ref([])
const modalVisible = ref(false)
const editingAppointment = ref(null)

const filteredAppointments = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('pt-BR')
  if (!search) return workshop.appointments
  return workshop.appointments.filter((item) =>
    `${item.cliente.nome} ${item.veiculo.placa} ${item.servico} ${statusLabel(item.status)}`
      .toLocaleLowerCase('pt-BR')
      .includes(search),
  )
})

async function loadData() {
  loading.value = true
  try {
    const [, clientList, vehicleList, serviceList] = await Promise.all([
      workshop.loadDashboardAndAppointments(),
      apiRequest('/clientes'),
      apiRequest('/veiculos'),
      apiRequest('/servicos'),
    ])
    clients.value = clientList
    vehicles.value = vehicleList
    services.value = serviceList
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingAppointment.value = null
  modalVisible.value = true
}

function openEdit(item) {
  editingAppointment.value = item
  modalVisible.value = true
}

function canComplete(item) {
  return item.status !== 'CONCLUIDO' && item.status !== 'CANCELADO'
}

async function completeAppointment(item) {
  if (workshop.updatingAppointmentId !== null) return
  workshop.updatingAppointmentId = item.id
  try {
    await workshop.updateAppointmentStatus(item, 'CONCLUIDO')
    toast.add({
      severity: 'success',
      summary: 'Concluído',
      detail: 'Atendimento concluído e adicionado ao histórico.',
      life: 3500,
    })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    workshop.updatingAppointmentId = null
  }
}

function confirmDelete(item) {
  confirm.require({
    message: `Deseja excluir o agendamento de ${item.cliente.nome}?`,
    header: 'Confirmar exclusão',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
    acceptProps: { label: 'Excluir', severity: 'danger' },
    accept: async () => {
      try {
        await apiRequest(`/agendamentos/${item.id}`, { method: 'DELETE' })
        await workshop.loadDashboardAndAppointments()
        toast.add({
          severity: 'success',
          summary: 'Excluído',
          detail: 'Agendamento excluído.',
          life: 3000,
        })
      } catch (error) {
        toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
      }
    },
  })
}

onMounted(loadData)
</script>

<template>
  <section class="list-toolbar">
    <div>
      <h2>Agenda de serviços</h2>
      <p class="muted">Atualize o status para registrar os atendimentos concluídos.</p>
    </div>
    <div class="toolbar-controls">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="query" placeholder="Buscar cliente, placa ou serviço..." />
      </IconField>
      <Button label="Novo agendamento" icon="pi pi-plus" @click="openCreate" />
    </div>
  </section>

  <section class="panel table-panel">
    <DataTable :value="filteredAppointments" :loading="loading" stripedRows>
      <template #empty>Nenhum agendamento encontrado.</template>

      <Column header="DATA E HORA">
        <template #body="{ data }">
          <strong>{{ formatDate(data.dataHora, false) }}</strong>
          <small class="table-subtext">{{ formatTime(data.dataHora) }}</small>
        </template>
      </Column>

      <Column header="CLIENTE / VEÍCULO">
        <template #body="{ data }">
          <strong>{{ data.cliente.nome }}</strong>
          <small class="table-subtext">
            {{ data.veiculo.marca }} {{ data.veiculo.modelo }} · {{ data.veiculo.placa }}
          </small>
        </template>
      </Column>

      <Column field="servico" header="SERVIÇO" />

      <Column header="STATUS">
        <template #body="{ data }">
          <Tag :value="statusLabel(data.status)" :severity="statusSeverity(data.status)" rounded />
        </template>
      </Column>

      <Column header="VALOR">
        <template #body="{ data }">
          {{ formatCurrency(data.valor) }}
        </template>
      </Column>

      <Column header="" style="width: 15rem">
        <template #body="{ data }">
          <div class="row-actions">
            <Button
              v-if="canComplete(data)"
              label="Concluir"
              icon="pi pi-check"
              size="small"
              severity="success"
              outlined
              :loading="workshop.updatingAppointmentId === data.id"
              @click="completeAppointment(data)"
            />
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="secondary"
              text
              rounded
              aria-label="Editar agendamento"
              @click="openEdit(data)"
            />
            <Button
              v-if="data.status !== 'CONCLUIDO'"
              icon="pi pi-trash"
              size="small"
              severity="danger"
              text
              rounded
              aria-label="Excluir agendamento"
              @click="confirmDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>

  <AppointmentModal
    v-model:visible="modalVisible"
    :appointment="editingAppointment"
    :clients="clients"
    :vehicles="vehicles"
    :services="services"
    @saved="loadData"
  />
</template>
