<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import api, { getApiErrorMessage } from '@/api'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BrandMark from '@/components/ui/BrandMark.vue'
import GameIllustration from '@/components/ui/GameIllustration.vue'
import { useUserStore } from '@/stores/user'

declare const __APP_VERSION_LABEL__: string

const userStore = useUserStore()
// 构建期常量只作首屏兜底：提交钩子 bump 版本号时不会重建前端，
// 只认常量的话登录页会一直挂着旧版本。挂载后向服务端要真值。
const appVersionLabel = ref(__APP_VERSION_LABEL__)
const gameVersion = ref('')
const wxGameVersion = ref('')
const username = ref('')
const password = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)
const lockoutRemaining = ref(0)
const rateLimitRemaining = ref(0)

const usernameValid = computed(() => {
  const name = username.value
  if (!name)
    return { valid: false, message: '' }
  if (name.length < 3)
    return { valid: false, message: '用户名至少3位' }
  if (name.length > 32)
    return { valid: false, message: '用户名最多32位' }
  if (!/^\w+$/.test(name))
    return { valid: false, message: '只能包含字母、数字、下划线' }
  return { valid: true, message: '' }
})

function validateForm(): boolean {
  if (!username.value) {
    error.value = '请输入用户名'
    return false
  }
  if (!usernameValid.value.valid) {
    error.value = usernameValid.value.message
    return false
  }
  if (!password.value) {
    error.value = '请输入密码'
    return false
  }
  return true
}

async function handleSubmit() {
  if (!validateForm())
    return

  loading.value = true
  error.value = ''
  success.value = ''

  try {
    const result = await userStore.login(username.value, password.value)
    if (result.ok) {
      if (result.data?.mustChangePassword)
        success.value = '登录成功，请修改默认密码'
      setTimeout(() => {
        window.location.href = '/'
      }, 500)
    }
    else if (result.errorType === 'rate_limit') {
      error.value = result.error || '请求过于频繁，请稍后重试'
      if (result.remainingMs)
        rateLimitRemaining.value = Math.ceil(result.remainingMs / 1000)
    }
    else if (result.errorType === 'locked') {
      error.value = result.error || '账户已被锁定'
      if (result.remainingMs)
        lockoutRemaining.value = Math.ceil(result.remainingMs / 1000 / 60)
    }
    else {
      error.value = result.error || '登录失败'
    }
  }
  catch (e: any) {
    const data = e.response?.data
    if (data?.errorType === 'rate_limit') {
      error.value = getApiErrorMessage(data, '请求过于频繁')
      if (data.remainingMs)
        rateLimitRemaining.value = Math.ceil(data.remainingMs / 1000)
    }
    else if (data?.errorType === 'locked') {
      error.value = getApiErrorMessage(data, '账户已被锁定')
      if (data.remainingMs)
        lockoutRemaining.value = Math.ceil(data.remainingMs / 1000 / 60)
    }
    else {
      error.value = getApiErrorMessage(e, '操作异常')
    }
  }
  finally {
    loading.value = false
  }
}

async function fetchGameVersion() {
  try {
    const res = await api.get('/api/game-version')
    if (res.data.ok) {
      gameVersion.value = res.data.clientVersion
      wxGameVersion.value = res.data.wxClientVersion || ''
    }
  }
  catch (e) {
    console.error('获取游戏版本失败:', e)
  }
}

/** 面板版本号取服务端仓库根 version.json，构建期常量只兜底（服务不可达时不清空）。 */
async function fetchWebVersion() {
  try {
    const res = await api.get('/api/version')
    const label = String(res.data?.data?.label || '').trim()
    if (label)
      appVersionLabel.value = label
  }
  catch (e) {
    console.error('获取面板版本失败:', e)
  }
}

onMounted(() => {
  void fetchGameVersion()
  void fetchWebVersion()
})
</script>

