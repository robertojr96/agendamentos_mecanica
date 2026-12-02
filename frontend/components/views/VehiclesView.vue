<script setup>
import { computed, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import VehicleModal from '../modals/VehicleModal.vue'
import { apiRequest } from '../services/api.js'

const toast = useToast()
const confirm = useConfirm()

const loading = ref(false)
const query = ref('')
const vehicles = ref([])
const clients = ref([])
const modalVisible = ref(false)
const editingVehicle = ref(null)

const filteredVehicles = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('pt-BR')
  if (!search) return vehicles.value
  return vehicles.value.filter((vehicle) =>
    `${vehicle.placa} ${vehicle.marca} ${vehicle.modelo} ${vehicle.cliente.nome}`
      .toLocaleLowerCase('pt-BR')
      .includes(search),
  )
})

async function loadData() {
  loading.value = true
  try {
    const [vehicleList, clientList] = await Promise.all([
      apiRequest('/veiculos'),
      apiRequest('/clientes'),
    ])
    vehicles.value = vehicleList
    clients.value = clientList
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingVehicle.value = null
  modalVisible.value = true
}

function openEdit(vehicle) {
  editingVehicle.value = vehicle
  modalVisible.value = true
}

function confirmDelete(vehicle) {
  confirm.require({
    message: `Deseja excluir o veículo ${vehicle.placa}?`,
    header: 'Confirmar exclusão',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
    acceptProps: { label: 'Excluir', severity: 'danger' },
    accept: async () => {
      try {
        await apiRequest(`/veiculos/${vehicle.id}`, { method: 'DELETE' })
        await loadData()
        toast.add({
          severity: 'success',
          summary: 'Excluído',
          detail: 'Veículo excluído.',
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
      <h2>Veículos cadastrados</h2>
      <p class="muted">Cada veículo fica vinculado ao seu cliente.</p>
    </div>
    <div class="toolbar-controls">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="query" placeholder="Buscar placa, modelo ou cliente..." />
      </IconField>
      <Button label="Novo veículo" icon="pi pi-plus" @click="openCreate" />
    </div>
  </section>

  <section class="panel table-panel">
    <DataTable :value="filteredVehicles" :loading="loading" stripedRows>
      <template #empty>Nenhum veículo cadastrado.</template>

      <Column header="VEÍCULO">
        <template #body="{ data }">
          <div class="vehicle-name">
            <span class="vehicle-icon"><i class="pi pi-car"></i></span>
            <div>
              <strong>{{ data.marca }} {{ data.modelo }}</strong>
              <small class="table-subtext">{{ data.ano }}</small>
            </div>
          </div>
        </template>
      </Column>

      <Column header="PLACA">
        <template #body="{ data }">
          <span class="plate">{{ data.placa }}</span>
        </template>
      </Column>

      <Column header="ANO / COR">
        <template #body="{ data }">
          {{ data.ano }}<span v-if="data.cor"> · {{ data.cor }}</span>
        </template>
      </Column>

      <Column header="CLIENTE VINCULADO">
        <template #body="{ data }">
          {{ data.cliente.nome }}
        </template>
      </Column>

      <Column header="" style="width: 7rem">
        <template #body="{ data }">
          <div class="row-actions">
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="secondary"
              text
              rounded
              aria-label="Editar veículo"
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              text
              rounded
              aria-label="Excluir veículo"
              @click="confirmDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>

  <VehicleModal
    v-model:visible="modalVisible"
    :vehicle="editingVehicle"
    :clients="clients"
    @saved="loadData"
  />
</template>
