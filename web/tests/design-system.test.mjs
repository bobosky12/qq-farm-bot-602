// 设计系统守卫：八套主题、游戏化令牌、插画着色、基础组件不依赖 naive-ui、
// 药丸页签，以及页面 chrome 不再残留农场绿硬编码。
// 这些是「看起来是一套设计」的硬约束，改设计系统时必须同步改这里的断言。
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

import test from 'node:test'

const read = relative => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

const theme = read('src/utils/theme.ts')
const store = read('src/stores/app.ts')
const html = read('index.html')
const design = read('src/styles/evolution-design.css')
const game = read('src/styles/game-design.css')
const main = read('src/main.ts')
const personal = read('src/views/Personal.vue')
const pet = read('src/views/Pet.vue')
const settings = read('src/views/Settings.vue')
const sidebar = read('src/components/Sidebar.vue')
const toast = read('src/components/ToastContainer.vue')
const illustration = read('src/components/ui/GameIllustration.vue')
const emptyState = read('src/components/ui/EmptyState.vue')
const header = read('src/components/ui/FarmPageHeader.vue')
const layout = read('src/layouts/DefaultLayout.vue')
const login = read('src/views/Login.vue')
const dashboard = read('src/views/Dashboard.vue')
const friends = read('src/views/Friends.vue')
const gameMall = read('src/views/GameMall.vue')
const illustrated = read('src/views/Illustrated.vue')
const analytics = read('src/views/Analytics.vue')
const ranch = read('src/views/Ranch.vue')
const farmScene = read('src/components/FarmScene.vue')
const farmLandCard = read('src/components/FarmLandCard.vue')
const ranchAnimalCard = read('src/components/ranch/RanchAnimalCard.vue')
const activityCenter = read('src/views/ActivityCenter.vue')
const activityDirectory = read('src/views/activity-center/ActivityDirectoryPage.vue')
const activityHeader = read('src/components/activity/ActivityHeader.vue')
const solarCalendar = read('src/views/SolarCalendar.vue')
const configManage = read('src/views/ConfigManage.vue')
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

function illustrations() {
  const dir = new URL('../src/assets/illustrations/', import.meta.url)
  return readdirSync(dir)
    .filter(name => name.endsWith('.svg'))
    .map(name => ({ name, source: readFileSync(new URL(name, dir), 'utf8') }))
}

function collectSourceFiles(dir = new URL('../src/', import.meta.url), acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir)
    if (entry.isDirectory())
      collectSourceFiles(full, acc)
    else if (/\.(?:vue|css|ts)$/.test(entry.name))
      acc.push(full)
  }
  return acc
}

/** 与 evolution 逐字锁定的文件：有对照测试钉住，保留上游原样的调色板类。 */
const FROZEN_FILES = new Set([
  'components/CheckCountdowns.vue',
  'components/DailyEarnings.vue',
  'components/SessionRuntimeStatus.vue',
  'components/overview/ResourceBalances.vue',
  'components/settings/HarvestLinkSettings.vue',
  'components/ranch/RanchPanel.vue',
  'components/pet/travel/TravelPanel.vue',
  'components/pet/travel/TravelAtlas.vue',
  'components/pet/travel/TravelParty.vue',
  'components/pet/travel/TravelPostcards.vue',
])

const PALETTE_UTIL_RE = /(?:[a-z-]+:)*(?:text|bg|border|ring|divide|from|to|via|fill|stroke)-(?:gray|slate|zinc|neutral|stone|green|emerald|red|rose|amber|yellow|orange|blue|sky|indigo|violet|purple|pink|teal|cyan|lime|fuchsia)-\d{2,3}(?:\/\d{1,3})?/g
const SRC_ROOT = new URL('../src/', import.meta.url)

/**
 * 已知「用了但源码里没有定义」的令牌：
 * - Naive UI 运行时注入的内部变量；
 * - 由脚本或内联 style 动态写入的变量（扫描只看静态定义）；
 * - `var(--chuanshu-${x})` 这类动态拼接被正则截断出的前缀。
 * 新增名字必须先给定义，确实是动态写入的再登记到这里。
 */
const ALLOWED_UNDEFINED_TOKENS = [
  '--chuanshu-',
  '--n-border-color',
  '--n-text-color-2',
  '--n-text-color-3',
  '--ov-exp-from',
  '--ov-exp-to',
  '--page-pad',
  '--panel-pad',
  '--panel-sticky-bg',
  '--run-log-mobile-height',
  '--sticky-top',
]

