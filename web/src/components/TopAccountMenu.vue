<script setup lang="ts">
import type { Account } from '@/stores/account'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import AccountModal from '@/components/AccountModal.vue'
import RemarkModal from '@/components/RemarkModal.vue'
import { beginAccountSwitch } from '@/composables/useAccountSwitchScroll'
import { getPlatformClass, getPlatformLabel, useAccountStore } from '@/stores/account'
import { useStatusStore } from '@/stores/status'

const accountStore = useAccountStore()
const statusStore = useStatusStore()
const { accounts, currentAccount } = storeToRefs(accountStore)
const { status } = storeToRefs(statusStore)

const showAccountDropdown = ref(false)
const showAccountModal = ref(false)
const showRemarkModal = ref(false)
const accountToEdit = ref<any>(null)
const failedAvatars = ref(new Set<string>())

const dropdownId = useId()
const menuSurface = ref<HTMLElement | null>(null)
const triggerRef = useTemplateRef<HTMLElement>('trigger')
const dropdownPos = ref({ top: 0, left: 0, width: 320, maxHeight: 420 })

function onScroll() {
  if (showAccountDropdown.value)
    updateDropdownPos()
}

function onResize() {
  if (showAccountDropdown.value)
    updateDropdownPos()
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', onResize)
  accountStore.fetchAccounts()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onResize)
})

const platform = computed(() => getPlatformLabel(currentAccount.value?.platform))

function cleanText(value: unknown) {
  return String(value || '').trim()
}

function liveAccountName() {
  const name = cleanText(status.value?.status?.name)
  return name && name !== '未登录' ? name : ''
}

function liveAccountAvatar() {
  return cleanText(
    status.value?.status?.avatarUrl
    || (status.value?.status as any)?.avatar
    || '',
  )
}

function accountDisplayName(acc?: Account | null) {
  if (!acc)
    return '选择账号'

  const liveName = currentAccount.value?.id === acc.id ? liveAccountName() : ''
  const nick = cleanText(liveName || acc.nick)
  const remark = cleanText(acc.name)
  if (nick && remark && nick !== remark)
    return `${nick} (${remark})`
  if (nick)
    return nick
  if (remark)
    return remark
  return cleanText(acc.uin || acc.id) || '选择账号'
}

function accountSubtitle(acc?: Account | null) {
  if (!acc)
    return ''
  return cleanText(acc.uin || acc.id)
}

function avatarSource(acc?: Account | null) {
  if (!acc)
    return ''
  const explicit = currentAccount.value?.id === acc.id
    ? cleanText(liveAccountAvatar() || acc.avatar)
    : cleanText(acc.avatar)
  if (explicit)
    return explicit
  const qq = cleanText(acc.uin)
  if (qq && /^\d+$/.test(qq))
    return `https://q1.qlogo.cn/g?b=qq&nk=${qq}&s=100`
  return ''
}

function avatarKey(acc?: Account | null) {
  return cleanText(acc?.id || acc?.uin || acc?.wxid || '')
}

function shouldShowAvatar(acc?: Account | null) {
  const key = avatarKey(acc)
  return !!avatarSource(acc) && !!key && !failedAvatars.value.has(key)
}

function markAvatarFailed(acc?: Account | null) {
  const key = avatarKey(acc)
  if (!key)
    return
  const next = new Set(failedAvatars.value)
  next.add(key)
  failedAvatars.value = next
}

function avatarInitial(acc?: Account | null) {
  return accountDisplayName(acc).replace(/[()（）\s]/g, '').slice(0, 1) || '账'
}

const displayName = computed(() => accountDisplayName(currentAccount.value))
const currentAvatarSrc = computed(() => avatarSource(currentAccount.value))
const currentSubtitle = computed(() => accountSubtitle(currentAccount.value))

async function openDropdown() {
  updateDropdownPos()
  showAccountDropdown.value = true
  await nextTick()
  updateDropdownPos()
  menuSurface.value?.querySelector<HTMLElement>('button')?.focus()
}

function closeDropdown() {
  showAccountDropdown.value = false
}

function toggleDropdown() {
  if (showAccountDropdown.value) {
    closeDropdown()
    return
  }
  openDropdown()
}

