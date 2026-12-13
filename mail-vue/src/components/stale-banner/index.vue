<template>
  <div v-if="view.stale" class="stale-banner" role="alert">
    <span class="stale-text">
      {{ view.staleReason === 'signed_out' ? $t('accountsStaleSignedOut') : $t('accountsStaleSwitched') }}
      <template v-if="view.holdReload"> {{ $t('accountsStaleHold') }}</template>
    </span>
    <el-button size="small" type="primary" :loading="busy" @click="reload">{{ $t('accountsReload') }}</el-button>
  </div>
</template>

<script setup>
import {ref} from 'vue'
import {accountsView as view, acknowledgeStale} from '@/utils/use-accounts.js'

const busy = ref(false)

async function reload() {
  if (busy.value) return
  busy.value = true
  try {
    await acknowledgeStale()
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.stale-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: calc(8px + env(safe-area-inset-top, 0px)) 16px 8px;
  font-size: 14px;
  line-height: 1.4;
  color: var(--el-text-color-primary);
  background: var(--el-color-warning-light-9);
  border-bottom: 1px solid var(--el-color-warning-light-5);
}

.stale-text {
  text-align: center;
}
</style>
