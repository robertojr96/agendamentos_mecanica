<script setup>
import { reactive, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { useWorkshopStore } from '../stores/workshop.js'

const props = defineProps({
  visible: { type: Boolean, required: true },
  service: { type: Object, default: null },
})

const emit = defineEmits(['update:visible', 'saved'])

const toast = useToast()
const workshop = useWorkshopStore()

const saving = ref(false)
const formError = ref('')
const form = reactive({
  nome: '',
  descricao: '',
  valor: null,
  duracaoMin: null,
})

watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible) {
      workshop.setModalOpen(true)
      formError.value = ''
      if (props.service) {
        Object.assign(form, {
          nome: props.service.nome,
          descricao: props.service.descricao || '',
          valor:
            props.service.valor !== null && props.service.valor !== undefined
              ? Number(props.service.valor)
              : null,
          duracaoMin: props.service.duracaoMin ?? null,
        })
      } else {
        Object.assign(form, { nome: '', descricao: '', valor: null, duracaoMin: null })
      }
    } else if (!isVisible && wasVisible) {
      workshop.setModalOpen(false)
    }
  },
)

async function submit() {
  formError.value = ''
  if (!form.nome || form.nome.trim().length < 3) {
    formError.value = 'Informe o nome do serviço com pelo menos 3 caracteres.'
    return
  }

  saving.value = true
  try {
    const isEditing = Boolean(props.service)
    const payload = {
      nome: form.nome.trim(),
      descricao: form.descricao?.trim() || undefined,
      valor: form.valor === null || form.valor === '' ? undefined : Number(form.valor),
      duracaoMin:
        form.duracaoMin === null || form.duracaoMin === '' ? undefined : Number(form.duracaoMin),
    }

    const saved = await apiRequest(`/servicos${isEditing ? `/${props.service.id}` : ''}`, {
      method: isEditing ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    })

    toast.add({
      severity: 'success',
      summary: 'Serviço salvo',
      detail: 'Serviço salvo com sucesso.',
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
    :header="service ? 'Editar serviço' : 'Novo serviço'"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '95vw' }"
    @update:visible="(val) => emit('update:visible', val)"
  >
    <form class="modal-form" @submit.prevent="submit">
      <div class="field-group">
        <label for="service-name">Nome do serviço</label>
        <InputText
          id="service-name"
          v-model.trim="form.nome"
          placeholder="Ex.: Troca de óleo"
          maxlength="120"
          required
          autofocus
          fluid
        />
      </div>

      <div class="form-row">
        <div class="field-group">
          <label for="service-value">Valor padrão <span class="optional">(opcional)</span></label>
          <InputNumber
            id="service-value"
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
          <label for="service-duration">Duração em min <span class="optional">(opcional)</span></label>
          <InputNumber
            id="service-duration"
            v-model="form.duracaoMin"
            :min="1"
            :max="1440"
            suffix=" min"
            placeholder="Ex.: 60"
            fluid
          />
        </div>
      </div>

      <div class="field-group">
        <label for="service-description">Descrição <span class="optional">(opcional)</span></label>
        <Textarea
          id="service-description"
          v-model.trim="form.descricao"
          rows="3"
          maxlength="1000"
          placeholder="Detalhes do que está incluso no serviço"
          fluid
        />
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
        <Button label="Salvar serviço" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
