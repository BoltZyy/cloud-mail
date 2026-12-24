<template>
  <el-dialog
      v-model="addDialog.open"
      :title="addDialog.relogin ? $t('accountsReloginTitle') : $t('accountsAddTitle')"
      width="min(420px, 92vw)"
      append-to-body
      :close-on-click-modal="false"
      class="add-account-dialog"
      @close="onDialogClose"
  >
    <div v-if="view.pendingAdmin" class="aa-body">
      <el-alert type="warning" :closable="false" show-icon :title="$t('accountsAdminWarning')"/>
      <div class="aa-admin-email">{{ view.pendingAdmin.email }}</div>
    </div>
    <div v-else class="aa-body">
      <el-input
          v-model="form.email"
          :placeholder="$t('accountsEmailPlaceholder')"
          :readonly="addDialog.relogin"
          autocomplete="off"
          @keyup.enter="submit"
      />
      <el-input
          v-model="form.password"
          type="password"
          show-password
          :placeholder="$t('accountsPasswordPlaceholder')"
          autocomplete="current-password"
          @keyup.enter="submit"
      />
      <div v-if="needsCaptcha" class="aa-captcha">
        <div ref="captchaEl" :key="captchaKey"></div>
        <span v-if="captchaError" class="aa-error">{{ $t('verifyModuleFailed', {action: $t('loginBtn')}) }}</span>
      </div>
      <el-checkbox v-model="form.remember">{{ $t('accountsRemember') }}</el-checkbox>
      <div class="aa-hint">{{ $t('accountsRememberHint') }}</div>
    </div>
    <template #footer>
      <template v-if="view.pendingAdmin">
        <el-button @click="cancelAdmin">{{ $t('cancel') }}</el-button>
        <el-button type="primary" :loading="loading" @click="confirmAdmin">{{ $t('accountsAdminConfirm') }}</el-button>
      </template>
      <template v-else>
        <el-button @click="closeAddDialog">{{ $t('cancel') }}</el-button>
        <el-button type="primary" :loading="loading" @click="submit">
          {{ addDialog.relogin ? $t('loginBtn') : $t('accountsAdd') }}
        </el-button>
      </template>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, nextTick, onBeforeUnmount, reactive, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {useSettingStore} from '@/store/setting.js'
import {isEmail} from '@/utils/verify-utils.js'
import {reloadTurnstileScript} from '@/utils/turnstile-script.js'
import {
  accountsView as view,
  addDialog,
  addAccount,
  cancelPendingAdd,
  closeAddDialog,
  confirmPendingAdd,
} from '@/utils/use-accounts.js'

const {t} = useI18n()
const settingStore = useSettingStore()
const form = reactive({email: '', password: '', remember: false})
const loading = ref(false)
const captchaEl = ref(null)
const captchaKey = ref(0)
const captchaError = ref(false)
let captchaToken = ''
let widgetId = null

// Same rule as the login page: mode 0 = always verify, mode 2 = verify after a failed attempt.
const needsCaptcha = computed(() => {
  const {loginVerify, loginVerifyOpen} = settingStore.settings
  return loginVerify === 0 || (loginVerify === 2 && !!loginVerifyOpen)
})

function removeCaptcha() {
  if (widgetId !== null) window.turnstile?.remove(widgetId)
  widgetId = null
  captchaToken = ''
  captchaError.value = false
}

async function renderCaptcha() {
  removeCaptcha()
  captchaKey.value++
  await nextTick()
  const container = captchaEl.value
  if (!container) return
  try {
    const api = window.turnstile?.render ? window.turnstile : await reloadTurnstileScript()
    widgetId = api.render(container, {
      sitekey: settingStore.settings.siteKey,
      size: 'flexible',
      callback: (token) => {
        captchaToken = token
        captchaError.value = false
      },
      'expired-callback': () => {
        captchaToken = ''
      },
      'error-callback': () => {
        captchaToken = ''
        captchaError.value = true
        return true
      },
    })
  } catch (e) {
    captchaError.value = true
  }
}

watch(() => addDialog.open, async (open) => {
  if (open) {
    form.email = addDialog.email
    form.password = ''
    form.remember = false
    if (needsCaptcha.value) await renderCaptcha()
  } else {
    removeCaptcha()
    form.password = ''
  }
})

watch(needsCaptcha, async (need) => {
  if (!addDialog.open) return
  if (need) await renderCaptcha()
  else removeCaptcha()
})

onBeforeUnmount(removeCaptcha)

function onDialogClose() {
  // closing with the X / Esc while an admin confirmation is pending must discard (and revoke) that login
  if (view.value.pendingAdmin) cancelPendingAdd()
}

async function submit() {
  if (loading.value) return
  const email = form.email.trim()
  if (!email) {
    ElMessage({message: t('emptyEmailMsg'), type: 'error', plain: true})
    return
  }
  if (!isEmail(email)) {
    ElMessage({message: t('notEmailMsg'), type: 'error', plain: true})
    return
  }
  if (!form.password) {
    ElMessage({message: t('emptyPwdMsg'), type: 'error', plain: true})
    return
  }
  if (needsCaptcha.value && !captchaToken) {
    ElMessage({message: t('botVerifyMsg'), type: 'error', plain: true})
    if (captchaError.value || widgetId === null) await renderCaptcha()
    return
  }
  loading.value = true
  try {
    const r = await addAccount({email, password: form.password, captcha: captchaToken, remember: form.remember})
    if (!r.ok && r.error === 'login_failed') {
      if (r.code === 400) settingStore.settings.loginVerifyOpen = true
      if (needsCaptcha.value) await renderCaptcha() // a captcha token is single use
    }
  } finally {
    loading.value = false
  }
}

async function confirmAdmin() {
  if (loading.value) return
  loading.value = true
  try {
    await confirmPendingAdd()
  } finally {
    loading.value = false
  }
}

async function cancelAdmin() {
  await cancelPendingAdd()
}
</script>

<style scoped>
.aa-body {
  display: grid;
  gap: 12px;
}

.aa-hint {
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.aa-error {
  font-size: 12px;
  color: var(--el-color-danger);
}

.aa-admin-email {
  font-weight: 600;
  word-break: break-all;
  text-align: center;
}
</style>
