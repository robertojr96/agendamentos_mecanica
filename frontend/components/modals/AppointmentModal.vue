<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Listbox from 'primevue/listbox'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { useWorkshopStore } from '../stores/workshop.js'
import { formatCurrency, localDateTime } from '../utils/formatters.js'

const props = defineProps({
  visible: { type: Boolean, required: true },
  appointment: { type: Object, default: null },
  clients: { type: Array, default: () => [] },
  vehicles: { type: Array, default: () => [] },
  services: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:visible', 'saved'])

const router = useRouter()
const toast = useToast()
const workshop = useWorkshopStore()

const saving = ref(false)
const formError = ref('')
const selectedServiceId = ref(null)

const form = reactive({
  clienteId: null,
  veiculoId: null,
  dataHora: localDateTime(),
  servico: '',
  status: 'AGENDADO',
  observacoes: '',
  valor: null,
})

const statusOptions = [
  { label: 'Agendado', value: 'AGENDADO' },
  { label: 'Confirmado', value: 'CONFIRMADO' },
  { label: 'Em atendimento', value: 'EM_ANDAMENTO' },
  { label: 'Concluído', value: 'CONCLUIDO' },
  { label: 'Cancelado', value: 'CANCELADO' },
]

const vehiclesForClient = computed(() =>
  props.vehicles
    .filter((vehicle) => vehicle.clienteId === Number(form.clienteId))
    .map((vehicle) => ({
      ...vehicle,
      label: `${vehicle.placa} · ${vehicle.marca} ${vehicle.modelo}`,
    })),
)

const selectedCatalogService = computed(() =>
  props.services.find((service) => service.id === selectedServiceId.value) || null,
)

watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible) {
      workshop.setModalOpen(true)
      resetAndPopulate()
    } else if (!isVisible && wasVisible) {
      workshop.setModalOpen(false)
    }
  },
)

watch(
  () => form.clienteId,
  () => {
    if (
      form.veiculoId &&
      !vehiclesForClient.value.some((vehicle) => vehicle.id === Number(form.veiculoId))
    ) {
      form.veiculoId = null
    }
  },
)

function resetAndPopulate() {
  formError.value = ''
  selectedServiceId.value = null

  if (!props.appointment) {
    Object.assign(form, {
      clienteId: null,
      veiculoId: null,
      dataHora: localDateTime(),
      servico: '',
      status: 'AGENDADO',
      observacoes: '',
      valor: null,
    })
    return
  }

  Object.assign(form, {
    clienteId: props.appointment.clienteId,
    veiculoId: props.appointment.veiculoId,
    dataHora: localDateTime(props.appointment.dataHora),
    servico: props.appointment.servico,
    status: props.appointment.status,
    observacoes: props.appointment.observacoes || '',
    valor:
      props.appointment.valor !== null && props.appointment.valor !== undefined
        ? Number(props.appointment.valor)
        : null,
  })

  const matched = props.services.find(
    (service) =>
      service.nome.toLocaleLowerCase('pt-BR') === props.appointment.servico.toLocaleLowerCase('pt-BR'),
  )
  if (matched) selectedServiceId.value = matched.id
}

function handleServiceSelect(serviceId) {
  selectedServiceId.value = serviceId
  const match = props.services.find((service) => service.id === serviceId)
  if (!match) return
  form.servico = match.nome
  if (match.valor !== null && match.valor !== undefined) {
    form.valor = Number(match.valor)
  }
}

function goToServices() {
  emit('update:visible', false)
  void router.push({ name: 'services' })
}

