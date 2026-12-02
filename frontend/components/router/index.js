import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import AppLayout from '../layouts/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import AppointmentsView from '../views/AppointmentsView.vue'
import AttendancesView from '../views/AttendancesView.vue'
import ServicesView from '../views/ServicesView.vue'
import ClientsView from '../views/ClientsView.vue'
import VehiclesView from '../views/VehiclesView.vue'
import ReportsView from '../views/ReportsView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true, title: 'Entrar' },
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: DashboardView,
        meta: { title: 'Visão geral' },
      },
      {
        path: 'agendamentos',
        name: 'appointments',
        component: AppointmentsView,
        meta: { title: 'Agenda' },
      },
      {
        path: 'historico',
        name: 'attendances',
        component: AttendancesView,
        meta: { title: 'Histórico' },
      },
      {
        path: 'servicos',
        name: 'services',
        component: ServicesView,
        meta: { title: 'Serviços' },
      },
      {
        path: 'clientes',
        name: 'clients',
        component: ClientsView,
        meta: { title: 'Clientes' },
      },
      {
        path: 'veiculos',
        name: 'vehicles',
        component: VehiclesView,
        meta: { title: 'Veículos' },
      },
      {
        path: 'relatorios',
        name: 'reports',
        component: ReportsView,
        meta: { title: 'Relatórios' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth) {
    if (!auth.token) {
      return { name: 'login' }
    }
    if (!auth.tokenChecked) {
      const valid = await auth.conferirToken()
      if (!valid) {
        return { name: 'login' }
      }
    }
  }

  if (to.meta.guestOnly && auth.token) {
    const valid = auth.tokenChecked ? true : await auth.conferirToken()
    if (valid) {
      return { name: 'dashboard' }
    }
  }
})

export default router
