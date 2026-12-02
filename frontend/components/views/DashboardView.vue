<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import { useToast } from 'primevue/usetoast'
import AppointmentModal from '../modals/AppointmentModal.vue'
import { apiRequest } from '../services/api.js'
import { useAuthStore } from '../stores/auth.js'
import { useWorkshopStore } from '../stores/workshop.js'
import { formatDate, formatTime } from '../utils/formatters.js'

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()
const workshop = useWorkshopStore()

const loading = ref(false)
const modalVisible = ref(false)
const clients = ref([])
const vehicles = ref([])
const services = ref([])

async function loadData() {
  loading.value = true
  try {
    await workshop.loadDashboardAndAppointments()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

async function openNewAppointment() {
  try {
    const [clientList, vehicleList, serviceList] = await Promise.all([
      apiRequest('/clientes'),
      apiRequest('/veiculos'),
      apiRequest('/servicos'),
    ])
    clients.value = clientList
    vehicles.value = vehicleList
    services.value = serviceList
    modalVisible.value = true
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  }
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

onMounted(loadData)
</script>

<template>
  <div v-if="loading && !workshop.dashboard" class="empty-state">
    <ProgressSpinner style="width: 36px; height: 36px" />
    <p>Carregando dados...</p>
  </div>

  <template v-else>
    <section class="welcome-row">
      <div>
        <p class="eyebrow">RESUMO DA OFICINA</p>
        <h2>Olá, {{ auth.user?.nome?.split(' ')[0] || 'bem-vindo' }} 👋</h2>
        <p class="muted">Veja o que está acontecendo na sua oficina hoje.</p>
      </div>
      <Button label="Agendar serviço" icon="pi pi-plus" @click="openNewAppointment" />
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-icon icon-blue"><i class="pi pi-calendar"></i></span>
        <span class="stat-label">Agendamentos hoje</span>
        <strong>{{ workshop.dashboard?.agendamentosHoje ?? 0 }}</strong>
        <span class="stat-foot">Na agenda de hoje</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon icon-green"><i class="pi pi-users"></i></span>
        <span class="stat-label">Clientes cadastrados</span>
        <strong>{{ workshop.dashboard?.totalClientes ?? 0 }}</strong>
        <span class="stat-foot">Clientes da oficina</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon icon-amber"><i class="pi pi-car"></i></span>
        <span class="stat-label">Veículos</span>
        <strong>{{ workshop.dashboard?.totalVeiculos ?? 0 }}</strong>
        <span class="stat-foot">Veículos cadastrados</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon icon-violet"><i class="pi pi-clock"></i></span>
        <span class="stat-label">Serviços em aberto</span>
        <strong>{{ workshop.dashboard?.agendamentosAbertos ?? 0 }}</strong>
        <span class="stat-foot">Aguardando conclusão</span>
      </article>
    </section>

    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">AGENDA</p>
            <h3>Próximos agendamentos</h3>
          </div>
          <Button
            label="Ver agenda"
            icon="pi pi-arrow-right"
            iconPos="right"
            link
            size="small"
            @click="router.push({ name: 'appointments' })"
          />
        </div>

        <div v-if="!workshop.dashboard?.proximosAgendamentos?.length" class="empty-state">
          <i class="pi pi-calendar"></i>
          <strong>Nenhum agendamento próximo</strong>
          <p>Quando você agendar um serviço, ele aparecerá aqui.</p>
        </div>
        <div v-else class="upcoming-list">
          <article
            v-for="item in workshop.dashboard.proximosAgendamentos"
            :key="item.id"
            class="upcoming-item"
          >
            <div class="date-tile">
              <strong>{{ new Date(item.dataHora).getDate() }}</strong>
              <span>
                {{
                  new Intl.DateTimeFormat('pt-BR', { month: 'short' })
                    .format(new Date(item.dataHora))
                    .replace('.', '')
                }}
              </span>
            </div>
            <div class="upcoming-info">
              <strong>{{ item.cliente.nome }}</strong>
              <span>{{ item.servico }} · {{ item.veiculo.placa }}</span>
            </div>
            <div class="upcoming-actions">
              <span class="time-label">{{ formatTime(item.dataHora) }}</span>
              <Button
                v-if="canComplete(item)"
                label="Concluir"
                icon="pi pi-check"
                size="small"
                severity="success"
                outlined
                :loading="workshop.updatingAppointmentId === item.id"
                @click="completeAppointment(item)"
              />
            </div>
          </article>
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">RECENTES</p>
            <h3>Últimos atendimentos</h3>
          </div>
          <Button
            label="Ver histórico"
            icon="pi pi-arrow-right"
            iconPos="right"
            link
            size="small"
            @click="router.push({ name: 'attendances' })"
          />
        </div>

        <div v-if="!workshop.dashboard?.atendimentosRecentes?.length" class="empty-state">
          <i class="pi pi-history"></i>
          <strong>Seu histórico está vazio</strong>
          <p>Atendimentos concluídos serão registrados automaticamente.</p>
        </div>
        <div v-else class="recent-list">
          <article
            v-for="item in workshop.dashboard.atendimentosRecentes"
            :key="item.id"
            class="recent-item"
          >
            <span class="recent-check"><i class="pi pi-check"></i></span>
            <div>
              <strong>{{ item.agendamento.cliente.nome }}</strong>
              <span>{{ item.agendamento.servico }} · {{ item.agendamento.veiculo.placa }}</span>
            </div>
            <small>{{ formatDate(item.concluidoEm, false) }}</small>
          </article>
        </div>
      </section>
    </div>

    <AppointmentModal
      v-model:visible="modalVisible"
      :clients="clients"
      :vehicles="vehicles"
      :services="services"
      @saved="loadData"
    />
  </template>
</template>