async function submit() {
  formError.value = ''
  if (!form.clienteId || !form.veiculoId) {
    formError.value = 'Selecione o cliente e o veículo.'
    return
  }
  if (!form.servico || form.servico.trim().length < 3) {
    formError.value = 'Selecione um serviço da lista ou informe ao menos 3 caracteres.'
    return
  }

  saving.value = true
  try {
    const isEditing = Boolean(props.appointment)
    const payload = {
      clienteId: Number(form.clienteId),
      veiculoId: Number(form.veiculoId),
      dataHora: new Date(form.dataHora).toISOString(),
      servico: form.servico.trim(),
      observacoes: form.observacoes?.trim() || undefined,
      valor: form.valor === null || form.valor === '' ? undefined : Number(form.valor),
    }
    if (isEditing) payload.status = form.status

    const saved = await apiRequest(`/agendamentos${isEditing ? `/${props.appointment.id}` : ''}`, {
      method: isEditing ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    })

    workshop.clearDismissedFor(saved.id)
    toast.add({
      severity: 'success',
      summary: payload.status === 'CONCLUIDO' ? 'Atendimento concluído' : 'Agendamento salvo',
      detail:
        payload.status === 'CONCLUIDO'
          ? 'Atendimento concluído e adicionado ao histórico.'
          : 'Agendamento salvo com sucesso.',
      life: 3500,
    })
    emit('update:visible', false)
    emit('saved', saved)
  } catch (error) {
    formError.value = error.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :header="appointment ? 'Editar agendamento' : 'Novo agendamento'"
    :style="{ width: '38rem' }"
    :breakpoints="{ '640px': '95vw' }"
    @update:visible="(val) => emit('update:visible', val)"
  >
    <form class="modal-form" @submit.prevent="submit">
      <div class="form-row">
        <div class="field-group">
          <label for="appointment-client">Cliente</label>
          <Select
            id="appointment-client"
            v-model="form.clienteId"
            :options="clients"
            optionLabel="nome"
            optionValue="id"
            placeholder="Selecione o cliente"
            filter
            filterPlaceholder="Buscar cliente..."
            emptyMessage="Nenhum cliente cadastrado"
            fluid
          />
        </div>
        <div class="field-group">
          <label for="appointment-vehicle">Veículo</label>
          <Select
            id="appointment-vehicle"
            v-model="form.veiculoId"
            :options="vehiclesForClient"
            optionLabel="label"
            optionValue="id"
            placeholder="Selecione o veículo"
            :disabled="!form.clienteId"
            emptyMessage="Nenhum veículo vinculado"
            fluid
          />
        </div>
      </div>

      <p v-if="form.clienteId && vehiclesForClient.length === 0" class="field-hint">
        Este cliente ainda não possui veículo cadastrado.
      </p>

      <div class="form-row">
        <div class="field-group">
          <label for="appointment-date">Data e hora</label>
          <input
            id="appointment-date"
            v-model="form.dataHora"
            type="datetime-local"
            class="native-input"
            required
          />
        </div>
        <div v-if="appointment" class="field-group">
          <label for="appointment-status">Status</label>
          <Select
            id="appointment-status"
            v-model="form.status"
            :options="statusOptions"
            optionLabel="label"
            optionValue="value"
            fluid
          />
        </div>
      </div>

      <div class="field-group">
        <label for="appointment-service-list">Tipo do serviço</label>
        <template v-if="services.length > 0">
          <Listbox
            id="appointment-service-list"
            :modelValue="selectedServiceId"
            :options="services"
            optionLabel="nome"
            optionValue="id"
            :filter="true"
            filterPlaceholder="Buscar serviço na lista..."
            emptyFilterMessage="Nenhum serviço encontrado."
            listStyle="max-height: 190px"
            fluid
            @update:modelValue="handleServiceSelect"
          >
            <template #option="{ option }">
              <div class="service-option">
                <div>
                  <strong>{{ option.nome }}</strong>
                  <small v-if="option.descricao" class="table-subtext">{{ option.descricao }}</small>
                </div>
                <div class="service-option-meta">
                  <span v-if="option.duracaoMin">{{ option.duracaoMin }} min</span>
                  <strong v-if="option.valor !== null && option.valor !== undefined">
                    {{ formatCurrency(option.valor) }}
                  </strong>
                </div>
              </div>
            </template>
          </Listbox>

          <div v-if="selectedCatalogService" class="selected-service-chip">
            <span>Serviço selecionado: <strong>{{ selectedCatalogService.nome }}</strong></span>
            <span>{{ formatCurrency(selectedCatalogService.valor) }}</span>
          </div>
          <p v-else-if="appointment && form.servico" class="field-hint">
            Serviço atual deste agendamento: <strong>{{ form.servico }}</strong>. Selecione acima caso deseje alterar.
          </p>
        </template>

        <template v-else>
          <Message severity="info" :closable="false">
            Nenhum serviço cadastrado no catálogo ainda. Você pode digitar abaixo ou cadastrar no menu Serviços.
          </Message>
          <div class="form-row">
            <InputText
              v-model.trim="form.servico"
              placeholder="Ex.: Troca de óleo"
              minlength="3"
              fluid
            />
            <Button
              label="Cadastrar serviços"
              icon="pi pi-cog"
              severity="secondary"
              outlined
              type="button"
              @click="goToServices"
            />
          </div>
        </template>
      </div>

      <div class="field-group">
        <label for="appointment-value">Valor do serviço <span class="optional">(opcional)</span></label>
        <InputNumber
          id="appointment-value"
          v-model="form.valor"
          mode="currency"
          currency="BRL"
          locale="pt-BR"
          :min="0"
          placeholder="R$ 0,00"
          fluid
        />
      </div>

      <div class="field-group">
        <label for="appointment-notes">
          Observações do atendimento <span class="optional">(opcional)</span>
        </label>
        <Textarea
          id="appointment-notes"
          v-model.trim="form.observacoes"
          rows="3"
          maxlength="2000"
          placeholder="Detalhes do serviço realizado"
          fluid
        />
      </div>

      <Message v-if="form.status === 'CONCLUIDO'" severity="success" :closable="false">
        Ao concluir, este serviço será registrado no histórico de atendimento.
      </Message>
      <Message v-if="formError" severity="error" :closable="false">{{ formError }}</Message>

      <div class="modal-footer">
        <Button
          label="Cancelar"
          severity="secondary"
          outlined
          type="button"
          @click="emit('update:visible', false)"
        />
        <Button
          label="Salvar agendamento"
          icon="pi pi-check"
          type="submit"
          :loading="saving"
          :disabled="clients.length === 0"
        />
      </div>
    </form>
  </Dialog>
</template>
