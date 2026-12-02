<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import ArrivalPromptModal from '../modals/ArrivalPromptModal.vue'
import { useAuthStore } from '../stores/auth.js'
import { useWorkshopStore } from '../stores/workshop.js'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const auth = useAuthStore()
const workshop = useWorkshopStore()

const navigation = [
  { name: 'dashboard', to: '/', label: 'Visão geral' },
  { name: 'appointments', to: '/agendamentos', label: 'Agenda' },
  { name: 'clients', to: '/clientes', label: 'Clientes' },
  { name: 'vehicles', to: '/veiculos', label: 'Veículos' },
  { name: 'services', to: '/servicos', label: 'Serviços' },
  { name: 'attendances', to: '/historico', label: 'Histórico' },
  { name: 'reports', to: '/relatorios', label: 'Relatórios' },
]

function logout() {
  auth.sair()
  workshop.resetState()
  toast.add({
    severity: 'info',
    summary: 'Sessão encerrada',
    detail: 'Sua sessão foi encerrada.',
    life: 3000,
  })
  void router.push({ name: 'login' })
}

let clockTimer = null
let syncTimer = null

function handleVisibilityChange() {
  if (document.visibilityState !== 'visible') return
  workshop.tickClock()
  void workshop.syncAppointments()
}

onMounted(() => {
  void workshop.syncAppointments()
  clockTimer = window.setInterval(() => {
    workshop.tickClock()
  }, 1000)
  syncTimer = window.setInterval(() => {
    void workshop.syncAppointments()
  }, 30000)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  if (clockTimer !== null) window.clearInterval(clockTimer)
  if (syncTimer !== null) window.clearInterval(syncTimer)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar no-print">
      <RouterLink class="brand sidebar-brand" to="/">
        <span>{{ auth.user?.nome || 'Oficina Modelo' }}</span>
      </RouterLink>

      <nav class="main-nav" aria-label="Navegação principal">
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          :to="item.to"
          class="nav-item"
          :class="{ selected: route.name === item.name }"
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.name === 'appointments' && workshop.dashboard?.agendamentosHoje"
            class="nav-count"
          >
            {{ workshop.dashboard.agendamentosHoje }}
          </span>
        </RouterLink>
      </nav>

      <div class="sidebar-bottom">
        <div class="user-card">
          <div class="avatar">{{ auth.user?.nome?.slice(0, 1)?.toUpperCase() || 'O' }}</div>
          <div class="user-details">
            <strong>{{ auth.user?.nome || 'Oficina' }}</strong>
            <span>Administrador</span>
          </div>
          <Button
            class="logout-button"
            icon="pi pi-sign-out"
            text
            rounded
            aria-label="Sair da conta"
            @click="logout"
          />
        </div>
      </div>
    </aside>

    <div class="workspace">
      <main class="page-content">
        <RouterView />
      </main>
    </div>

    <ArrivalPromptModal />
  </div>
</template>
