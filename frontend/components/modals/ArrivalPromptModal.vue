<script setup>
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import { useToast } from 'primevue/usetoast'
import { useWorkshopStore } from '../stores/workshop.js'
import { formatDate } from '../utils/formatters.js'

const workshop = useWorkshopStore()
const toast = useToast()

async function decide(status) {
  const target = workshop.activeArrivalPrompt
  if (!target || workshop.arrivalDecisionBusy) return

  workshop.arrivalDecisionBusy = true
  workshop.arrivalError = ''
  try {
    await workshop.updateAppointmentStatus(target, status)
    toast.add({
      severity: 'success',
      summary: status === 'EM_ANDAMENTO' ? 'Veículo chegou' : 'Atendimento cancelado',
      detail:
        status === 'EM_ANDAMENTO'
          ? 'Chegada confirmada. Atendimento em andamento.'
          : 'Atendimento cancelado.',
      life: 3500,
    })
  } catch (error) {
    workshop.arrivalError = error.message
  } finally {
    workshop.arrivalDecisionBusy = false
  }
}
</script>

<template>
  <Dialog
    :visible="Boolean(workshop.activeArrivalPrompt)"
    modal
    :closable="!workshop.arrivalDecisionBusy"
    header="O veículo chegou?"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '95vw' }"
    @update:visible="(val) => { if (!val && workshop.activeArrivalPrompt) workshop.dismissArrivalPrompt(workshop.activeArrivalPrompt) }"
  >
    <div v-if="workshop.activeArrivalPrompt" class="arrival-body">
      <p class="eyebrow">HORÁRIO DO AGENDAMENTO</p>
      <p class="muted arrival-description">
        O horário deste agendamento chegou. Confirme se o veículo já chegou à oficina para iniciar o
        atendimento ou cancele este agendamento.
      </p>

      <div class="arrival-summary">
        <div>
          <span>Cliente</span>
          <strong>{{ workshop.activeArrivalPrompt.cliente.nome }}</strong>
          <small v-if="workshop.activeArrivalPrompt.cliente.telefone">
            {{ workshop.activeArrivalPrompt.cliente.telefone }}
          </small>
        </div>
        <div>
          <span>Veículo</span>
          <strong>
            {{ workshop.activeArrivalPrompt.veiculo.marca }}
            {{ workshop.activeArrivalPrompt.veiculo.modelo }}
          </strong>
          <small>{{ workshop.activeArrivalPrompt.veiculo.placa }}</small>
        </div>
        <div>
          <span>Serviço</span>
          <strong>{{ workshop.activeArrivalPrompt.servico }}</strong>
        </div>
        <div>
          <span>Horário agendado</span>
          <strong>{{ formatDate(workshop.activeArrivalPrompt.dataHora) }}</strong>
        </div>
      </div>

      <p v-if="workshop.dueArrivalAppointments.length > 1" class="field-hint">
        Há {{ workshop.dueArrivalAppointments.length }} agendamentos aguardando confirmação.
      </p>
      <Message v-if="workshop.arrivalError" severity="error" :closable="false">
        {{ workshop.arrivalError }}
      </Message>
    </div>

    <template #footer>
      <div v-if="workshop.activeArrivalPrompt" class="arrival-actions">
        <Button
          label="Responder depois"
          severity="secondary"
          outlined
          :disabled="workshop.arrivalDecisionBusy"
          @click="workshop.dismissArrivalPrompt(workshop.activeArrivalPrompt)"
        />
        <div class="arrival-decision-group">
          <Button
            label="Cancelar atendimento"
            icon="pi pi-times"
            severity="danger"
            :loading="workshop.arrivalDecisionBusy"
            @click="decide('CANCELADO')"
          />
          <Button
            label="Sim, veículo chegou"
            icon="pi pi-check"
            :loading="workshop.arrivalDecisionBusy"
            @click="decide('EM_ANDAMENTO')"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
