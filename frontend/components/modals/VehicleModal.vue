<script setup>
import { reactive, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { useWorkshopStore } from '../stores/workshop.js'

const props = defineProps({
  visible: { type: Boolean, required: true },
  vehicle: { type: Object, default: null },
  clients: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:visible', 'saved'])

const toast = useToast()
const workshop = useWorkshopStore()

const saving = ref(false)
const formError = ref('')
const form = reactive({
  clienteId: null,
  placa: '',
  marca: '',
  modelo: '',
  ano: new Date().getFullYear(),
  cor: '',
})

watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible) {
      workshop.setModalOpen(true)
      formError.value = ''
      if (props.vehicle) {
        Object.assign(form, {
          clienteId: props.vehicle.clienteId,
          placa: props.vehicle.placa,
          marca: props.vehicle.marca,
          modelo: props.vehicle.modelo,
          ano: props.vehicle.ano,
          cor: props.vehicle.cor || '',
        })
      } else {
        Object.assign(form, {
          clienteId: null,
          placa: '',
          marca: '',
          modelo: '',
          ano: new Date().getFullYear(),
          cor: '',
        })
      }
    } else if (!isVisible && wasVisible) {
      workshop.setModalOpen(false)
    }
  },
)

async function submit() {
  formError.value = ''
  if (!form.clienteId) {
    formError.value = 'Selecione o cliente proprietário.'
    return
  }

  saving.value = true
  try {
    const isEditing = Boolean(props.vehicle)
    const payload = {
      clienteId: Number(form.clienteId),
      placa: form.placa,
      marca: form.marca,
      modelo: form.modelo,
      ano: Number(form.ano),
      cor: form.cor || undefined,
    }
    const saved = await apiRequest(`/veiculos${isEditing ? `/${props.vehicle.id}` : ''}`, {
      method: isEditing ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    })

    toast.add({
      severity: 'success',
      summary: 'Veículo salvo',
      detail: 'Veículo salvo e vinculado ao cliente.',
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
    :header="vehicle ? 'Editar veículo' : 'Cadastrar veículo'"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '95vw' }"
    @update:visible="(val) => emit('update:visible', val)"
  >
    <form class="modal-form" @submit.prevent="submit">
      <div class="field-group">
        <label for="vehicle-owner">Cliente proprietário</label>
        <Select
          id="vehicle-owner"
          v-model="form.clienteId"
          :options="clients"
          optionLabel="nome"
          optionValue="id"
          placeholder="Selecione um cliente"
          filter
          filterPlaceholder="Buscar cliente..."
          emptyMessage="Nenhum cliente cadastrado"
          fluid
        />
      </div>
      <p v-if="clients.length === 0" class="field-hint">
        Cadastre um cliente antes de incluir um veículo.
      </p>

      <div class="form-row">
        <div class="field-group">
          <label for="vehicle-plate">Placa</label>
          <InputText
            id="vehicle-plate"
            v-model.trim="form.placa"
            pattern="[A-Za-z0-9-]{5,10}"
            maxlength="10"
            placeholder="ABC1D23"
            required
            fluid
          />
        </div>
        <div class="field-group">
          <label for="vehicle-year">Ano</label>
          <InputNumber
            id="vehicle-year"
            v-model="form.ano"
            :min="1950"
            :max="2100"
            :useGrouping="false"
            required
            fluid
          />
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label for="vehicle-brand">Marca</label>
          <InputText id="vehicle-brand" v-model.trim="form.marca" required fluid />
        </div>
        <div class="field-group">
          <label for="vehicle-model">Modelo</label>
          <InputText id="vehicle-model" v-model.trim="form.modelo" required fluid />
        </div>
      </div>

      <div class="field-group">
        <label for="vehicle-color">Cor <span class="optional">(opcional)</span></label>
        <InputText id="vehicle-color" v-model.trim="form.cor" fluid />
      </div>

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
          label="Salvar veículo"
          icon="pi pi-check"
          type="submit"
          :loading="saving"
          :disabled="clients.length === 0"
        />
      </div>
    </form>
  </Dialog>
</template>