<template>
  <main class="login-container">
    <GameIllustration class="login-scene" name="scene-farm" />
    <section class="login-card">
      <GameIllustration class="login-mascot" name="mascot-happy" />
      <header class="logo-area">
        <span class="logo-icon">
          <BrandMark :size="34" />
        </span>
        <div class="logo-text">
          <span class="logo-kicker">QQ FARM</span>
          <h1 class="logo-title">
            QQ农场智能助手
          </h1>
          <p class="logo-subtitle">
            超级管理员登录
          </p>
        </div>
      </header>

      <form class="form-area" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label" for="username">
            <span class="i-carbon-user" />
            用户名
          </label>
          <BaseInput
            id="username"
            v-model="username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
            required
          />
          <p v-if="username && !usernameValid.valid" class="form-hint error">
            {{ usernameValid.message }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label" for="password">
            <span class="i-carbon-locked" />
            密码
          </label>
          <BaseInput
            id="password"
            v-model="password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
            required
          />
        </div>

        <div v-if="error" class="message error-message" role="alert">
          <span class="i-carbon-warning-alt" />
          <div>
            {{ error }}
            <span v-if="lockoutRemaining > 0">（{{ lockoutRemaining }} 分钟后解锁）</span>
            <span v-if="rateLimitRemaining > 0">（{{ rateLimitRemaining }} 秒后可重试）</span>
          </div>
        </div>
        <div v-if="success" class="message success-message" role="status">
          <span class="i-carbon-checkmark-filled" />
          {{ success }}
        </div>

        <BaseButton type="submit" variant="primary" block :loading="loading" class="submit-btn">
          <span v-if="!loading" class="inline-flex items-center gap-2">
            <span class="i-carbon-login" />
            登录
          </span>
        </BaseButton>
      </form>

      <footer class="card-footer">
        <div class="footer-info">
          <span>Web {{ appVersionLabel }}</span>
          <span v-if="gameVersion">QQ {{ gameVersion }}</span>
          <span v-if="wxGameVersion">微信 {{ wxGameVersion }}</span>
        </div>
        <a href="https://github.com/602832789/qq-farm-bot" target="_blank" rel="noopener noreferrer" class="github-link" aria-label="GitHub">
          <span class="i-carbon-logo-github" />
        </a>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.login-container {
  position: relative;
  display: grid;
  width: 100%;
  min-height: 100dvh;
  place-items: center;
  overflow: hidden;
  padding: 28px 18px;
  color: var(--theme-text);
  background: var(--app-bg);
}

.login-scene {
  position: absolute;
  inset: auto 0 0;
  width: 100%;
  height: 44%;
  opacity: 0.9;
  pointer-events: none;
}

.login-scene :deep(svg) {
  width: 100%;
  height: 100% !important;
}

.login-card {
  position: relative;
  z-index: 1;
  width: min(430px, 100%);
  padding: 30px;
  border: var(--game-stroke-width) solid var(--game-stroke);
  border-radius: var(--ui-radius-card);
  background: var(--mat-paper);
  box-shadow: var(--surface-shadow), var(--game-press-shadow);
}

.login-mascot {
  position: absolute;
  top: -38px;
  right: 16px;
  width: 76px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--surface-border);
}

.logo-icon {
  display: grid;
  width: 56px;
  height: 56px;
  flex: none;
  place-items: center;
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  background: color-mix(in srgb, var(--theme-primary) 10%, var(--surface-1));
}

.logo-text {
  min-width: 0;
}

.logo-kicker {
  color: var(--theme-primary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
}

.logo-title {
  margin: 2px 0 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0;
}

.logo-subtitle {
  margin: 5px 0 0;
  color: var(--muted-text);
  font-size: 12px;
}

.form-area {
  display: flex;
  flex-direction: column;
  gap: 17px;
  padding-top: 24px;
}

.form-group {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 7px;
}

.form-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--theme-text);
  font-size: 13px;
  font-weight: 600;
}

.form-label > span {
  color: var(--theme-primary);
}

.login-card :deep(.base-input) {
  height: 42px;
  border-radius: var(--ui-radius-control);
}

.form-hint {
  margin: 0;
  color: var(--ui-danger);
  font-size: 11px;
}

.message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 11px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
}

.error-message {
  border-color: color-mix(in srgb, var(--ui-danger) 24%, transparent);
  color: var(--ui-danger);
  background: var(--ui-danger-soft);
}

.success-message {
  border-color: color-mix(in srgb, var(--theme-primary) 24%, transparent);
  color: var(--theme-primary);
  background: color-mix(in srgb, var(--theme-primary) 11%, var(--surface-1));
}

.submit-btn {
  margin-top: 2px;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22px;
  padding-top: 17px;
  border-top: 1px solid var(--surface-border);
  color: var(--muted-text);
  font-size: 10px;
}

.footer-info {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
}

.github-link {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 8px;
  color: var(--muted-text);
  text-decoration: none;
  transition:
    color 0.15s,
    background 0.15s;
}

.github-link:hover {
  color: var(--theme-primary);
  background: var(--surface-2);
}

@media (max-width: 480px) {
  .login-container {
    padding: 16px 12px;
  }

  .login-card {
    padding: 24px 20px;
  }

  .login-mascot {
    top: -30px;
    right: 10px;
    width: 60px;
  }

  .logo-title {
    font-size: 19px;
  }
}
</style>