test('八套主题，默认晴空蓝', () => {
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

test('主题 store 接主题系统，并守住服务端回包', () => {
  assert.match(store, /from '@\/utils\/theme'/)
  assert.match(store, /createRequestGuard\(\)/)
  assert.match(store, /const ticket = themeGuard\.next\(\)/)
  assert.match(store, /!themeGuard\.isStale\(ticket\)/)
  // 旧 light / dark 账号设置映射到蓝色主题，老用户不会被甩回旧绿色。
  assert.match(store, /stored === 'dark' \? 'dark-blue' : stored === 'light' \? 'light-blue' : null/)
  // 本地后端没有登录页品牌接口，store 不应再去请求它。
  assert.doesNotMatch(store, /login-links/)
})

test('设计令牌：游戏化圆角、描边、按压与场景色', () => {
  assert.match(game, /--ui-radius-card: 22px/)
  assert.match(game, /--ui-radius-control: 14px/)
  assert.match(game, /--game-stroke-width: 2px/)
  assert.match(game, /--game-press-shadow: 0 4px 0 var\(--game-stroke\)/)
  for (const token of ['--scene-sky', '--scene-grass', '--scene-soil', '--scene-wood', '--mat-paper'])
    assert.match(game, new RegExp(`${token}:`), `缺少令牌 ${token}`)
  // 农场全屏背景保持关闭：插画只出现在页头与空态，不铺满整页。
  assert.match(design, /\.app-shell::before \{\s*display: none !important;/)
  // 设计层必须按顺序导入：旧样式 → evolution 令牌 → 游戏化层。
  const styleIndex = main.indexOf(`'./style.css'`)
  const designIndex = main.indexOf(`'./styles/evolution-design.css'`)
  const gameIndex = main.indexOf(`'./styles/game-design.css'`)
  assert.ok(styleIndex >= 0 && designIndex > styleIndex && gameIndex > designIndex, '设计层必须按顺序导入')
})

test('插画只用 CSS 变量着色，且不带 id', () => {
  const files = illustrations()
  assert.ok(files.length >= 16, `插画数量不足：${files.length}`)
  for (const { name, source } of files) {
    assert.doesNotMatch(source, /\sid=/, `${name} 不能带 id（内联多份会撞名）`)
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}|rgba\(/, `${name} 不能写死颜色`)
    assert.match(source, /var\(--/, `${name} 必须用 CSS 变量着色`)
  }
  assert.match(illustration, /import\.meta\.glob\('\.\.\/\.\.\/assets\/illustrations\/\*\.svg'/)
  assert.match(illustration, /query: '\?raw'/)
  assert.match(emptyState, /<GameIllustration/)
})

test('页签统一成药丸：选中态用主题色填充', () => {
  assert.match(design, /\.page-tabs \.n-tabs-tab--active[\s\S]{0,160}color: var\(--theme-on-primary\) !important/)
  assert.match(design, /\.page-tabs \.n-tabs-tab--active[\s\S]{0,160}background: var\(--theme-primary\) !important/)
  assert.match(game, /\.page-tabs \.n-tabs-tab--active[\s\S]{0,160}border-color: var\(--game-stroke\) !important/)
  assert.match(personal, /\.personal-tab\.is-active \{[\s\S]{0,200}background: var\(--theme-primary\)/)
  assert.match(personal, /\.personal-tab\.is-active \{[\s\S]{0,240}border-color: var\(--game-stroke\)/)
  assert.match(pet, /\.farm-page-tabs > button\[aria-pressed='true'\] \{[\s\S]{0,200}background: var\(--theme-primary\)/)
  assert.match(pet, /\.farm-page-tabs > button\[aria-pressed='true'\] \{[\s\S]{0,240}border-color: var\(--game-stroke\)/)
})

test('外壳与页头走游戏化令牌', () => {
  // 侧栏：墨线分隔，选中项是主题渐变 + 墨线 + 按压。
  assert.match(sidebar, /border-right: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(sidebar, /\.farm-nav-item\.is-active \{[\s\S]{0,240}background: var\(--theme-gradient\)/)
  assert.match(sidebar, /\.farm-nav-item\.is-active \{[\s\S]{0,240}color: var\(--theme-on-primary\)/)
  // 顶栏与页面容器。
  assert.match(layout, /border-bottom: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(layout, /padding: var\(--page-pad-y\) var\(--page-pad-x\)/)
  // 页头插画牌匾。
  assert.match(header, /<GameIllustration v-if="art"/)
  assert.match(header, /\.farm-page-header\.has-art \{[\s\S]{0,240}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(personal, /art="scene-farm"/)
  assert.match(pet, /art="scene-ranch"/)
})

test('基础组件是原生控件，不再套 naive-ui', () => {
  for (const [name, source] of Object.entries(baseComponents)) {
    assert.doesNotMatch(source, /naive-ui/, `${name} 不应再依赖 naive-ui`)
    assert.doesNotMatch(source, /<n-|<N[A-Z]/, `${name} 不应再渲染 naive 组件`)
  }
  // 按钮外观走设计层的 game-btn 变体，不再靠内联 style。
  assert.match(baseComponents.BaseButton, /base-button game-btn/)
  assert.match(baseComponents.BaseButton, /game-btn--primary/)
  assert.doesNotMatch(baseComponents.BaseButton, /:style="buttonStyle"/)
})

test('P0 页面接入游戏化基元', () => {
  // 登录页：场景插画 + 吉祥物 + 手账卡片。
  assert.match(login, /<GameIllustration class="login-scene" name="scene-farm"/)
  assert.match(login, /<GameIllustration class="login-mascot" name="mascot-happy"/)
  assert.match(login, /border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  // 设置页：目录选中项走主题渐变 + 墨线 + 按压。
  assert.match(settings, /\.settings-category\[aria-pressed='true'\] \{[\s\S]{0,240}background: var\(--theme-gradient\)/)
  // 好友页：筛选卡选中态与好友卡描边。
  assert.match(friends, /\.focus-tab\[aria-pressed='true'\] \{[\s\S]{0,240}background: var\(--theme-gradient\) !important/)
  assert.match(friends, /\.friend-card \{[\s\S]{0,200}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  // 概览页头是 evolution 一比一组件，只允许在外层加外框。
  assert.match(dashboard, /:deep\(\.farm-header\)/)
})

test('P1 页面与盘面接入游戏化基元', () => {
  // 商城、图鉴、牧场用插画页头；分析与流水用普通页头。
  assert.match(gameMall, /<FarmPageHeader[^>]*art="scene-shop"/)
  assert.match(illustrated, /<FarmPageHeader[^>]*art="scene-farm"/)
  assert.match(ranch, /<FarmPageHeader[^>]*art="scene-ranch"/)
  assert.match(analytics, /<FarmPageHeader title="数据分析"/)
  // 盘面：场景底图改为主题色现画，保留一键切回官方底图的开关；外框与气泡走墨线。
  assert.match(farmScene, /const USE_OFFICIAL_FIELD_BASE = false/)
  assert.match(farmScene, /function drawFieldBase/)
  assert.match(farmScene, /watch\(\(\) => appStore\.currentTheme/)
  assert.match(farmScene, /border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  // 卡片视图的土地卡与牧场栏舍卡走墨线与按压。
  assert.match(farmLandCard, /\.plot \{[\s\S]{0,400}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(ranchAnimalCard, /\.pen \{[\s\S]{0,400}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
})

test('P2 页面外框跟随游戏化令牌，玩法插画不动', () => {
  // 活动目录：入口卡与详情外框走墨线与纸面。
  assert.match(activityCenter, /\.activity-entry \{[\s\S]{0,400}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(activityDirectory, /\.activity-entry \{[\s\S]{0,400}border: var\(--game-stroke-width\) solid var\(--game-stroke\)/)
  assert.match(activityCenter, /\.activity-content \{[\s\S]{0,400}background: var\(--mat-paper\)/)
  // 活动页头固定浅色底，描边用本地深墨线，不能跟着深色主题变浅。
  assert.match(activityHeader, /--game-stroke: #2f3b33/)
  // 节令页签与配置管理页头。
  assert.match(solarCalendar, /\.season-tabs button\.selected \{[\s\S]{0,240}background: var\(--theme-primary\)/)
  assert.match(configManage, /<FarmPageHeader title="配置管理"/)
})

test('外壳、侧栏与通知都挂在主题令牌上', () => {
  assert.match(sidebar, /ThemeToggle/)
  assert.equal(existsSync(new URL('../src/components/ThemeSwitcher.vue', import.meta.url)), false, '旧的 ThemeSwitcher 应删除')
  assert.match(toast, /bg-\[var\(--surface-1\)\]/)
  assert.match(toast, /text-\[var\(--theme-text\)\]/)
})

test('旧农场配色与全屏背景已从 style.css 清掉', () => {
  const styleCss = read('src/style.css')
  assert.doesNotMatch(styleCss, /#edf3e5|#238452|#111418|#edf3e4/, '旧农场色值不该再出现在 style.css')
  assert.doesNotMatch(styleCss, /--ui-(?:bg|primary|ink|border|surface):/, '配色令牌统一由设计层提供')
  assert.doesNotMatch(styleCss, /farm-day|farm-scene/, '全屏农场背景与它的令牌已删除')
  // evolution 层仍然兜底隐藏全屏背景，防止有人把规则加回来。
  assert.match(design, /\.app-shell::before \{\s*display: none !important;/)
})

test('令牌没有落空：var(--x) 都有定义', () => {
  const used = new Set()
  const defined = new Set()
  for (const file of collectSourceFiles()) {
    const source = readFileSync(file, 'utf8')
    for (const match of source.matchAll(/var\(\s*(--[a-z0-9-]+)/g))
      used.add(match[1])
    for (const match of source.matchAll(/(--[a-z0-9-]+)['"`]?\s*:/g))
      defined.add(match[1])
    for (const match of source.matchAll(/setProperty\(\s*['"`]?(--[a-z0-9-]+)/g))
      defined.add(match[1])
  }
  const undefinedTokens = [...used].filter(name => !defined.has(name)).sort()
  assert.deepEqual(undefinedTokens, ALLOWED_UNDEFINED_TOKENS, '新增的 var(--x) 必须有定义；动态写入的令牌请登记到白名单')
})

test('Naive UI 只留给重型控件，按钮与表单控件已清零', () => {
  const sources = collectSourceFiles().map(file => readFileSync(file, 'utf8'))
  const naiveFiles = sources.filter(source => /naive-ui/.test(source)).length
  assert.ok(naiveFiles <= 41, `引用 naive-ui 的文件数涨到 ${naiveFiles}（基线 41）`)
  const simple = sources.flatMap(source => [...source.matchAll(/<N(?:Button|Input|InputNumber|Switch|Select|Checkbox|CheckboxGroup|Radio|RadioGroup)(?=[\s/>])/g)].map(match => match[0]))
  assert.deepEqual(simple, [], '按钮与表单控件必须用基础组件（BaseButton / BaseInput / BaseSelect / BaseSwitch / BaseCheckbox / BaseRadio）')
})

test('调色板工具类已全部换成令牌（冻结文件除外）', () => {
  const offenders = []
  const whiteOffenders = []
  for (const file of collectSourceFiles()) {
    // 只看模板与脚本里的工具类用法；style.css 里的是给冻结文件兜底的兼容选择器。
    if (!/\.(?:vue|ts)$/.test(file.pathname))
      continue
    const rel = decodeURIComponent(file.href.slice(SRC_ROOT.href.length))
    if (FROZEN_FILES.has(rel))
      continue
    const source = readFileSync(file, 'utf8')
    // <style> 块里的选择器不是工具类用法。
    const template = source.replace(/<style[\s\S]*?<\/style>/g, '')
    const hits = [...new Set([...template.matchAll(PALETTE_UTIL_RE)].map(match => match[0]))]
    if (hits.length)
      offenders.push(`${rel}: ${hits.join(', ')}`)
    for (const match of template.matchAll(/(?:class|:class)="([^"]*\btext-white\b[^"]*)"/g)) {
      if (!/bg-\[(?:var\(--scrim\)|rgb\(var\(--scrim-rgb\))/.test(match[1]))
        whiteOffenders.push(`${rel}: ${match[1].slice(0, 80)}`)
    }
  }
  assert.deepEqual(offenders, [], '仍有调色板工具类没换成令牌')
  assert.deepEqual(whiteOffenders, [], 'text-white 只能用在遮罩底上')
})

test('页面 chrome 不再残留农场绿硬编码', () => {
  const files = { personal, pet, settings, sidebar, toast, design, game }
  for (const [name, source] of Object.entries(files))
    assert.doesNotMatch(source, FARM_GREEN, `${name} 仍残留农场绿硬编码`)
})
