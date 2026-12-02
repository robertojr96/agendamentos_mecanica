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
import ServiceModal from '../modals/ServiceModal.vue'
import { apiRequest } from '../services/api.js'
import { formatCurrency } from '../utils/formatters.js'

const toast = useToast()
const confirm = useConfirm()

const loading = ref(false)
const query = ref('')
const services = ref([])
const modalVisible = ref(false)
const editingService = ref(null)

const filteredServices = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('pt-BR')
  if (!search) return services.value
  return services.value.filter((service) =>
    `${service.nome} ${service.descricao || ''}`.toLocaleLowerCase('pt-BR').includes(search),
  )
})

async function loadData() {
  loading.value = true
  try {
    services.value = await apiRequest('/servicos')
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingService.value = null
  modalVisible.value = true
}

function openEdit(service) {
  editingService.value = service
  modalVisible.value = true
}

function confirmDelete(service) {
  confirm.require({
    message: `Deseja excluir o serviço "${service.nome}"?`,
    header: 'Confirmar exclusão',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
    acceptProps: { label: 'Excluir', severity: 'danger' },
    accept: async () => {
      try {
        await apiRequest(`/servicos/${service.id}`, { method: 'DELETE' })
        await loadData()
        toast.add({
          severity: 'success',
          summary: 'Excluído',
          detail: 'Serviço excluído.',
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
      <h2>Catálogo de serviços</h2>
      <p class="muted">Cadastre os serviços oferecidos pela oficina para agilizar os agendamentos.</p>
    </div>
    <div class="toolbar-controls">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="query" placeholder="Buscar serviço ou descrição..." />
      </IconField>
      <Button label="Novo serviço" icon="pi pi-plus" @click="openCreate" />
    </div>
  </section>

  <section class="panel table-panel">
    <DataTable :value="filteredServices" :loading="loading" stripedRows>
      <template #empty>Nenhum serviço cadastrado.</template>

      <Column header="SERVIÇO">
        <template #body="{ data }">
          <strong>{{ data.nome }}</strong>
        </template>
      </Column>

      <Column header="DESCRIÇÃO">
        <template #body="{ data }">
          <span class="truncate-cell" :title="data.descricao || ''">
            {{ data.descricao || '—' }}
          </span>
        </template>
      </Column>

      <Column header="DURAÇÃO">
        <template #body="{ data }">
          {{ data.duracaoMin ? `${data.duracaoMin} min` : '—' }}
        </template>
      </Column>

      <Column header="VALOR PADRÃO">
        <template #body="{ data }">
          {{ formatCurrency(data.valor) }}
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
              aria-label="Editar serviço"
              @click="openEdit(data)"
            />
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              text
              rounded
              aria-label="Excluir serviço"
              @click="confirmDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>

  <ServiceModal v-model:visible="modalVisible" :service="editingService" @saved="loadData" />
</template>
