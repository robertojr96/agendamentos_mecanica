<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()

const authMode = ref('login')
const errorMessage = ref('')
const form = reactive({ nome: '', email: '', senha: '' })

async function submit() {
  errorMessage.value = ''
  try {
    if (authMode.value === 'login') {
      await auth.entrar({ email: form.email, senha: form.senha })
    } else {
      await auth.registrar({ nome: form.nome, email: form.email, senha: form.senha })
    }
    form.senha = ''
    toast.add({
      severity: 'success',
      summary: 'Bem-vindo',
      detail: 'Acesso realizado com sucesso.',
      life: 3000,
    })
    await router.push({ name: 'dashboard' })
  } catch (error) {
    errorMessage.value = error.message
  }
}

function toggleMode() {
  authMode.value = authMode.value === 'login' ? 'register' : 'login'
  errorMessage.value = ''
}
</script>

<template>
  <main class="login-layout">
    <section class="login-brand">
      <a class="brand" href="#" @click.prevent>
        <span class="brand-mark">O</span>
        <span>oficina<span class="brand-dot">.</span></span>
      </a>
      <div class="brand-copy">
        <p class="eyebrow">GESTÃO AUTOMOTIVA</p>
        <h1>Seu negócio em movimento.</h1>
        <p>Organize clientes, veículos, serviços e atendimentos em um só lugar.</p>
      </div>
      <div class="login-illustration" aria-hidden="true">
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>
        <div class="garage-card">
          <span class="garage-card-icon"><i class="pi pi-car"></i></span>
          <div><strong>Oficina organizada</strong><small>Agenda e histórico juntos</small></div>
          <span class="online-dot"></span>
        </div>
        <div class="small-card">✓ &nbsp;Pronto para começar</div>
      </div>
      <p class="brand-footer">Uma oficina melhor começa com uma boa organização.</p>
    </section>

    <section class="login-panel">
      <form class="login-form" @submit.prevent="submit">
        <div class="mobile-brand brand">
          <span class="brand-mark">O</span><span>oficina<span class="brand-dot">.</span></span>
        </div>
        <p class="eyebrow">{{ authMode === 'login' ? 'BEM-VINDO DE VOLTA' : 'COMECE AGORA' }}</p>
        <h2>{{ authMode === 'login' ? 'Acesse sua conta' : 'Crie sua conta' }}</h2>
        <p class="muted">
          {{
            authMode === 'login'
              ? 'Entre para acompanhar sua oficina.'
              : 'Cadastre sua oficina para começar a organizar seus atendimentos.'
          }}
        </p>

        <div v-if="authMode === 'register'" class="field-group">
          <label for="auth-name">Nome</label>
          <InputText
            id="auth-name"
            v-model.trim="form.nome"
            autocomplete="name"
            minlength="2"
            placeholder="Seu nome"
            required
            fluid
          />
        </div>

        <div class="field-group">
          <label for="auth-email">E-mail</label>
          <InputText
            id="auth-email"
            v-model.trim="form.email"
            type="email"
            autocomplete="email"
            placeholder="voce@oficina.com"
            required
            fluid
          />
        </div>

        <div class="field-group">
          <label for="auth-password">Senha</label>
          <Password
            inputId="auth-password"
            v-model="form.senha"
            :feedback="false"
            toggleMask
            :inputProps="{
              autocomplete: authMode === 'login' ? 'current-password' : 'new-password',
              minlength: authMode === 'register' ? 8 : undefined,
              required: true,
            }"
            placeholder="Sua senha"
            fluid
          />
        </div>

        <Message v-if="errorMessage || auth.sessionNotice" severity="error" :closable="false">
          {{ errorMessage || auth.sessionNotice }}
        </Message>

        <Button
          :label="auth.busy ? 'Aguarde...' : authMode === 'login' ? 'Entrar na oficina' : 'Criar conta'"
          icon="pi pi-arrow-right"
          iconPos="right"
          type="submit"
          :loading="auth.busy"
          fluid
        />

        <p class="auth-switch">
          {{ authMode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?' }}
          <Button
            :label="authMode === 'login' ? 'Criar conta' : 'Entrar'"
            link
            size="small"
            type="button"
            @click="toggleMode"
          />
        </p>
      </form>
    </section>
  </main>
</template>