function updateDropdownPos() {
  const el = triggerRef.value
  if (!el)
    return

  const rect = el.getBoundingClientRect()
  const viewportGap = 8
  const width = Math.min(320, window.innerWidth - viewportGap * 2)
  const left = Math.min(
    Math.max(viewportGap, rect.right - width),
    window.innerWidth - width - viewportGap,
  )

  const top = Math.min(rect.bottom + viewportGap, Math.max(viewportGap, window.innerHeight - 160))
  dropdownPos.value = {
    top,
    maxHeight: Math.max(0, window.innerHeight - top - viewportGap),
    left,
    width,
  }
}

function onMenuFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (next && !menuSurface.value?.contains(next) && !triggerRef.value?.contains(next))
    showAccountDropdown.value = false
}

function selectAccount(acc: any) {
  // 点当前账号不算切号，别触发一次无意义的数据重载
  if (String(acc?.id ?? '') === String(accountStore.currentAccountId || '')) {
    closeDropdown()
    return
  }
  // 先记录页面与所有滚动容器的位置，再切号；布局层会在数据回填期间持续还原
  beginAccountSwitch()
  accountStore.setCurrentAccount(acc)
  closeDropdown()
}

function openAddAccount() {
  accountToEdit.value = null
  showAccountModal.value = true
  closeDropdown()
}

function openRemarkModal(acc: any) {
  accountToEdit.value = acc
  showRemarkModal.value = true
  closeDropdown()
}

async function handleAccountSaved() {
  await accountStore.fetchAccounts()
  showAccountModal.value = false
  showRemarkModal.value = false
  accountToEdit.value = null
}
</script>

