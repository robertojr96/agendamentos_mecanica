<script setup>
import { reactive, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import { useToast } from 'primevue/usetoast'
import { apiRequest } from '../services/api.js'
import { useWorkshopStore } from '../stores/workshop.js'

const props = defineProps({
  visible: { type: Boolean, required: true },
  client: { type: Object, default: null },
})

const emit = defineEmits(['update:visible', 'saved'])

const toast = useToast()
const workshop = useWorkshopStore()

const saving = ref(false)
const formError = ref('')
const form = reactive({ nome: '', email: '', telefone: '' })

watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible) {
      workshop.setModalOpen(true)
      formError.value = ''
      if (props.client) {
        Object.assign(form, {
          nome: props.client.nome,
          email: props.client.email,
          telefone: props.client.telefone,
        })
      } else {
        Object.assign(form, { nome: '', email: '', telefone: '' })
      }
    } else if (!isVisible && wasVisible) {
      workshop.setModalOpen(false)
    }
  },
)

async function submit() {
  formError.value = ''
  saving.value = true
  try {
    const isEditing = Boolean(props.client)
    const saved = await apiRequest(`/clientes${isEditing ? `/${props.client.id}` : ''}`, {
      method: isEditing ? 'PATCH' : 'POST',
      body: JSON.stringify(form),
    })
    toast.add({
      severity: 'success',
      summary: 'Cliente salvo',
      detail: 'Cliente salvo com sucesso.',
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
    :header="client ? 'Editar cliente' : 'Novo cliente'"
    :style="{ width: '32rem' }"
    :breakpoints="{ '640px': '95vw' }"
    @update:visible="(val) => emit('update:visible', val)"
  >
    <form class="modal-form" @submit.prevent="submit">
      <div class="field-group">
        <label for="client-name">Nome completo</label>
        <InputText id="client-name" v-model.trim="form.nome" minlength="2" required autofocus fluid />
      </div>

      <div class="field-group">
        <label for="client-email">E-mail</label>
        <InputText id="client-email" v-model.trim="form.email" type="email" required fluid />
      </div>

      <div class="field-group">
        <label for="client-phone">Telefone</label>
        <InputText
          id="client-phone"
          v-model.trim="form.telefone"
          type="tel"
          pattern="(\(?[0-9]{2}\)?\s?)?([0-9]{4,5}-?[0-9]{4})"
          title="Use (DD) 99999-9999 ou 9999-9999"
          placeholder="(11) 99999-9999"
          required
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
        <Button label="Salvar cliente" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>
  </Dialog>
</template>
