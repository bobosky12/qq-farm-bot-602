// 前端整体设计风格对齐 evolution：八套主题、蓝色中性默认、16px 卡片 / 8px 控件、
// 原生基础组件、药丸页签，以及页面 chrome 里不再残留农场绿硬编码。
// 这些是「看起来像 evolution」的硬约束，改动设计系统时必须同步改这里的断言。
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

import test from 'node:test'

const read = relative => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

const theme = read('src/utils/theme.ts')
const store = read('src/stores/app.ts')
const html = read('index.html')
const design = read('src/styles/evolution-design.css')
const main = read('src/main.ts')
const login = read('src/views/Login.vue')
const personal = read('src/views/Personal.vue')
const pet = read('src/views/Pet.vue')
const settings = read('src/views/Settings.vue')
const sidebar = read('src/components/Sidebar.vue')
const toast = read('src/components/ToastContainer.vue')
const baseComponents = {
  BaseButton: read('src/components/ui/BaseButton.vue'),
  BaseInput: read('src/components/ui/BaseInput.vue'),
  BaseSelect: read('src/components/ui/BaseSelect.vue'),
  BaseSwitch: read('src/components/ui/BaseSwitch.vue'),
  BaseTextarea: read('src/components/ui/BaseTextarea.vue'),
}

const THEME_KEYS = [
  'light-blue',
  'light-green',
  'light-pink',
  'dark-blue',
  'dark-purple',
  'dark-teal',
  'dark-orange',
  'dark-red',
]

// 旧版农场绿：一旦重新出现在页面 chrome 上，就说明设计风格又漂回去了。
const FARM_GREEN = /#edf3e4|#e0e9d4|#f4f7ec|#e6efd8|#438d63|#cfe8f9|#dcedc8|#81c784|rgba\(67, ?141, ?99/i

test('八套 evolution 主题，默认晴空蓝', () => {
  assert.match(theme, /export const THEME_KEY = 'ui_theme'/)
  assert.match(theme, /export const DEFAULT_THEME = 'light-blue'/)
  assert.match(theme, /'light-blue': \{ name: '晴空蓝', isDark: false, bg: '#f4f7fb'/)
  for (const key of THEME_KEYS)
    assert.match(theme, new RegExp(`'${key}':`), `主题定义缺少 ${key}`)
})

test('首屏脚本按 ui_theme 上色，并兼容旧 theme_mode', () => {
  for (const key of THEME_KEYS)
    assert.match(html, new RegExp(`'${key}':`), `首屏脚本缺少 ${key}`)
  assert.match(html, /localStorage\.getItem\('ui_theme'\)/)
  assert.match(html, /localStorage\.getItem\('theme_mode'\)/)
  assert.match(html, /meta\[name="theme-color"\]/)
  assert.match(html, /<meta name="theme-color" content="#f4f7fb" \/>/)
})

test('主题 store 接 evolution 主题，并守住服务端回包', () => {
  assert.match(store, /from '@\/utils\/theme'/)
  assert.match(store, /createRequestGuard\(\)/)
  assert.match(store, /const ticket = themeGuard\.next\(\)/)
  assert.match(store, /!themeGuard\.isStale\(ticket\)/)
  // 旧 light / dark 账号设置映射到蓝色主题，老用户不会被甩回旧绿色。
  assert.match(store, /stored === 'dark' \? 'dark-blue' : stored === 'light' \? 'light-blue' : null/)
  // 本地后端没有登录页品牌接口，store 不应再去请求它。
  assert.doesNotMatch(store, /login-links/)
})

test('设计令牌：卡片 16px、控件 8px、农场全屏背景关闭', () => {
  assert.match(design, /--ui-radius-card: 16px/)
  assert.match(design, /--ui-radius-control: 8px/)
  assert.match(design, /--surface-1:/)
  assert.match(design, /--app-bg:/)
  assert.match(design, /font-family: 'DM Sans'/)
  assert.match(design, /\.app-shell::before \{\s*display: none !important;/)
  // 令牌层必须排在旧样式之后加载，否则会被旧农场绿覆盖。
  const styleIndex = main.indexOf(`'./style.css'`)
  const designIndex = main.indexOf(`'./styles/evolution-design.css'`)
  assert.ok(styleIndex >= 0 && designIndex > styleIndex, 'evolution 令牌要在 style.css 之后导入')
})

test('登录页不再画农场风景，底色与卡片走主题令牌', () => {
  assert.doesNotMatch(login, /bg-decoration|sun-decoration|plant-decoration|ground-pattern|sky-gradient/)
  assert.match(login, /background: var\(--app-bg\)/)
  assert.match(login, /background: var\(--surface-1\)/)
  assert.match(login, /border-radius: var\(--ui-radius-card\)/)
})

test('页签统一成 evolution 药丸：选中态用主题色填充', () => {
  assert.match(design, /\.page-tabs \.n-tabs-tab--active[\s\S]{0,160}color: var\(--theme-on-primary\) !important/)
  assert.match(design, /\.page-tabs \.n-tabs-tab--active[\s\S]{0,160}background: var\(--theme-primary\) !important/)
  assert.match(personal, /\.personal-tab\.is-active \{[\s\S]{0,200}background: var\(--theme-primary\)/)
  assert.match(pet, /\.farm-page-tabs > button\[aria-pressed='true'\] \{[\s\S]{0,200}background: var\(--theme-primary\)/)
})

test('基础组件是 evolution 原生控件，不再套 naive-ui', () => {
  for (const [name, source] of Object.entries(baseComponents)) {
    assert.doesNotMatch(source, /naive-ui/, `${name} 不应再依赖 naive-ui`)
    assert.doesNotMatch(source, /<n-|<N[A-Z]/, `${name} 不应再渲染 naive 组件`)
  }
})

test('外壳、侧栏与通知都挂在主题令牌上', () => {
  assert.match(sidebar, /ThemeToggle/)
  assert.equal(existsSync(new URL('../src/components/ThemeSwitcher.vue', import.meta.url)), false, '旧的 ThemeSwitcher 应删除')
  assert.match(toast, /bg-\[var\(--surface-1\)\]/)
  assert.match(toast, /text-\[var\(--theme-text\)\]/)
})

test('页面 chrome 不再残留农场绿硬编码', () => {
  const files = { login, personal, pet, settings, sidebar, toast, design }
  for (const [name, source] of Object.entries(files))
    assert.doesNotMatch(source, FARM_GREEN, `${name} 仍残留农场绿硬编码`)
})