<template>
  <div class="relative">
    <button
      ref="trigger"
      type="button"
      :aria-expanded="showAccountDropdown"
      :aria-controls="dropdownId"
      aria-label="选择和管理账号"
      class="top-account-trigger min-w-0 flex items-center gap-3 rounded-xl px-2 py-2 text-left"
      @keydown.escape="closeDropdown"
      @click="toggleDropdown"
    >
      <span class="h-9 w-9 flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--surface-2)] ring-1 ring-[var(--surface-border-strong)]">
        <img
          v-if="shouldShowAvatar(currentAccount)"
          :src="currentAvatarSrc"
          :alt="displayName"
          class="h-full w-full object-cover"
          @error="markAvatarFailed(currentAccount)"
        >
        <span v-else class="text-sm text-[var(--muted-text)] font-semibold">
          {{ avatarInitial(currentAccount) }}
        </span>
      </span>
      <span class="min-w-0 flex flex-col">
        <span class="truncate text-sm text-[var(--theme-text)] font-semibold">
          {{ displayName }}
        </span>
        <span class="top-account-subtitle mt-0.5 flex items-center gap-1.5 text-xs text-[var(--muted-text)]">
          <span
            v-if="platform"
            class="rounded px-1 py-0.2 text-xs leading-tight font-medium"
            :class="getPlatformClass(currentAccount?.platform)"
          >
            {{ platform }}
          </span>
          <span v-if="currentSubtitle" class="truncate">{{ currentSubtitle }}</span>
        </span>
      </span>
      <span
        class="i-carbon-chevron-down shrink-0 text-[var(--muted-text)] transition-transform duration-200"
        :class="{ 'rotate-180': showAccountDropdown }"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="showAccountDropdown"
        class="fixed inset-0 z-[9998] bg-transparent"
        @click="closeDropdown"
      />

      <div
        v-if="showAccountDropdown"
        :id="dropdownId"
        ref="menuSurface"
        role="region"
        aria-label="账号列表与管理"
        class="account-menu-surface fixed z-[9999] overflow-y-auto border border-[color-mix(in_srgb,var(--surface-border)_70%,transparent)] rounded-xl bg-[var(--surface-1)]/95 py-1 shadow-xl backdrop-blur-sm"
        :style="{ top: `${dropdownPos.top}px`, left: `${dropdownPos.left}px`, width: `${dropdownPos.width}px`, maxHeight: `${dropdownPos.maxHeight}px` }"
        @keydown.escape.stop.prevent="closeDropdown"
        @focusout="onMenuFocusout"
      >
        <div class="custom-scrollbar max-h-72 overflow-y-auto">
          <template v-if="accounts.length > 0">
            <div
              v-for="acc in accounts"
              :key="acc.id || acc.uin"
              class="w-full flex items-center gap-3 px-4 py-2 transition-colors hover:bg-[color-mix(in_srgb,var(--surface-2)_60%,transparent)]"
              :style="{ backgroundColor: currentAccount?.id === acc.id ? 'color-mix(in srgb, var(--theme-primary) 10%, transparent)' : undefined }"
            >
              <button type="button" class="min-w-0 flex flex-1 items-center gap-3 text-left" :aria-label="`选择账号 ${accountDisplayName(acc)}`" :aria-pressed="currentAccount?.id === acc.id" @click="selectAccount(acc)">
                <div class="h-7 w-7 flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <img
                    v-if="shouldShowAvatar(acc)"
                    :src="avatarSource(acc)"
                    :alt="accountDisplayName(acc)"
                    class="h-full w-full object-cover"
                    @error="markAvatarFailed(acc)"
                  >
                  <span v-else class="text-xs text-[var(--muted-text)] font-semibold">
                    {{ avatarInitial(acc) }}
                  </span>
                </div>
                <div class="min-w-0 flex flex-1 flex-col items-start">
                  <span class="w-full truncate text-left text-sm font-medium">
                    {{ accountDisplayName(acc) }}
                  </span>
                  <div class="flex items-center gap-1.5">
                    <span
                      v-if="getPlatformLabel(acc.platform)"
                      class="rounded px-1 py-0.2 text-xs leading-tight font-medium"
                      :class="getPlatformClass(acc.platform)"
                    >
                      {{ getPlatformLabel(acc.platform) }}
                    </span>
                    <span v-if="accountSubtitle(acc)" class="text-xs text-[var(--muted-text)]">{{ accountSubtitle(acc) }}</span>
                  </div>
                </div>
              </button>
              <button
                type="button"
                :aria-label="`修改 ${accountDisplayName(acc)} 的备注`"
                class="rounded-full p-1 text-[var(--muted-text)] transition-colors hover:bg-[color-mix(in_srgb,var(--ui-blue-soft)_50%,transparent)] hover:text-[var(--ui-blue)]"
                title="修改备注"
                @click.stop="openRemarkModal(acc)"
              >
                <div class="i-carbon-edit" />
              </button>
              <div v-if="currentAccount?.id === acc.id" class="i-carbon-checkmark shrink-0" :style="{ color: 'var(--theme-primary)' }" />
            </div>
          </template>
          <div v-else class="px-4 py-3 text-center text-sm text-[var(--muted-text)]">
            暂无账号
          </div>
        </div>
        <div class="mt-1 border-t border-[var(--surface-border)] pt-1">
          <button
            class="w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-[color-mix(in_srgb,var(--surface-2)_50%,transparent)]"
            :style="{ color: 'var(--theme-primary)' }"
            @click="openAddAccount"
          >
            <div class="i-carbon-add" />
            <span>添加账号</span>
          </button>
          <router-link
            to="/settings"
            class="w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-[color-mix(in_srgb,var(--surface-2)_50%,transparent)]"
            :style="{ color: 'var(--theme-primary)' }"
            @click="closeDropdown"
          >
            <div class="i-carbon-add-alt" />
            <span>管理账号</span>
          </router-link>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <AccountModal
        :show="showAccountModal"
        :edit-data="accountToEdit"
        @close="showAccountModal = false; accountToEdit = null"
        @saved="handleAccountSaved"
      />

      <RemarkModal
        :show="showRemarkModal"
        :account="accountToEdit"
        @close="showRemarkModal = false"
        @saved="handleAccountSaved"
      />
    </Teleport>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.3);
  border-radius: 2px;
}
.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
}
.top-account-trigger {
  max-width: min(38vw, 280px);
  padding: 4px 8px 4px 4px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  transition:
    background 150ms,
    color 150ms;
}
.top-account-trigger:hover {
  background: var(--surface-2);
}
.account-menu-surface {
  border-color: var(--surface-border) !important;
  border-radius: 16px !important;
  background: color-mix(in srgb, var(--surface-1) 97%, transparent) !important;
  box-shadow: var(--surface-shadow) !important;
}
@media (max-width: 639px) {
  .top-account-trigger {
    max-width: min(46vw, 190px);
    gap: 8px;
    padding: 2px 8px 2px 2px;
  }
  .top-account-subtitle {
    display: none;
  }
}
</style>
