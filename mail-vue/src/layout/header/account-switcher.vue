<template>
  <div class="accounts">
    <div class="accounts-title">{{ $t('accountsTitle') }}</div>
    <ul class="accounts-list">
      <li v-for="account in view.accounts" :key="account.email" class="accounts-item" :class="{'is-active': account.isActive}">
        <button
            type="button"
            class="accounts-main"
            :disabled="account.isActive || view.switching || view.stale"
            @click="onSwitch(account)"
        >
          <span class="accounts-avatar">{{ account.email[0]?.toUpperCase() }}</span>
          <span class="accounts-text">
            <span class="accounts-email">{{ account.email }}</span>
            <span class="accounts-tags">
              <el-tag v-if="account.isActive" size="small" type="success">{{ $t('accountsCurrent') }}</el-tag>
              <el-tag v-if="account.needsLogin" size="small" type="warning">{{ $t('accountsSignIn') }}</el-tag>
              <el-tag v-if="account.isAdmin" size="small" type="danger">{{ $t('admin') }}</el-tag>
            </span>
          </span>
        </button>
        <button
            v-if="!account.isActive"
            type="button"
            class="accounts-remove"
            :aria-label="$t('accountsRemove')"
            :title="$t('accountsRemove')"
            :disabled="view.switching || view.stale"
            @click.stop="onRemove(account)"
        ><span aria-hidden="true">×</span></button>
      </li>
    </ul>
    <div class="accounts-actions">
      <el-button size="small" :disabled="!view.canAdd || view.stale" :title="view.canAdd ? '' : $t('accountsLimit', {max: view.max})" @click="onAdd">
        {{ $t('accountsAdd') }}
      </el-button>
      <el-button size="small" text type="danger" :disabled="view.stale" @click="onSignOutAll">{{ $t('accountsSignOutAll') }}</el-button>
    </div>
  </div>
</template>

<script setup>
import {useI18n} from 'vue-i18n'
import {
  accountsView as view,
  openAddDialog,
  removeFromDevice,
  signOutAll,
  switchTo,
} from '@/utils/use-accounts.js'

const emit = defineEmits(['close'])
const {t} = useI18n()

// The user card is a dropdown that swallows clicks outside it, so close it before anything is teleported to <body>.
function onSwitch(account) {
  emit('close')
  switchTo(account.email)
}

function onAdd() {
  emit('close')
  openAddDialog()
}

function onRemove(account) {
  emit('close')
  ElMessageBox.confirm(t('accountsRemoveConfirm', {email: account.email}), {
    confirmButtonText: t('confirm'),
    cancelButtonText: t('cancel'),
    type: 'warning',
  }).then(() => removeFromDevice(account.email)).catch(() => {})
}

function onSignOutAll() {
  emit('close')
  ElMessageBox.confirm(t('accountsSignOutAllConfirm', {count: view.value.count}), {
    confirmButtonText: t('confirm'),
    cancelButtonText: t('cancel'),
    type: 'warning',
  }).then(() => signOutAll()).catch(() => {})
}
</script>

<style scoped>
.accounts {
  width: 100%;
  padding: 12px 10px 0;
  box-sizing: border-box;
  border-top: 1px solid var(--el-border-color-lighter);
  margin-top: 12px;
}

.accounts-title {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 6px;
  padding-left: 4px;
}

.accounts-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 220px;
  overflow-y: auto;
}

.accounts-item {
  display: flex;
  align-items: center;
  gap: 4px;
  border-radius: 6px;
}

.accounts-item.is-active {
  background: var(--el-fill-color-light);
}

.accounts-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  border-radius: 6px;
}

.accounts-main:disabled {
  cursor: default;
}

.accounts-main:not(:disabled):hover {
  background: var(--el-fill-color-light);
}

.accounts-avatar {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.accounts-text {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.accounts-email {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 13px;
}

.accounts-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.accounts-remove {
  flex: none;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--el-text-color-secondary);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.accounts-remove:hover:not(:disabled) {
  color: var(--el-color-danger);
  background: var(--el-fill-color-light);
}

.accounts-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}
</style>
