import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../services/api.js'
import { useAuthStore } from './auth.js'

const AWAITING_ARRIVAL_STATUSES = new Set(['AGENDADO', 'CONFIRMADO'])

export const useWorkshopStore = defineStore('workshop', () => {
  const dashboard = ref(null)
  const appointments = ref([])
  const nowMs = ref(Date.now())
  const dismissedArrivalIds = ref(new Set())
  const activeModalCount = ref(0)
  const updatingAppointmentId = ref(null)
  const arrivalDecisionBusy = ref(false)
  const arrivalError = ref('')

  const dueArrivalAppointments = computed(() =>
    appointments.value
      .filter(
        (item) =>
          AWAITING_ARRIVAL_STATUSES.has(item.status) &&
          new Date(item.dataHora).getTime() <= nowMs.value &&
          !dismissedArrivalIds.value.has(item.id),
      )
      .sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime()),
  )

  const activeArrivalPrompt = computed(() => {
    const auth = useAuthStore()
    if (!auth.isAuthenticated || activeModalCount.value > 0) return null
    return dueArrivalAppointments.value[0] || null
  })

  function setModalOpen(open) {
    activeModalCount.value = Math.max(0, activeModalCount.value + (open ? 1 : -1))
  }

  function resetState() {
    dashboard.value = null
    appointments.value = []
    dismissedArrivalIds.value = new Set()
    activeModalCount.value = 0
    updatingAppointmentId.value = null
    arrivalDecisionBusy.value = false
    arrivalError.value = ''
  }

  function clearDismissedFor(id) {
    if (!dismissedArrivalIds.value.has(id)) return
    const next = new Set(dismissedArrivalIds.value)
    next.delete(id)
    dismissedArrivalIds.value = next
  }

  function dismissArrivalPrompt(appointment) {
    if (!appointment || arrivalDecisionBusy.value) return
    const next = new Set(dismissedArrivalIds.value)
    next.add(appointment.id)
    dismissedArrivalIds.value = next
    arrivalError.value = ''
  }

  function tickClock() {
    nowMs.value = Date.now()
  }

  async function loadDashboardAndAppointments() {
    const [summary, appointmentList] = await Promise.all([
      apiRequest('/dashboard'),
      apiRequest('/agendamentos'),
    ])
    dashboard.value = summary
    appointments.value = appointmentList
    nowMs.value = Date.now()
    return { summary, appointmentList }
  }

  async function syncAppointments() {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) return
    try {
      const [appointmentList, summary] = await Promise.all([
        apiRequest('/agendamentos'),
        apiRequest('/dashboard'),
      ])
      appointments.value = appointmentList
      dashboard.value = summary
      nowMs.value = Date.now()
    } catch {
      // Silent background sync: explicit user actions surface API errors.
    }
  }

  async function updateAppointmentStatus(appointment, status) {
    const updated = await apiRequest(`/agendamentos/${appointment.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    appointments.value = appointments.value.map((item) => (item.id === updated.id ? updated : item))
    await loadDashboardAndAppointments()
    return updated
  }

  return {
    dashboard,
    appointments,
    nowMs,
    dismissedArrivalIds,
    updatingAppointmentId,
    arrivalDecisionBusy,
    arrivalError,
    dueArrivalAppointments,
    activeArrivalPrompt,
    setModalOpen,
    resetState,
    clearDismissedFor,
    dismissArrivalPrompt,
    tickClock,
    loadDashboardAndAppointments,
    syncAppointments,
    updateAppointmentStatus,
  }
})
