<script setup>
import { computed, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import ClientModal from '../modals/ClientModal.vue'
import { apiRequest } from '../services/api.js'

const toast = useToast()

const loading = ref(false)
const query = ref('')
const clients = ref([])
const vehicles = ref([])
const modalVisible = ref(false)
const editingClient = ref(null)

const filteredClients = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('pt-BR')
  if (!search) return clients.value
  return clients.value.filter((client) =>
    `${client.nome} ${client.email} ${client.telefone}`.toLocaleLowerCase('pt-BR').includes(search),
  )
})

function vehicleCount(clientId) {
  return vehicles.value.filter((vehicle) => vehicle.clienteId === clientId).length
}

async function loadData() {
  loading.value = true
  try {
    const [clientList, vehicleList] = await Promise.all([
      apiRequest('/clientes'),
      apiRequest('/veiculos'),
    ])
    clients.value = clientList
    vehicles.value = vehicleList
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingClient.value = null
  modalVisible.value = true
}

function openEdit(client) {
  editingClient.value = client
  modalVisible.value = true
}

onMounted(loadData)
</script>

<template>
  <section class="list-toolbar">
    <div>
      <h2>Seus clientes</h2>
      <p class="muted">{{ clients.length }} cadastro(s) na oficina</p>
    </div>
    <div class="toolbar-controls">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="query" placeholder="Buscar cliente..." />
      </IconField>
      <Button label="Novo cliente" icon="pi pi-plus" @click="openCreate" />
    </div>
  </section>

  <section class="panel table-panel">
    <DataTable :value="filteredClients" :loading="loading" stripedRows>
      <template #empty>Nenhum cliente encontrado.</template>

      <Column header="CLIENTE">
        <template #body="{ data }">
          <div class="table-person">
            <span class="mini-avatar">{{ data.nome.slice(0, 1).toUpperCase() }}</span>
            <strong>{{ data.nome }}</strong>
          </div>
        </template>
      </Column>

      <Column field="email" header="E-MAIL" />
      <Column field="telefone" header="TELEFONE" />

      <Column header="VEÍCULOS">
        <template #body="{ data }">
          <Tag :value="String(vehicleCount(data.id))" severity="info" rounded />
        </template>
      </Column>

      <Column header="" style="width: 5rem">
        <template #body="{ data }">
          <div class="row-actions">
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="secondary"
              text
              rounded
              aria-label="Editar cliente"
              @click="openEdit(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>

  <ClientModal v-model:visible="modalVisible" :client="editingClient" @saved="loadData" />
</template>
