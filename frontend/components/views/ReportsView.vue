<script setup>
import { computed, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { formatCurrency } from '../utils/formatters.js'

const toast = useToast()

const loading = ref(false)
const appointments = ref([])
const attendances = ref([])

const now = new Date()
const currentMonthLabel = computed(() => {
  const label = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(now)
  return label.charAt(0).toUpperCase() + label.slice(1)
})

const monthAppointments = computed(() =>
  appointments.value.filter((item) => {
    const date = new Date(item.dataHora)
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  }),
)

const totalMonthAppointments = computed(() =>
  monthAppointments.value.filter((item) => item.status !== 'CANCELADO').length,
)

const attendanceRate = computed(() => {
  const arrived = monthAppointments.value.filter(
    (item) => item.status === 'CONCLUIDO' || item.status === 'EM_ANDAMENTO',
  ).length
  const cancelled = monthAppointments.value.filter((item) => item.status === 'CANCELADO').length
  const denominator = arrived + cancelled
  if (denominator === 0) return 0
  return Math.round((arrived / denominator) * 100)
})

const monthRevenue = computed(() =>
  attendances.value
    .filter((item) => {
      const date = new Date(item.concluidoEm)
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    })
    .reduce((sum, item) => sum + Number(item.valor || 0), 0),
)

const scheduleOccupancy = computed(() => {
  if (monthAppointments.value.length === 0) return 0
  const activeOrDone = monthAppointments.value.filter(
    (item) => item.status !== 'CANCELADO',
  ).length
  return Math.round((activeOrDone / monthAppointments.value.length) * 100)
})

const weekdayBars = computed(() => {
  const days = [
    { label: 'Seg', dayIndex: 1 },
    { label: 'Ter', dayIndex: 2 },
    { label: 'Qua', dayIndex: 3 },
    { label: 'Qui', dayIndex: 4 },
    { label: 'Sex', dayIndex: 5 },
    { label: 'Sáb', dayIndex: 6 },
  ]

  const counts = days.map((day) => ({
    ...day,
    count: monthAppointments.value.filter(
      (item) => item.status !== 'CANCELADO' && new Date(item.dataHora).getDay() === day.dayIndex,
    ).length,
  }))

  const max = Math.max(...counts.map((item) => item.count), 1)
  return counts.map((item) => ({
    ...item,
    heightPercent: item.count === 0 ? 8 : Math.max(16, Math.round((item.count / max) * 100)),
  }))
})

async function loadData() {
  loading.value = true
  try {
    const [appointmentList, attendanceList] = await Promise.all([
      apiRequest('/agendamentos'),
      apiRequest('/atendimentos'),
    ])
    appointments.value = appointmentList
    attendances.value = attendanceList
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Erro', detail: error.message, life: 4000 })
  } finally {
    loading.value = false
  }
}

function exportPdf() {
  window.print()
}

onMounted(loadData)
</script>

<template>
  <section class="list-toolbar">
    <div>
      <h2>Relatórios</h2>
      <p class="muted">{{ currentMonthLabel }}</p>
    </div>
    <div class="toolbar-controls no-print">
      <Button label="Exportar PDF" icon="pi pi-file-pdf" @click="exportPdf" />
    </div>
  </section>

  <div v-if="loading" class="empty-state">
    <ProgressSpinner style="width: 36px; height: 36px" />
    <p>Carregando relatórios...</p>
  </div>

  <template v-else>
    <section class="report-kpis">
      <article class="report-kpi-card">
        <span class="report-kpi-label">Agendamentos no mês</span>
        <strong>{{ String(totalMonthAppointments).padStart(2, '0') }}</strong>
      </article>
      <article class="report-kpi-card">
        <span class="report-kpi-label">Taxa de comparecimento</span>
        <strong>{{ attendanceRate }}%</strong>
      </article>
      <article class="report-kpi-card">
        <span class="report-kpi-label">Faturamento</span>
        <strong>{{ formatCurrency(monthRevenue) }}</strong>
      </article>
      <article class="report-kpi-card">
        <span class="report-kpi-label">Ocupação da agenda</span>
        <strong>{{ scheduleOccupancy }}%</strong>
      </article>
    </section>

    <section class="report-chart-card">
      <h3>Agendamentos por dia da semana</h3>
      <div class="bar-chart">
        <div v-for="bar in weekdayBars" :key="bar.label" class="bar-column">
          <div class="bar-track">
            <span class="bar-count">{{ bar.count }}</span>
            <div
              class="bar-fill"
              :class="{ 'bar-empty': bar.count === 0 }"
              :style="{ height: `${bar.heightPercent}%` }"
            ></div>
          </div>
          <span class="bar-label">{{ bar.label }}</span>
        </div>
      </div>
    </section>
  </template>
</template>
