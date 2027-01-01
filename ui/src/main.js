import { App, applyDocumentTheme, applyHostStyleVariables } from '@modelcontextprotocol/ext-apps'

const app = new App({ name: 'sidebar-colors', version: '2.0.0' }, {})

const BUCKET_META = [
  { key: 'today', fallbackLabel: '今日重点', short: '今日', tintBg: 'rgba(244,63,94,0.14)', tintBd: 'rgba(251,113,133,0.34)', hex: '#f43f5e' },
  { key: 'pinned', fallbackLabel: '置顶常驻', short: '置顶', tintBg: 'rgba(139,92,246,0.15)', tintBd: 'rgba(167,139,250,0.36)', hex: '#8b5cf6' },
  { key: 'active', fallbackLabel: '进行中', short: '跟进', tintBg: 'rgba(245,158,11,0.14)', tintBd: 'rgba(251,191,36,0.34)', hex: '#f59e0b' },
  { key: 'unpinned', fallbackLabel: '常规任务', short: '常规', tintBg: 'rgba(59,130,246,0.13)', tintBd: 'rgba(96,165,250,0.32)', hex: '#3b82f6' },
  { key: 'done', fallbackLabel: '已完成', short: '完成', tintBg: 'rgba(16,185,129,0.14)', tintBd: 'rgba(52,211,153,0.34)', hex: '#10b981' },
  { key: 'system', fallbackLabel: '系统自动', short: '系统', tintBg: 'rgba(148,163,184,0.13)', tintBd: 'rgba(148,163,184,0.28)', hex: '#94a3b8' },
  { key: 'none', fallbackLabel: '无色标', short: '无色', tintBg: 'transparent', tintBd: 'var(--line)', hex: '' },
]

// Optical SVG gem colors for classic dot/block glyphs
const GEM_COLORS = {
  '🔴': { hi: '#ff7a9c', mid: '#f43f5e', lo: '#be123c', shape: 'circle' },
  '🟠': { hi: '#fdba74', mid: '#f97316', lo: '#c2410c', shape: 'circle' },
  '🟡': { hi: '#fde047', mid: '#eab308', lo: '#a16207', shape: 'circle' },
  '🟢': { hi: '#6ee7b7', mid: '#10b981', lo: '#047857', shape: 'circle' },
  '🔵': { hi: '#93c5fd', mid: '#3b82f6', lo: '#1d4ed8', shape: 'circle' },
  '🟣': { hi: '#ddd6fe', mid: '#8b5cf6', lo: '#5b21b6', shape: 'circle' },
  '⚪': { hi: '#e2e8f0', mid: '#94a3b8', lo: '#475569', shape: 'circle' },
  '⚫': { hi: '#94a3b8', mid: '#475569', lo: '#1e293b', shape: 'circle' },
  '🟥': { hi: '#ff7a9c', mid: '#f43f5e', lo: '#be123c', shape: 'square' },
  '🟧': { hi: '#fdba74', mid: '#f97316', lo: '#c2410c', shape: 'square' },
  '🟨': { hi: '#fde047', mid: '#eab308', lo: '#a16207', shape: 'square' },
  '🟩': { hi: '#6ee7b7', mid: '#10b981', lo: '#047857', shape: 'square' },
  '🟦': { hi: '#93c5fd', mid: '#3b82f6', lo: '#1d4ed8', shape: 'square' },
  '🟪': { hi: '#ddd6fe', mid: '#8b5cf6', lo: '#5b21b6', shape: 'square' },
  '⬜': { hi: '#e2e8f0', mid: '#94a3b8', lo: '#475569', shape: 'square' },
}

const PALETTE_CHOICES = [
  { glyph: '♦️', label: '♦️ 宝石红菱' },
  { glyph: '💎', label: '💎 棱面蓝钻' },
  { glyph: '🔸', label: '🔸 琥珀小菱' },
  { glyph: '❇️', label: '❇️ 祖母绿星' },
  { glyph: '▫️', label: '▫️ 珍珠白块' },
  { glyph: '✦', label: '✦ 四芒星曜' },
  { glyph: '◈', label: '◈ 双重棱钻' },
  { glyph: '◐', label: '◐ 进度半圆' },
  { glyph: '✓', label: '✓ 瑞士极简勾' },
  { glyph: '◦', label: '◦ 极简空点' },
  { glyph: '🔥', label: '🔥 今日必破' },
  { glyph: '🧭', label: '🧭 置顶主航道' },
  { glyph: '⚡', label: '⚡ 快速推进' },
  { glyph: '✅', label: '✅ 已完成' },
  { glyph: '⚙️', label: '⚙️ 系统自动' },
  { glyph: '🔺', label: '🔺 棱晶红三角' },
  { glyph: '💠', label: '💠 棱晶菱花' },
  { glyph: '🔶', label: '🔶 琥珀大菱' },
  { glyph: '🔹', label: '🔹 蓝晶微菱' },
  { glyph: '🔴', label: '🔴 光学红点' },
  { glyph: '🟣', label: '🟣 光学紫点' },
  { glyph: '🟡', label: '🟡 光学黄点' },
  { glyph: '🔵', label: '🔵 光学蓝点' },
  { glyph: '🟢', label: '🟢 光学绿点' },
  { glyph: '⚪', label: '⚪ 光学银点' },
  { glyph: '🟥', label: '🟥 建筑红块' },
  { glyph: '🟪', label: '🟪 建筑紫块' },
  { glyph: '🟨', label: '🟨 建筑黄块' },
  { glyph: '🟩', label: '🟩 建筑绿块' },
  { glyph: '⬜', label: '⬜ 建筑银块' },
  { glyph: 'none', label: '无图标（干净留白）' },
]

// Phosphor / Linear-grade Duotone 20x20 optical-grid SVG icons (1.5px stroke + 16% duotone tint)
const ICONS = {
  pin: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M12.2 3.2 16.8 7.8l-1.5 1.5-1.2-.3-3.2 3.2.6 2.1-1.3 1.3-3-3-3.5 3.5-.7-.7 3.5-3.5-3-3 1.3-1.3 2.1.6 3.2-3.2-.3-1.2 1.4-1.6Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="m10 2.8 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L10 2.8Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  starFill: '<svg class="icon-svg filled" viewBox="0 0 20 20"><path d="m10 2.6 2.3 4.6 5.1.7-3.7 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.7-3.6 5.1-.7L10 2.6Z"/></svg>',
  edit: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M13.6 3.4a2 2 0 0 1 2.8 2.8L7.5 15.1 3.6 16l.9-3.9 9.1-8.7Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/><path d="m11.8 5.2 2.8 2.8" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>',
  archive: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><rect x="2.6" y="3.2" width="14.8" height="3.6" rx="1.1" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><path d="M4.1 6.8v8.4a1.4 1.4 0 0 0 1.4 1.4h9a1.4 1.4 0 0 0 1.4-1.4V6.8" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M8.1 10.8h3.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  unarchive: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><rect x="2.6" y="3.2" width="14.8" height="3.6" rx="1.1" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><path d="M4.1 6.8v8.4a1.4 1.4 0 0 0 1.4 1.4h9a1.4 1.4 0 0 0 1.4-1.4V6.8M10 13.8V9.4m-2.2 2L10 9.2l2.2 2.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  undo: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M5.6 7.5h6.6a4.3 4.3 0 1 1 0 8.6H9.2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/><path d="M8.4 4.4 5.2 7.5l3.2 3.1" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refresh: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M16.4 10a6.4 6.4 0 1 1-1.7-4.4" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/><path d="M16.4 3.4v3.2h-3.2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  more: '<svg class="icon-svg" viewBox="0 0 20 20" fill="currentColor"><circle cx="4.5" cy="10" r="1.45"/><circle cx="10" cy="10" r="1.45"/><circle cx="15.5" cy="10" r="1.45"/></svg>',
  sliders: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M3.2 5.6h13.6M3.2 10h13.6M3.2 14.4h13.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><circle cx="7.4" cy="5.6" r="1.9" fill="var(--bg)" stroke="currentColor" stroke-width="1.45"/><circle cx="13" cy="10" r="1.9" fill="var(--bg)" stroke="currentColor" stroke-width="1.45"/><circle cx="6.6" cy="14.4" r="1.9" fill="var(--bg)" stroke="currentColor" stroke-width="1.45"/></svg>',
  checkSq: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="3" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.45"/><path d="m6.7 10.2 2.2 2.2 4.5-4.7" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><circle cx="9" cy="9" r="5.6" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.55"/><path d="m13.3 13.3 3.6 3.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>',
  close: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><path d="m5.6 5.6 8.8 8.8m0-8.8-8.8 8.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>',
  copy: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><rect x="6.8" y="6.8" width="9.8" height="9.8" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.45"/><path d="M4.4 13.2H4a1.5 1.5 0 0 1-1.5-1.5V4.8A1.5 1.5 0 0 1 4 3.3h6.9a1.5 1.5 0 0 1 1.5 1.5v.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>',
  restore: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M4 10a6 6 0 1 0 1.7-4.2L4 7.5" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4.2v3.3h3.3" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sync: '<svg class="icon-svg" viewBox="0 0 20 20" fill="none"><path d="M3.8 10.2 7.8 14.2 16.2 5.8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trash: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><path d="M3.8 5.6h12.4M7.4 5.6V4a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1v1.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M5.6 5.6 6.4 15.8a1.3 1.3 0 0 0 1.3 1.2h4.6a1.3 1.3 0 0 0 1.3-1.2l.8-10.2H5.6Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>',
  plus: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><path d="M10 4.2v11.6M4.2 10h11.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  spark: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><path d="m10 2.6 1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8 1.8-5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  layers: '<svg class="icon-svg sm" viewBox="0 0 20 20" fill="none"><path d="m10 3.2 6.8 3.6L10 10.4 3.2 6.8 10 3.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="m3.2 10.4 6.8 3.6 6.8-3.6M3.2 13.8 10 17.4l6.8-3.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
}

const state = {
  dashboard: null,
  filter: 'all', // all | starred | pending | archived | today | pinned | active | unpinned | done | system | none
  query: '',
  sort: 'bucket', // bucket | recent
  selectMode: false,
  selectedIds: new Set(),
  lastSelectedId: '',
  focusedId: '',
  inspectedId: '',
  inspectorTab: 'sync', // sync | task
  editingRenameId: '',
  busyIds: new Set(),
  globalBusy: false,
  syncPolling: false,
  drawerOpen: false,
  drawerTab: 'palette', // palette | rules
  draftPalette: {},
  draftLabels: {},
  draftOptions: {},
  draftRules: [],
  popoverMode: '', // '' | 'row' | 'more'
  popoverRowId: '',
  confirmRestore: false,
  canMessage: false,
  noticeOpen: false,
  autoNoticeChecked: false,
  toastTimer: null,
}

const $ = (id) => document.getElementById(id)

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function showToast(msg, isError = false) {
  const el = $('toast')
  if (!el) return
  el.textContent = msg
  el.className = `toast show${isError ? ' err' : ''}`
  if (state.toastTimer) clearTimeout(state.toastTimer)
  state.toastTimer = setTimeout(() => el.classList.remove('show'), 2800)
}

function formatRelTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${mm}-${dd} ${hh}:${mi}`
}

function getBucketLabel(key) {
  const lbl = state.dashboard?.labels?.[key]
  if (lbl) return lbl
  return BUCKET_META.find((b) => b.key === key)?.fallbackLabel || key
}

function getBucketGlyph(key) {
  // Honest truth: never fall back to blue when configured to empty ("")!
  const pal = state.dashboard?.palette
  if (pal && key in pal) return pal[key]
  return ''
}

let _gemSeq = 0
function renderSwatchDot(glyph, size = 11, isClearAction = false, bucketKey = '') {
  const wellCls = size >= 12 ? 'md' : 'sm'
  const bMeta = BUCKET_META.find((b) => b.key === bucketKey)
  if (isClearAction) {
    return `<span class="gem-well ${wellCls}" style="--gem-bg:transparent;--gem-bd:var(--line)"><svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="var(--fg-muted)" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l6 6m0-6-6 6"/></svg></span>`
  }
  if (!glyph) {
    return `<span class="gem-well ${wellCls} plain-clean"></span>`
  }
  // For classic circle/square glyphs, render optical glass multi-layered SVG jewel!
  const gem = GEM_COLORS[glyph]
  if (gem) {
    const gid = `g${(++_gemSeq).toString(36)}`
    if (gem.shape === 'square') {
      return `<span class="gem-well ${wellCls}" style="--gem-bg:${bMeta?.tintBg || 'transparent'};--gem-bd:${bMeta?.tintBd || 'var(--line)'}">
        <svg class="gem-svg" viewBox="0 0 18 18"><defs><linearGradient id="${gid}" x1="3" y1="3" x2="15" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${gem.hi}"/><stop offset="52%" stop-color="${gem.mid}"/><stop offset="100%" stop-color="${gem.lo}"/></linearGradient></defs>
        <rect x="3.5" y="3.5" width="11" height="11" rx="3" fill="url(#${gid})"/>
        <path d="M5.5 5h7" stroke="#fff" stroke-opacity="0.48" stroke-width="1.2" stroke-linecap="round"/></svg>
      </span>`
    }
    return `<span class="gem-well ${wellCls}" style="--gem-bg:${bMeta?.tintBg || 'transparent'};--gem-bd:${bMeta?.tintBd || 'var(--line)'}">
      <svg class="gem-svg" viewBox="0 0 18 18"><defs><radialGradient id="${gid}" cx="6.5" cy="6" r="7.5" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${gem.hi}"/><stop offset="55%" stop-color="${gem.mid}"/><stop offset="100%" stop-color="${gem.lo}"/></radialGradient></defs>
      <circle cx="9" cy="9" r="5.5" fill="url(#${gid})"/>
      <path d="M6.4 7.2a3.8 3.8 0 0 1 4.2-1.4" fill="none" stroke="#fff" stroke-opacity="0.58" stroke-width="1.2" stroke-linecap="round"/></svg>
    </span>`
  }
  // For bespoke faceted jewels / stars / modern badges / custom symbols: show crisp real symbol inside optical glass well!
  const tintStyle = bMeta
    ? `--gem-bg:${bMeta.tintBg};--gem-bd:${bMeta.tintBd};color:${bMeta.hex || 'var(--fg)'}`
    : '--gem-bg:var(--bg-hover);--gem-bd:var(--line-strong)'
  return `<span class="gem-well ${wellCls}" style="${tintStyle}"><span class="gem-glyph">${esc(glyph)}</span></span>`
}

function getVisibleItems() {
  const d = state.dashboard
  if (!d) return []
  const sourceList = state.filter === 'archived' ? (d.archivedItems || []) : (d.items || [])
  const q = state.query.trim().toLowerCase()
  let rows = sourceList.filter((it) => {
    if (state.filter === 'starred' && !it.starred) return false
    if (state.filter === 'pending' && !it.needsSync) return false
    if (!['all', 'starred', 'pending', 'archived'].includes(state.filter) && it.bucket !== state.filter) return false
    if (q) {
      const hay = `${it.cleanTitle} ${it.shortId} ${(it.tags || []).join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  if (state.sort === 'recent') {
    rows = [...rows].sort((a, b) => (b.updateTime || '').localeCompare(a.updateTime || ''))
  }
  return rows
}

function findAnyItem(id) {
  const d = state.dashboard
  if (!d || !id) return null
  return (d.items || []).find((x) => x.id === id) || (d.archivedItems || []).find((x) => x.id === id) || null
}

function renderTopbar() {
  const d = state.dashboard
  const pill = $('statusPill')
  const countEl = $('totalCount')
  const primaryBtn = $('btnPrimarySync')
  const undoBtn = $('btnUndo')

  if (!d) {
    pill.className = 'status-pill'
    pill.innerHTML = '<span class="sdot"></span><span class="status-text">加载中…</span>'
    return
  }

  const direct = d.mode === 'direct_rpc'
  const pending = d.pendingTotal || 0

  countEl.textContent = `${d.counts?.all ?? 0}`
  pill.className = `status-pill ${direct ? 'live' : 'queue'}`
  pill.innerHTML = direct
    ? '<span class="sdot"></span><span class="status-text">直连侧边栏</span>'
    : (state.canMessage
        ? '<span class="sdot"></span><span class="status-text">队列核验模式</span>'
        : '<span class="sdot"></span><span class="status-text">全屏工作台</span>')

  if (state.syncPolling) {
    primaryBtn.disabled = true
    primaryBtn.className = 'btn primary'
    primaryBtn.innerHTML = `${ICONS.refresh}<span>核验写入中…</span>`
  } else if (direct) {
    primaryBtn.disabled = state.globalBusy
    primaryBtn.className = 'btn primary'
    primaryBtn.innerHTML = `${ICONS.sync}<span>${pending > 0 ? `同步 (${pending})` : '同步侧边栏'}</span>`
  } else if (state.canMessage) {
    primaryBtn.disabled = state.globalBusy
    primaryBtn.className = 'btn primary'
    primaryBtn.innerHTML = `${ICONS.sync}<span>${pending > 0 ? `写入侧边栏 (${pending})` : '写入侧边栏'}</span>`
  } else {
    primaryBtn.disabled = state.globalBusy
    primaryBtn.className = pending > 0 ? 'btn primary' : 'btn'
    primaryBtn.innerHTML = `${ICONS.copy}<span>${pending > 0 ? `复制同步指令 (${pending})` : '复制同步指令'}</span>`
  }

  undoBtn.disabled = state.globalBusy || !(d.undoCount > 0)
  undoBtn.title = d.undoLabel ? `撤销：${d.undoLabel} (Ctrl+Z)` : '暂无可撤销操作 (Ctrl+Z)'
}

function renderSyncStrip() {
  const strip = $('syncStrip')
  const d = state.dashboard
  if (!d) {
    strip.className = 'sync-strip'
    return
  }
  const direct = d.mode === 'direct_rpc'
  const pending = d.pendingTotal || 0
  // Avoid duplicating the primary CTA in narrow aux_pane (topbar already shows `写入侧边栏 (N)`);
  // show the helper strip ONLY when in global fallback (!canMessage) with staged changes.
  if (!direct && pending > 0 && !state.canMessage) {
    strip.className = 'sync-strip show'
    $('syncStripText').textContent = `已暂存 ${pending} 项变更；点击右侧复制同步指令，或在右侧「+ → 任务色标」一键写入`
    $('btnStripAction').textContent = '复制指令'
    $('btnStripDiscard').style.display = (d.pendingActionsCount || 0) > 0 ? 'inline-flex' : 'none'
  } else {
    strip.className = 'sync-strip'
  }
}

function renderLeftRailAndChips() {
  const d = state.dashboard
  if (!d) return
  const counts = d.counts || {}

  // Compact horizontal chips (narrow aux_pane)
  const chipSpecs = [
    { key: 'all', label: '全部', glyph: null, count: counts.all || 0 },
    ...BUCKET_META.map((b) => ({
      key: b.key,
      label: getBucketLabel(b.key).slice(0, 4),
      glyph: getBucketGlyph(b.key),
      showDot: true,
      count: counts[b.key] || 0,
    })),
    { key: 'starred', label: '星标', icon: ICONS.starFill, count: counts.starred || 0 },
    { key: 'archived', label: '已归档', icon: ICONS.archive, count: counts.archived || 0 },
  ]

  $('compactFilters').innerHTML = chipSpecs
    .filter((c) => c.key === 'all' || c.key === 'today' || c.key === 'pinned' || c.key === 'active' || c.key === 'done' || c.count > 0 || state.filter === c.key)
    .map((c) => {
      const active = state.filter === c.key ? ' active' : ''
      const lead = c.icon
        ? `<span style="display:inline-flex;color:${c.key === 'starred' ? 'var(--star)' : 'var(--fg-sub)'}">${c.icon}</span>`
        : (c.showDot ? renderSwatchDot(c.glyph, 10, c.key === 'none', c.key) : '')
      return `<button class="chip${active}" data-filter="${c.key}">${lead}<span>${esc(c.label)}</span><span class="num">${c.count}</span></button>`
    })
    .join('')

  // Wide left rail
  const smartViews = [
    { key: 'all', label: '全部活跃', icon: ICONS.layers, count: counts.all || 0 },
    { key: 'starred', label: '星标任务', icon: ICONS.starFill, count: counts.starred || 0, tint: 'var(--star)' },
    { key: 'pending', label: '待写入变更', icon: ICONS.sync, count: d.driftedCount || 0 },
    { key: 'archived', label: '已归档抽屉', icon: ICONS.archive, count: counts.archived || 0 },
  ]

  const smartHtml = smartViews.map((v) => `
    <button class="rail-item${state.filter === v.key ? ' active' : ''}" data-filter="${v.key}">
      <span class="rail-item-l"><span style="display:inline-flex;${v.tint ? `color:${v.tint}` : ''}">${v.icon}</span><span>${v.label}</span></span>
      <span class="rail-cnt">${v.count}</span>
    </button>
  `).join('')

  const bucketHtml = BUCKET_META.map((b) => {
    const g = getBucketGlyph(b.key)
    const lbl = getBucketLabel(b.key)
    return `
      <button class="rail-item${state.filter === b.key ? ' active' : ''}" data-filter="${b.key}">
        <span class="rail-item-l">${renderSwatchDot(g, 10, b.key === 'none', b.key)}<span>${esc(lbl)}</span></span>
        <span class="rail-cnt">${counts[b.key] || 0}</span>
      </button>
    `
  }).join('')

  const presetHtml = (d.presets || []).map((p) => {
    const isAct = d.preset === p.id
    const syms = ['today', 'pinned', 'active', 'done', 'system']
      .map((k) => esc(p.palette[k] || ''))
      .filter(Boolean)
      .join(' ')
    return `
      <button class="preset-btn${isAct ? ' active' : ''}" data-preset="${p.id}">
        <div class="preset-top"><span>${esc(p.name)}</span><span class="preset-dots" style="font-size:11.5px;letter-spacing:1px;">${syms}</span></div>
        <div class="preset-desc">${esc(p.desc)}</div>
      </button>
    `
  }).join('')

  $('leftRail').innerHTML = `
    <div class="rail-group">
      <div class="rail-heading">视图</div>
      ${smartHtml}
    </div>
    <div class="rail-group">
      <div class="rail-heading">色标分类</div>
      ${bucketHtml}
    </div>
    <div class="rail-group">
      <div class="rail-heading">一键配色预设</div>
      ${presetHtml}
    </div>
    <div class="rail-group">
      <div class="rail-heading">快捷治理</div>
      <button class="rail-item" data-rail-act="open_settings"><span class="rail-item-l">${ICONS.sliders}<span>配色与自动规则</span></span></button>
      <button class="rail-item" data-rail-act="clear_today"><span class="rail-item-l">${ICONS.spark}<span>清空今日红标</span></span></button>
      <button class="rail-item" data-rail-act="archive_done"><span class="rail-item-l">${ICONS.archive}<span>归档全部已完成</span></span></button>
      <button class="rail-item" data-rail-act="safe_restore" style="color:${state.confirmRestore ? 'var(--danger)' : ''}"><span class="rail-item-l">${ICONS.restore}<span>${state.confirmRestore ? '再次点击确认安全还原' : '安全还原原标题'}</span></span></button>
    </div>
  `
}

function renderTaskList() {
  const container = $('taskList')
  const d = state.dashboard
  if (!d) {
    container.innerHTML = '<div class="empty-state"><strong>正在加载侧边栏任务…</strong></div>'
    return
  }

  container.classList.toggle('select-mode', state.selectMode || state.selectedIds.size > 0)
  $('btnSelectToggle').classList.toggle('active-toggle', state.selectMode || state.selectedIds.size > 0)

  const rows = getVisibleItems()
  if (rows.length === 0) {
    const emptyMsg = state.filter === 'archived'
      ? '暂无已归档任务。当你把已完成任务归档后，可随时在此恢复。'
      : (state.query ? '当前搜索词下没有匹配的任务，按 Esc 清空搜索。' : '当前分类下暂无任务。')
    container.innerHTML = `<div class="empty-state"><strong>没有匹配的任务</strong><p>${emptyMsg}</p></div>`
    return
  }

  const showSections = state.filter === 'all' && !state.query && state.sort === 'bucket'
  const groups = new Map()
  if (showSections) {
    for (const it of rows) {
      const k = it.bucket || 'unpinned'
      if (!groups.has(k)) groups.set(k, [])
      groups.get(k).push(it)
    }
  } else {
    groups.set('_flat', rows)
  }

  const chunks = []
  const order = showSections ? ['today', 'pinned', 'active', 'unpinned', 'none', 'done', 'system'] : ['_flat']

  for (const gkey of order) {
    const list = groups.get(gkey)
    if (!list || list.length === 0) continue
    if (showSections) {
      chunks.push(`
        <div class="sec-head">
          <span class="sec-head-l">${renderSwatchDot(getBucketGlyph(gkey), 10, gkey === 'none', gkey)}<span>${esc(getBucketLabel(gkey))}</span></span>
          <span class="sec-cnt">${list.length}</span>
        </div>
      `)
    }

    for (const it of list) {
      const isSelected = state.selectedIds.has(it.id)
      const isFocused = state.focusedId === it.id
      const isBusy = state.busyIds.has(it.id) || state.globalBusy
      const isEditing = state.editingRenameId === it.id
      const curGlyph = getBucketGlyph(it.bucket)

      const inlineSwatches = !it.archived
        ? BUCKET_META.map((b) => {
            const g = getBucketGlyph(b.key)
            const act = it.bucket === b.key ? ' active' : ''
            const lbl = getBucketLabel(b.key)
            return `<button class="sw-btn${act}" data-act="color" data-id="${esc(it.id)}" data-color="${b.key}" title="设为${esc(lbl)}${g ? ` (${g})` : '（无图标留白）'}">${renderSwatchDot(g, 10, b.key === 'none', b.key)}</button>`
          }).join('')
        : ''

      const badges = []
      if (it.pinned && !it.archived) badges.push('<span class="badge pin">置顶</span>')
      if (it.source === 'rule') badges.push('<span class="badge rule">规则</span>')
      if (it.needsSync) badges.push('<span class="badge dirty">待写入</span>')
      if (it.manualRenamed) badges.push('<span class="badge warn" title="原生侧边栏已被手工改名，还原时会自动保护">原生已改名</span>')
      if (it.parseWarning) badges.push('<span class="badge warn" title="本地注解文件解析异常，已跳过自动改写">解析保护</span>')
      ;(it.tags || []).slice(0, 2).forEach((t, ti) => {
        badges.push(`<span class="badge tag${ti > 0 ? ' tag-extra' : ''}">#${esc(t)}</span>`)
      })

      const titleArea = isEditing
        ? `<input class="inline-rename-input" id="renameInput" data-rename-id="${esc(it.id)}" value="${esc(it.cleanTitle)}" />`
        : `<div class="row-title" title="${esc(it.cleanTitle)}">${esc(it.cleanTitle)}</div>`

      const rightControls = it.archived
        ? `<button class="btn sm" data-act="unarchive" data-id="${esc(it.id)}">${ICONS.unarchive}<span>恢复</span></button>`
        : `
          <div class="inline-swatches">${inlineSwatches}</div>
          <div class="row-actions">
            <button class="act-btn${it.pinned ? ' on-pin' : ' hide-idle'}" data-act="pin" data-id="${esc(it.id)}" title="${it.pinned ? '取消置顶 (p)' : '置顶 (p)'}">${ICONS.pin}</button>
            <button class="act-btn${it.starred ? ' on-star' : ' hide-idle'}" data-act="star" data-id="${esc(it.id)}" title="${it.starred ? '取消星标 (s)' : '星标 (s)'}">${it.starred ? ICONS.starFill : ICONS.star}</button>
            <button class="act-btn hide-idle" data-act="row_menu" data-id="${esc(it.id)}" title="更多操作（改名 / 标签 / 归档）">${ICONS.more}</button>
          </div>
        `

      chunks.push(`
        <div class="task-row${isSelected ? ' selected' : ''}${isFocused ? ' focused' : ''}${isBusy ? ' busy' : ''}" data-row-id="${esc(it.id)}">
          <input class="row-check" type="checkbox" data-act="check" data-id="${esc(it.id)}" ${isSelected ? 'checked' : ''} aria-label="选择任务" />
          <button class="dot-trigger" data-act="dot_pop" data-id="${esc(it.id)}" title="${it.archived ? '已归档' : `当前：${esc(getBucketLabel(it.bucket))}（点击选色）`}" ${it.archived ? 'disabled' : ''}>
            ${renderSwatchDot(curGlyph, 12, it.bucket === 'none', it.bucket)}
          </button>
          <div class="row-body" data-act="inspect" data-id="${esc(it.id)}">
            <div class="row-title-line">${titleArea}</div>
            <div class="row-meta"><span class="meta-badges">${badges.join('')}</span><span class="meta-time">${formatRelTime(it.updateTime)}</span></div>
          </div>
          ${rightControls}
        </div>
      `)
    }
  }

  container.innerHTML = chunks.join('')
  if (state.editingRenameId) {
    const inp = $('renameInput')
    if (inp) {
      inp.focus()
      inp.select()
    }
  }
}

function renderBatchBar() {
  const bar = $('batchBar')
  const n = state.selectedIds.size
  if (n === 0) {
    bar.className = 'batch-bar'
    return
  }
  bar.className = 'batch-bar show'
  const isArchivedView = state.filter === 'archived'
  const quickSwatches = !isArchivedView
    ? BUCKET_META.map((b) => {
        const g = getBucketGlyph(b.key)
        return `<button class="sw-btn" data-batch-color="${b.key}" title="批量设为${esc(getBucketLabel(b.key))}">${renderSwatchDot(g, 11, b.key === 'none', b.key)}</button>`
      }).join('')
    : ''

  bar.innerHTML = `
    <div class="batch-left">
      <span>已选 ${n} 项</span>
      <button class="btn sm ghost" id="btnBatchClearSel">取消</button>
    </div>
    <div class="batch-actions">
      ${quickSwatches}
      ${isArchivedView
        ? `<button class="btn sm primary" data-batch-op="unarchive">${ICONS.unarchive}<span>批量恢复</span></button>`
        : `
          <button class="btn sm" data-batch-op="pin">${ICONS.pin}<span>置顶</span></button>
          <button class="btn sm" data-batch-op="star">${ICONS.star}<span>星标</span></button>
          <button class="btn sm danger" data-batch-op="archive">${ICONS.archive}<span>归档</span></button>
        `}
    </div>
  `
}

function renderInspector() {
  const body = $('inspBody')
  const d = state.dashboard
  if (!d || !body) return

  $('tabInspSync').classList.toggle('active', state.inspectorTab === 'sync')
  $('tabInspTask').classList.toggle('active', state.inspectorTab === 'task')

  if (state.inspectorTab === 'task') {
    const it = findAnyItem(state.inspectedId) || (d.items || [])[0]
    if (!it) {
      body.innerHTML = '<div class="empty-state"><p>点击任意任务行即可检视与编辑详情。</p></div>'
      return
    }
    const swatches = BUCKET_META.map((b) => {
      const g = getBucketGlyph(b.key)
      const act = it.bucket === b.key ? ' active' : ''
      return `<button class="btn sm${act ? ' active-toggle' : ''}" data-insp-color="${b.key}" data-id="${esc(it.id)}">${renderSwatchDot(g, 10, b.key === 'none', b.key)}<span>${esc(getBucketLabel(b.key))}</span></button>`
    }).join('')

    const tagPills = (it.tags || []).map((t) => `
      <span class="tag-pill">#${esc(t)}<button data-insp-del-tag="${esc(t)}" data-id="${esc(it.id)}" title="移除标签">×</button></span>
    `).join('')

    body.innerHTML = `
      <div class="insp-section">
        <div class="insp-label">干净标题（保留色标前缀）</div>
        <div style="display:flex;gap:6px;">
          <input class="field-input" id="inspTitleInput" style="flex:1" value="${esc(it.cleanTitle)}" />
          <button class="btn sm primary" id="btnInspRename" data-id="${esc(it.id)}">保存</button>
        </div>
        <div style="font-size:11px;color:var(--fg-muted)">原始备份：${esc(it.originalTitle || '(原生自动摘要)')}</div>
      </div>

      ${!it.archived ? `
      <div class="insp-section">
        <div class="insp-label">色标归类</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">${swatches}</div>
      </div>` : ''}

      <div class="insp-section">
        <div class="insp-label">状态操作</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${!it.archived ? `
            <button class="btn sm${it.pinned ? ' active-toggle' : ''}" data-act="pin" data-id="${esc(it.id)}">${ICONS.pin}<span>${it.pinned ? '已置顶' : '置顶'}</span></button>
            <button class="btn sm${it.starred ? ' active-toggle' : ''}" data-act="star" data-id="${esc(it.id)}">${it.starred ? ICONS.starFill : ICONS.star}<span>${it.starred ? '已星标' : '星标'}</span></button>
            <button class="btn sm danger" data-act="archive" data-id="${esc(it.id)}">${ICONS.archive}<span>归档</span></button>
          ` : `
            <button class="btn sm primary" data-act="unarchive" data-id="${esc(it.id)}">${ICONS.unarchive}<span>取消归档</span></button>
          `}
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-label">原生标签 (Tags)</div>
        <div class="tag-pill-list">${tagPills || '<span style="font-size:11px;color:var(--fg-muted)">暂无标签</span>'}</div>
        <div style="display:flex;gap:6px;margin-top:4px;">
          <input class="field-input" id="inspTagInput" style="flex:1" placeholder="输入标签名回车…" />
          <button class="btn sm" id="btnInspAddTag" data-id="${esc(it.id)}">${ICONS.plus}<span>添加</span></button>
        </div>
      </div>
    `
    return
  }

  // Sync & Diff tab
  const diffs = d.stagedDiffs || []
  const rcpt = d.lastSyncReceipt
  const rcptHtml = rcpt
    ? `
      <div class="receipt-box">
        <div class="receipt-row"><span>最近核验时间</span><strong>${formatRelTime(rcpt.completedAt)}</strong></div>
        <div class="receipt-row"><span>实际写入 / 未变更</span><strong>${rcpt.applied ?? 0} / ${rcpt.unchanged ?? 0}</strong></div>
        <div class="receipt-row"><span>保护手工改名 / 失败</span><strong>${(rcpt.conflicts || []).length} / ${(rcpt.failed || []).length}</strong></div>
      </div>
    `
    : '<div style="font-size:11.5px;color:var(--fg-muted)">尚无核验回执记录。每次写入完成后会在此展示原生回读结果。</div>'

  const diffHtml = diffs.length > 0
    ? diffs.slice(0, 18).map((df) => `
        <div class="diff-item">
          <div class="diff-title">${esc(df.title)}</div>
          <div class="diff-detail">${esc(df.summary)}</div>
        </div>
      `).join('') + (diffs.length > 18 ? `<div style="font-size:11px;color:var(--fg-muted)">… 还有 ${diffs.length - 18} 项待同步变更</div>` : '')
    : '<div style="font-size:11.5px;color:var(--fg-muted)">当前所有侧边栏标题与色标配置完全一致，无待写入差异。</div>'

  const modeHint = d.mode === 'queue_fallback' && !state.canMessage
    ? `<div class="receipt-box" style="border-color:rgba(110,60,255,0.35);">
        <div style="font-size:11.5px;color:var(--fg);font-weight:600">全屏视图同步提示</div>
        <div style="font-size:11px;color:var(--fg-sub)">全屏模式不支持直发对话消息；你可以点击顶部「复制同步指令」粘贴到任意对话，或在右上角「+ → 任务色标」一键写入。</div>
       </div>`
    : ''

  body.innerHTML = `
    ${modeHint}
    <div class="insp-section">
      <div class="insp-label">待写入变更预览 (${diffs.length})</div>
      ${diffHtml}
    </div>
    <div class="insp-section">
      <div class="insp-label">最近同步回执</div>
      ${rcptHtml}
    </div>
  `
}

function renderDrawer() {
  const backdrop = $('drawerBackdrop')
  backdrop.classList.toggle('show', state.drawerOpen)
  if (!state.drawerOpen || !state.dashboard) return

  $('tabDrawerPalette').classList.toggle('active', state.drawerTab === 'palette')
  $('tabDrawerRules').classList.toggle('active', state.drawerTab === 'rules')

  const body = $('drawerBody')
  if (state.drawerTab === 'palette') {
    const keys = ['today', 'pinned', 'active', 'unpinned', 'done', 'system']
    const presetCards = (state.dashboard.presets || []).map((p) => {
      const isAct = ['today', 'pinned', 'active', 'unpinned', 'done', 'system'].every(
        (k) => (state.draftPalette[k] || '') === (p.palette[k] || ''),
      )
      const syms = ['today', 'pinned', 'active', 'done', 'system'].map((k) => esc(p.palette[k] || '')).join(' ')
      return `
        <button class="preset-card${isAct ? ' active' : ''}" data-draft-preset="${p.id}">
          <div class="preset-card-head"><span>${esc(p.name)}</span></div>
          <div class="preset-card-syms">${syms}</div>
          <div class="preset-card-desc">${esc(p.desc)}</div>
        </button>
      `
    }).join('')

    const previewRows = [
      { k: 'today', sample: '今日核心推进方案' },
      { k: 'pinned', sample: '长期常驻核心工作台' },
      { k: 'active', sample: '周度复盘与跟进清单' },
      { k: 'unpinned', sample: '常规日常对话（默认留白）' },
      { k: 'done', sample: '已定稿可归档项目' },
      { k: 'system', sample: '[AUTO] 系统自动巡检' },
    ].map(({ k, sample }) => {
      const g = state.draftPalette[k] || ''
      return `<div class="sp-row"><span class="sp-row-txt">${g ? `${esc(g)} ` : ''}${sample}</span><span class="sp-row-tag">${esc(state.draftLabels[k] || getBucketLabel(k))}</span></div>`
    }).join('')

    const rowsHtml = keys.map((k) => {
      const curGlyph = state.draftPalette[k] || ''
      const inList = PALETTE_CHOICES.some((c) => (c.glyph === 'none' ? '' : c.glyph) === curGlyph)
      const opts = [
        ...(!inList && curGlyph ? [`<option value="${esc(curGlyph)}" selected>自定义：${esc(curGlyph)}</option>`] : []),
        ...PALETTE_CHOICES.map(
          (c) => `<option value="${esc(c.glyph)}"${(curGlyph === '' ? 'none' : curGlyph) === c.glyph ? ' selected' : ''}>${esc(c.label)}</option>`,
        ),
      ].join('')
      return `
        <div class="field-row-v2">
          ${renderSwatchDot(curGlyph, 12, false, k)}
          <input class="field-input" data-draft-label="${k}" value="${esc(state.draftLabels[k] || getBucketLabel(k))}" maxlength="12" title="分类名称" />
          <select class="field-select" data-draft-glyph="${k}">${opts}</select>
          <input class="field-input" data-draft-custom="${k}" value="${esc(curGlyph)}" maxlength="6" placeholder="自填" title="也可直接粘贴任意符号或 Emoji" style="text-align:center" />
        </div>
      `
    }).join('')

    body.innerHTML = `
      <div class="insp-label">6 套精选图标风格（点击即时预览）</div>
      <div class="preset-grid">${presetCards}</div>
      <div class="sidebar-preview">
        <div class="sp-title"><span>原生侧边栏实景效果预览</span><span>实时生效</span></div>
        ${previewRows}
      </div>
      <div class="insp-label">逐项微调（支持下拉选标或右侧直接粘贴任意符号）</div>
      <div style="display:flex;flex-direction:column;gap:7px;">${rowsHtml}</div>
      <div style="height:1px;background:var(--line)"></div>
      <label class="check-row">
        <input type="checkbox" id="draftPinToday" ${state.draftOptions.pin_on_today !== false ? 'checked' : ''} />
        <span>设为「${esc(state.draftLabels.today || '今日重点')}」时自动置顶</span>
      </label>
      <label class="check-row">
        <input type="checkbox" id="draftAutoSystem" ${state.draftOptions.auto_tag_system !== false ? 'checked' : ''} />
        <span>自动识别系统定时/沉淀会话归入系统色标</span>
      </label>
    `
  } else {
    const rules = state.draftRules || []
    const items = state.dashboard.items || []
    const ruleRows = rules.map((r, idx) => {
      const hitCnt = r.match
        ? items.filter((it) => it.cleanTitle.toLowerCase().includes(r.match.toLowerCase())).length
        : 0
      const bucketOpts = BUCKET_META.map(
        (b) => `<option value="${b.key}"${r.bucket === b.key ? ' selected' : ''}>${esc(getBucketLabel(b.key))}</option>`,
      ).join('')
      return `
        <div class="rule-row" data-rule-idx="${idx}">
          <input type="checkbox" data-rule-field="enabled" ${r.enabled !== false ? 'checked' : ''} title="启用规则" />
          <div>
            <input class="field-input" style="width:100%" data-rule-field="match" value="${esc(r.match)}" placeholder="标题包含关键词…" />
            <div style="font-size:10.5px;color:var(--fg-muted);margin-top:2px;">当前命中 ${hitCnt} 条活跃任务</div>
          </div>
          <select class="field-select" data-rule-field="bucket">${bucketOpts}</select>
          <button class="act-btn" data-rule-del="${idx}" title="删除规则">${ICONS.trash}</button>
        </div>
      `
    }).join('')

    body.innerHTML = `
      <div style="font-size:12px;color:var(--fg-sub)">确定性子串匹配（不区分大小写）。优先级：<strong>手选覆写 ＞ 启用规则 ＞ 置顶/系统默认</strong>。</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${ruleRows || '<div class="empty-state" style="padding:20px 10px"><p>暂无自定义关键词规则，点击下方按钮添加。</p></div>'}
      </div>
      <button class="btn" id="btnAddRule" style="align-self:flex-start">${ICONS.plus}<span>新增关键词规则</span></button>
    `
  }
}

function renderBrandAndNotice() {
  const d = state.dashboard
  const assets = (typeof window !== 'undefined' && window.__XUANBAI_ASSETS__) || {}
  const bfLogo = $('bfLogo')
  const nmLogo = $('nmLogo')
  if (bfLogo && assets.mark && !bfLogo.src) bfLogo.src = assets.mark
  if (nmLogo && assets.mark && !nmLogo.src) nmLogo.src = assets.mark

  if (!d) return
  const brand = d.brand || {
    name: '玄白工坊',
    homepage: 'https://xuanbaislide.com',
    wechatId: 'xuanbai_slide',
    groupName: '玄白创作者交流群',
    inviteNote: '微信扫码或搜索微信号 xuanbai_slide，备注【任务色标】加入交流群，第一时间获取新图标包与功能更新。',
    releasesUrl: 'https://github.com/liyong1994221-collab/antigravity-sidebar-colors/releases',
  }
  const upd = d.updateInfo || { currentVersion: d.version || '2.1.0', hasUpdate: false }
  const ns = d.noticeState || {}

  if ($('bfVer')) $('bfVer').textContent = `v${upd.currentVersion || d.version || '2.1.0'}`
  const pill = $('bfUpdatePill')
  if (pill) {
    if (upd.hasUpdate) {
      pill.style.display = 'inline-flex'
      pill.textContent = `新版 v${upd.latestVersion}`
    } else {
      pill.style.display = 'none'
    }
  }

  // Trigger auto-popup once on initial open if update available OR daily community reminder active
  if (!state.autoNoticeChecked) {
    state.autoNoticeChecked = true
    if (ns.shouldShowUpdatePopup || ns.shouldShowCommunityPopup) {
      state.noticeOpen = true
    }
  }

  const backdrop = $('noticeBackdrop')
  if (!backdrop) return
  backdrop.classList.toggle('show', state.noticeOpen)
  if (!state.noticeOpen) return

  const updateBlock = upd.hasUpdate
    ? `
      <div class="nm-update-card">
        <div class="nm-update-top">
          <span>发现新版本 v${esc(upd.latestVersion)}</span>
          <span style="font-size:11px;color:var(--fg-muted)">当前 v${esc(upd.currentVersion)}</span>
        </div>
        ${upd.releaseNotes ? `<div class="nm-update-notes">${esc(upd.releaseNotes)}</div>` : '<div class="nm-update-notes">包含全新精雕图标包、性能与稳定性升级，建议及时更新。</div>'}
        <div style="display:flex;gap:6px;margin-top:2px;">
          <button class="btn sm primary" id="btnOpenRelease">前往获取新版</button>
          <button class="btn sm ghost" id="btnSkipVersion" data-ver="${esc(upd.latestVersion)}">跳过此版本</button>
        </div>
      </div>
    `
    : ''

  const qrImg = assets.qr
    ? `<div class="nm-qr-frame"><img src="${assets.qr}" alt="玄白工坊官方联系微信二维码" /></div>`
    : ''

  $('nmBody').innerHTML = `
    ${updateBlock}
    <div class="nm-qr-card">
      <div class="nm-qr-title">${esc(brand.groupName)}</div>
      ${qrImg}
      <div class="nm-qr-desc">${esc(brand.inviteNote)}</div>
      <div class="nm-wx-pill">
        <span>微信号：<code>${esc(brand.wechatId)}</code></span>
        <button class="btn sm ghost" id="btnCopyWechat" style="height:22px;padding:0 6px;">复制</button>
      </div>
      <div style="font-size:11px;color:var(--fg-muted)">
        官方主页：<a href="#" id="linkXuanbaiHome" style="color:#a78bfa;text-decoration:none;">${esc(brand.homepage)}</a>
        ${ns.communityDismissedToday ? ' · 今日已设免提醒' : ''}
      </div>
    </div>
  `
}

function renderAll() {
  renderTopbar()
  renderSyncStrip()
  renderLeftRailAndChips()
  renderTaskList()
  renderBatchBar()
  renderInspector()
  renderDrawer()
  renderBrandAndNotice()
}

function closePopover() {
  state.popoverMode = ''
  state.popoverRowId = ''
  const pop = $('popover')
  pop.className = 'popover'
  pop.innerHTML = ''
}

function openPopoverAt(anchorEl, html) {
  const pop = $('popover')
  pop.innerHTML = html
  pop.className = 'popover show'
  const rect = anchorEl.getBoundingClientRect()
  const pw = pop.offsetWidth || 224
  const ph = pop.offsetHeight || 220
  let left = Math.min(window.innerWidth - pw - 10, Math.max(10, rect.left))
  if (rect.right - pw > 10 && rect.left + pw > window.innerWidth - 10) {
    left = rect.right - pw
  }
  let top = rect.bottom + 6
  if (top + ph > window.innerHeight - 10) {
    top = Math.max(10, rect.top - ph - 6)
  }
  pop.style.left = `${Math.round(left)}px`
  pop.style.top = `${Math.round(top)}px`
}

function openRowPopover(anchorEl, id) {
  const it = findAnyItem(id)
  if (!it) return
  state.popoverMode = 'row'
  state.popoverRowId = id
  const swatches = BUCKET_META.map((b) => {
    const g = getBucketGlyph(b.key)
    const act = it.bucket === b.key ? ' active' : ''
    return `<button class="sw-btn${act}" data-pop-act="color" data-id="${esc(id)}" data-color="${b.key}" title="${esc(getBucketLabel(b.key))}">${renderSwatchDot(g, 12, b.key === 'none', b.key)}</button>`
  }).join('')

  openPopoverAt(anchorEl, `
    <div class="pop-swatches">${swatches}</div>
    <button class="pop-item" data-pop-act="rename" data-id="${esc(id)}">${ICONS.edit}<span>重命名标题</span></button>
    <button class="pop-item" data-pop-act="pin" data-id="${esc(id)}">${ICONS.pin}<span>${it.pinned ? '取消置顶' : '置顶任务'}</span></button>
    <button class="pop-item" data-pop-act="star" data-id="${esc(id)}">${it.starred ? ICONS.starFill : ICONS.star}<span>${it.starred ? '取消星标' : '标为星标'}</span></button>
    <button class="pop-item" data-pop-act="inspect_task" data-id="${esc(id)}">${ICONS.sliders}<span>详情与标签</span></button>
    <div class="pop-sep"></div>
    <button class="pop-item danger" data-pop-act="archive" data-id="${esc(id)}">${ICONS.archive}<span>归档任务（可恢复）</span></button>
  `)
}

function openMorePopover(anchorEl) {
  state.popoverMode = 'more'
  const presets = (state.dashboard?.presets || []).map((p) => `
    <button class="pop-item" data-pop-act="preset" data-preset="${p.id}">
      <span style="font-size:12px;width:20px;text-align:center;">${esc(p.palette.today || '✦')}</span>
      <span>${esc(p.name)}${state.dashboard?.preset === p.id ? ' ✓' : ''}</span>
    </button>
  `).join('')

  openPopoverAt(anchorEl, `
    ${presets}
    <div class="pop-sep"></div>
    <button class="pop-item" data-pop-act="open_settings">${ICONS.sliders}<span>配色与自动规则</span></button>
    <button class="pop-item" data-pop-act="clear_today">${ICONS.spark}<span>清空今日红标</span></button>
    <button class="pop-item" data-pop-act="archive_done">${ICONS.archive}<span>批量归档已完成</span></button>
    ${(state.dashboard?.pendingActionsCount || 0) > 0 ? `<button class="pop-item" data-pop-act="discard_pending">${ICONS.trash}<span>清空待写入队列</span></button>` : ''}
    <button class="pop-item" data-pop-act="refresh">${ICONS.refresh}<span>刷新侧边栏</span></button>
    <button class="pop-item" data-pop-act="open_notice">${ICONS.spark}<span>玄白工坊 · 交流群与更新</span></button>
    <div class="pop-sep"></div>
    <button class="pop-item danger" data-pop-act="safe_restore">${ICONS.restore}<span>${state.confirmRestore ? '再次点击确认安全还原' : '安全还原原标题'}</span></button>
  `)
}

function openSettingsDrawer(tab = 'palette') {
  const d = state.dashboard
  if (!d) return
  state.drawerOpen = true
  state.drawerTab = tab
  state.draftPalette = { ...d.palette }
  state.draftLabels = { ...d.labels }
  state.draftOptions = { ...d.options }
  state.draftRules = JSON.parse(JSON.stringify(d.rules || []))
  closePopover()
  renderDrawer()
}

async function refreshState(silent = false) {
  state.globalBusy = true
  renderTopbar()
  try {
    const res = await app.callServerTool({ name: 'sidebar_colors_get_state', arguments: {} })
    if (res?.structuredContent?.ok) {
      state.dashboard = res.structuredContent
      if (!silent) showToast('已刷新侧边栏最新状态')
    }
  } catch (err) {
    showToast(`刷新失败：${err?.message || err}`, true)
  } finally {
    state.globalBusy = false
    renderAll()
  }
}

async function mutate(payload, { busyIds = [] } = {}) {
  for (const id of busyIds) state.busyIds.add(id)
  if (busyIds.length === 0) state.globalBusy = true
  renderAll()
  try {
    const res = await app.callServerTool({ name: 'sidebar_colors_mutate', arguments: payload })
    const sc = res?.structuredContent
    if (sc?.ok) {
      if (sc.dashboard) state.dashboard = sc.dashboard
      if (payload.op === 'archive' || payload.op === 'unarchive') {
        for (const id of (payload.ids || [payload.id])) state.selectedIds.delete(id)
      }
      if (sc.needsRestoreCmd && state.canMessage) {
        await triggerAgentSync('把侧边栏任务标题安全还原（执行 sidebar_color_engine.py restore 并保留原生手工改名）')
        return sc
      }
      showToast(sc.message || '操作已完成')
      return sc
    }
    showToast(sc?.error || '操作失败', true)
    return sc
  } catch (err) {
    showToast(`执行异常：${err?.message || err}`, true)
    return null
  } finally {
    for (const id of busyIds) state.busyIds.delete(id)
    state.globalBusy = false
    renderAll()
  }
}

async function copySyncInstruction() {
  const txt = state.dashboard?.syncPromptText || '同步侧边栏颜色（执行 sidebar_color_engine.py sync）'
  try {
    await navigator.clipboard.writeText(txt)
    showToast('已复制同步指令，在任意对话粘贴即可写入侧边栏')
  } catch {
    showToast(`请发送：${txt}`)
  }
}

async function triggerAgentSync(customText) {
  if (!state.canMessage) {
    await copySyncInstruction()
    return false
  }
  const beforeReceiptId = state.dashboard?.lastSyncReceipt?.receiptId || ''
  state.syncPolling = true
  renderTopbar()
  try {
    await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text: customText || state.dashboard?.syncPromptText || '同步侧边栏颜色' }],
    })
    showToast('已下发同步任务，正在等待引擎回读核验…')

    // Poll for REAL verified receipt (45s window handles large theme switches)
    const deadline = Date.now() + 45000
    let verified = false
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 1300))
      const res = await app.callServerTool({ name: 'sidebar_colors_get_state', arguments: {} })
      if (res?.structuredContent?.ok) {
        state.dashboard = res.structuredContent
        const nextId = state.dashboard.lastSyncReceipt?.receiptId || ''
        if ((nextId && nextId !== beforeReceiptId) || state.dashboard.pendingTotal === 0) {
          verified = true
          const rcpt = state.dashboard.lastSyncReceipt
          const applied = rcpt?.applied ?? 0
          const conf = (rcpt?.conflicts || []).length
          showToast(`已核验写入 ${applied} 项${conf ? `（保护 ${conf} 条手工改名）` : ''}`)
          break
        }
        renderAll()
      }
    }
    if (!verified) {
      showToast('同步指令仍在后台执行，稍后可点刷新查看回执')
    }
    return true
  } catch (err) {
    showToast(`触发写入失败：${err?.message || err}`, true)
    return false
  } finally {
    state.syncPolling = false
    renderAll()
  }
}

function handleSafeRestoreClick() {
  if (!state.confirmRestore) {
    state.confirmRestore = true
    showToast('安全还原将移除插件色标并保护手工改名，再次点击确认')
    renderAll()
    setTimeout(() => {
      if (state.confirmRestore) {
        state.confirmRestore = false
        renderAll()
      }
    }, 5000)
    return
  }
  state.confirmRestore = false
  closePopover()
  mutate({ op: 'safe_restore' })
}

function commitInlineRename(inputEl) {
  const id = inputEl.dataset.renameId
  if (!id || state.editingRenameId !== id) return
  const val = inputEl.value.trim()
  state.editingRenameId = ''
  const it = findAnyItem(id)
  if (!val || !it || val === it.cleanTitle) {
    renderTaskList()
    return
  }
  mutate({ op: 'rename', id, newTitle: val }, { busyIds: [id] })
}

function toggleSelection(id, shiftKey) {
  const visible = getVisibleItems()
  if (shiftKey && state.lastSelectedId) {
    const idxA = visible.findIndex((x) => x.id === state.lastSelectedId)
    const idxB = visible.findIndex((x) => x.id === id)
    if (idxA !== -1 && idxB !== -1) {
      const [lo, hi] = idxA < idxB ? [idxA, idxB] : [idxB, idxA]
      for (let i = lo; i <= hi; i++) state.selectedIds.add(visible[i].id)
      state.lastSelectedId = id
      renderTaskList()
      renderBatchBar()
      return
    }
  }
  if (state.selectedIds.has(id)) state.selectedIds.delete(id)
  else state.selectedIds.add(id)
  state.lastSelectedId = id
  renderTaskList()
  renderBatchBar()
}

function bindEvents() {
  // Topbar controls
  $('btnPrimarySync').addEventListener('click', () => {
    if (state.dashboard?.mode === 'direct_rpc') mutate({ op: 'sync' })
    else if (state.canMessage) triggerAgentSync()
    else copySyncInstruction()
  })
  $('btnUndo').addEventListener('click', () => mutate({ op: 'undo' }))
  $('btnMore').addEventListener('click', (e) => {
    e.stopPropagation()
    if (state.popoverMode === 'more') closePopover()
    else openMorePopover(e.currentTarget)
  })

  // Sync strip
  $('btnStripAction').addEventListener('click', () => {
    if (state.canMessage) triggerAgentSync()
    else copySyncInstruction()
  })
  $('btnStripDiscard').addEventListener('click', () => mutate({ op: 'discard_pending' }))

  // Compact filters + Left Rail
  const handleFilterClick = (e) => {
    const fBtn = e.target.closest('[data-filter]')
    if (fBtn) {
      state.filter = fBtn.dataset.filter
      state.selectedIds.clear()
      renderAll()
      return
    }
    const pBtn = e.target.closest('[data-preset]')
    if (pBtn) {
      mutate({ op: 'apply_preset', presetId: pBtn.dataset.preset, cleanRedundantNoneOverrides: true })
      return
    }
    const rBtn = e.target.closest('[data-rail-act]')
    if (rBtn) {
      const act = rBtn.dataset.railAct
      if (act === 'open_settings') openSettingsDrawer('palette')
      else if (act === 'clear_today') mutate({ op: 'clear_today' })
      else if (act === 'archive_done') mutate({ op: 'archive_done' })
      else if (act === 'safe_restore') handleSafeRestoreClick()
    }
  }
  $('compactFilters').addEventListener('click', handleFilterClick)
  $('leftRail').addEventListener('click', handleFilterClick)

  // Search, Sort, Select Mode
  $('searchInput').addEventListener('input', (e) => {
    state.query = e.target.value
    $('searchClear').classList.toggle('show', Boolean(state.query))
    renderTaskList()
  })
  $('searchClear').addEventListener('click', () => {
    state.query = ''
    $('searchInput').value = ''
    $('searchClear').classList.remove('show')
    renderTaskList()
  })
  $('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value
    renderTaskList()
  })
  $('btnSelectToggle').addEventListener('click', () => {
    if (state.selectedIds.size > 0) {
      state.selectedIds.clear()
      state.selectMode = false
    } else if (state.selectMode) {
      // Second click selects all visible rows
      for (const it of getVisibleItems()) state.selectedIds.add(it.id)
    } else {
      state.selectMode = true
    }
    renderTaskList()
    renderBatchBar()
  })

  // Task list delegation
  $('taskList').addEventListener('click', (e) => {
    const check = e.target.closest('input[data-act="check"]')
    if (check) {
      e.stopPropagation()
      toggleSelection(check.dataset.id, e.shiftKey)
      return
    }
    const btn = e.target.closest('[data-act]')
    if (!btn) return
    const act = btn.dataset.act
    const id = btn.dataset.id
    state.focusedId = id

    if (act === 'color') {
      e.stopPropagation()
      mutate({ op: 'set_color', ids: [id], colorKey: btn.dataset.color }, { busyIds: [id] })
    } else if (act === 'dot_pop' || act === 'row_menu') {
      e.stopPropagation()
      if (state.popoverMode === 'row' && state.popoverRowId === id) closePopover()
      else openRowPopover(btn, id)
    } else if (act === 'pin') {
      e.stopPropagation()
      const it = findAnyItem(id)
      if (it) mutate({ op: 'set_pin', ids: [id], pinned: !it.pinned }, { busyIds: [id] })
    } else if (act === 'star') {
      e.stopPropagation()
      const it = findAnyItem(id)
      if (it) mutate({ op: 'set_star', ids: [id], starred: !it.starred }, { busyIds: [id] })
    } else if (act === 'unarchive') {
      e.stopPropagation()
      mutate({ op: 'unarchive', ids: [id] }, { busyIds: [id] })
    } else if (act === 'inspect') {
      if (e.shiftKey || e.ctrlKey || e.metaKey || state.selectMode) {
        toggleSelection(id, e.shiftKey)
        return
      }
      state.inspectedId = id
      state.inspectorTab = 'task'
      renderTaskList()
      renderInspector()
    }
  })

  $('taskList').addEventListener('dblclick', (e) => {
    const titleEl = e.target.closest('.row-title')
    if (!titleEl) return
    const row = titleEl.closest('.task-row')
    const id = row?.dataset?.rowId
    if (!id || state.filter === 'archived') return
    state.editingRenameId = id
    renderTaskList()
  })

  $('taskList').addEventListener('keydown', (e) => {
    if (e.target.id === 'renameInput') {
      if (e.key === 'Enter') { e.preventDefault(); commitInlineRename(e.target) }
      else if (e.key === 'Escape') { state.editingRenameId = ''; renderTaskList() }
    }
  })
  $('taskList').addEventListener('focusout', (e) => {
    if (e.target.id === 'renameInput') commitInlineRename(e.target)
  })

  // Batch bar delegation
  $('batchBar').addEventListener('click', (e) => {
    if (e.target.closest('#btnBatchClearSel')) {
      state.selectedIds.clear()
      state.selectMode = false
      renderTaskList()
      renderBatchBar()
      return
    }
    const ids = [...state.selectedIds]
    if (ids.length === 0) return
    const cBtn = e.target.closest('[data-batch-color]')
    if (cBtn) {
      mutate({ op: 'set_color', ids, colorKey: cBtn.dataset.batchColor }, { busyIds: ids })
      return
    }
    const oBtn = e.target.closest('[data-batch-op]')
    if (oBtn) {
      const op = oBtn.dataset.batchOp
      if (op === 'pin') mutate({ op: 'set_pin', ids, pinned: true }, { busyIds: ids })
      else if (op === 'star') mutate({ op: 'set_star', ids, starred: true }, { busyIds: ids })
      else if (op === 'archive') mutate({ op: 'archive', ids }, { busyIds: ids })
      else if (op === 'unarchive') mutate({ op: 'unarchive', ids }, { busyIds: ids })
    }
  })

  // Popover delegation
  $('popover').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pop-act]')
    if (!btn) return
    e.stopPropagation()
    const act = btn.dataset.popAct
    const id = btn.dataset.id
    if (act === 'color') {
      closePopover()
      mutate({ op: 'set_color', ids: [id], colorKey: btn.dataset.color }, { busyIds: [id] })
    } else if (act === 'rename') {
      closePopover()
      state.editingRenameId = id
      renderTaskList()
    } else if (act === 'pin') {
      closePopover()
      const it = findAnyItem(id)
      if (it) mutate({ op: 'set_pin', ids: [id], pinned: !it.pinned }, { busyIds: [id] })
    } else if (act === 'star') {
      closePopover()
      const it = findAnyItem(id)
      if (it) mutate({ op: 'set_star', ids: [id], starred: !it.starred }, { busyIds: [id] })
    } else if (act === 'inspect_task') {
      closePopover()
      state.inspectedId = id
      state.inspectorTab = 'task'
      renderInspector()
      if (window.innerWidth < 1120) {
        // On narrow pane, jump straight into inline rename if right inspector is hidden
        state.editingRenameId = id
        renderTaskList()
      }
    } else if (act === 'archive') {
      closePopover()
      mutate({ op: 'archive', ids: [id] }, { busyIds: [id] })
    } else if (act === 'preset') {
      closePopover()
      mutate({ op: 'apply_preset', presetId: btn.dataset.preset, cleanRedundantNoneOverrides: true })
    } else if (act === 'open_settings') {
      openSettingsDrawer('palette')
    } else if (act === 'clear_today') {
      closePopover()
      mutate({ op: 'clear_today' })
    } else if (act === 'archive_done') {
      closePopover()
      mutate({ op: 'archive_done' })
    } else if (act === 'discard_pending') {
      closePopover()
      mutate({ op: 'discard_pending' })
    } else if (act === 'refresh') {
      closePopover()
      refreshState(false)
    } else if (act === 'open_notice') {
      closePopover()
      state.noticeOpen = true
      renderBrandAndNotice()
    } else if (act === 'safe_restore') {
      handleSafeRestoreClick()
    }
  })

  // Inspector tabs & interactions
  $('tabInspSync').addEventListener('click', () => { state.inspectorTab = 'sync'; renderInspector() })
  $('tabInspTask').addEventListener('click', () => { state.inspectorTab = 'task'; renderInspector() })
  $('inspBody').addEventListener('click', (e) => {
    const cBtn = e.target.closest('[data-insp-color]')
    if (cBtn) {
      mutate({ op: 'set_color', ids: [cBtn.dataset.id], colorKey: cBtn.dataset.inspColor }, { busyIds: [cBtn.dataset.id] })
      return
    }
    const renBtn = e.target.closest('#btnInspRename')
    if (renBtn) {
      const val = $('inspTitleInput')?.value?.trim()
      if (val) mutate({ op: 'rename', id: renBtn.dataset.id, newTitle: val }, { busyIds: [renBtn.dataset.id] })
      return
    }
    const addTagBtn = e.target.closest('#btnInspAddTag')
    if (addTagBtn) {
      const it = findAnyItem(addTagBtn.dataset.id)
      const val = $('inspTagInput')?.value?.trim()
      if (it && val) {
        mutate({ op: 'set_tags', id: it.id, tags: [...(it.tags || []), val] }, { busyIds: [it.id] })
      }
      return
    }
    const delTagBtn = e.target.closest('[data-insp-del-tag]')
    if (delTagBtn) {
      const it = findAnyItem(delTagBtn.dataset.id)
      const rm = delTagBtn.dataset.inspDelTag
      if (it) mutate({ op: 'set_tags', id: it.id, tags: (it.tags || []).filter((t) => t !== rm) }, { busyIds: [it.id] })
      return
    }
    const actBtn = e.target.closest('[data-act]')
    if (actBtn) {
      const it = findAnyItem(actBtn.dataset.id)
      if (!it) return
      const act = actBtn.dataset.act
      if (act === 'pin') mutate({ op: 'set_pin', ids: [it.id], pinned: !it.pinned }, { busyIds: [it.id] })
      else if (act === 'star') mutate({ op: 'set_star', ids: [it.id], starred: !it.starred }, { busyIds: [it.id] })
      else if (act === 'archive') mutate({ op: 'archive', ids: [it.id] }, { busyIds: [it.id] })
      else if (act === 'unarchive') mutate({ op: 'unarchive', ids: [it.id] }, { busyIds: [it.id] })
    }
  })

  // Settings & Rules Drawer
  $('tabDrawerPalette').addEventListener('click', () => { state.drawerTab = 'palette'; renderDrawer() })
  $('tabDrawerRules').addEventListener('click', () => { state.drawerTab = 'rules'; renderDrawer() })
  $('btnCloseDrawer').addEventListener('click', () => { state.drawerOpen = false; renderDrawer() })
  $('btnCancelDrawer').addEventListener('click', () => { state.drawerOpen = false; renderDrawer() })
  $('drawerBackdrop').addEventListener('click', (e) => {
    if (e.target === $('drawerBackdrop')) { state.drawerOpen = false; renderDrawer() }
  })
  $('drawerBody').addEventListener('input', (e) => {
    if (e.target.dataset.draftLabel) state.draftLabels[e.target.dataset.draftLabel] = e.target.value
    if (e.target.dataset.draftCustom) {
      state.draftPalette[e.target.dataset.draftCustom] = e.target.value.trim()
      renderDrawer()
      const inp = $('drawerBody').querySelector(`input[data-draft-custom="${e.target.dataset.draftCustom}"]`)
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length) }
    }
    const rRow = e.target.closest('.rule-row')
    if (rRow && e.target.dataset.ruleField === 'match') {
      const idx = Number(rRow.dataset.ruleIdx)
      if (state.draftRules[idx]) state.draftRules[idx].match = e.target.value
    }
  })
  $('drawerBody').addEventListener('change', (e) => {
    if (e.target.dataset.draftGlyph) {
      state.draftPalette[e.target.dataset.draftGlyph] = e.target.value === 'none' ? '' : e.target.value
      renderDrawer()
    } else if (e.target.id === 'draftPinToday') {
      state.draftOptions.pin_on_today = e.target.checked
    } else if (e.target.id === 'draftAutoSystem') {
      state.draftOptions.auto_tag_system = e.target.checked
    }
    const rRow = e.target.closest('.rule-row')
    if (rRow && e.target.dataset.ruleField) {
      const idx = Number(rRow.dataset.ruleIdx)
      const f = e.target.dataset.ruleField
      if (state.draftRules[idx]) {
        state.draftRules[idx][f] = f === 'enabled' ? e.target.checked : e.target.value
      }
    }
  })
  $('drawerBody').addEventListener('click', (e) => {
    const pCard = e.target.closest('[data-draft-preset]')
    if (pCard) {
      const found = (state.dashboard?.presets || []).find((p) => p.id === pCard.dataset.draftPreset)
      if (found) {
        state.draftPalette = { ...found.palette }
        renderDrawer()
      }
      return
    }
    if (e.target.closest('#btnAddRule')) {
      state.draftRules.push({ id: `r_${Date.now()}`, enabled: true, match: '', bucket: 'today', note: '' })
      renderDrawer()
      return
    }
    const delBtn = e.target.closest('[data-rule-del]')
    if (delBtn) {
      state.draftRules.splice(Number(delBtn.dataset.ruleDel), 1)
      renderDrawer()
    }
  })
  $('btnSaveDrawer').addEventListener('click', () => {
    state.drawerOpen = false
    renderDrawer()
    mutate({
      op: 'update_config',
      palettePatch: state.draftPalette,
      labelsPatch: state.draftLabels,
      optionsPatch: state.draftOptions,
      rules: state.draftRules.filter((r) => String(r.match || '').trim()),
    })
  })

  // Brand Footer & Unified Community/Update Modal
  const openExternal = async (url) => {
    try {
      await app.openLink({ url })
    } catch {
      try { await navigator.clipboard.writeText(url); showToast(`已复制链接：${url}`) } catch { showToast(url) }
    }
  }
  $('bfOpenCommunity')?.addEventListener('click', () => { state.noticeOpen = true; renderBrandAndNotice() })
  $('bfUpdatePill')?.addEventListener('click', () => { state.noticeOpen = true; renderBrandAndNotice() })
  $('bfOpenSite')?.addEventListener('click', () => openExternal(state.dashboard?.brand?.homepage || 'https://xuanbaislide.com'))
  $('btnCloseNotice')?.addEventListener('click', () => { state.noticeOpen = false; renderBrandAndNotice() })
  $('btnDismissOnce')?.addEventListener('click', () => { state.noticeOpen = false; renderBrandAndNotice() })
  $('noticeBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('noticeBackdrop')) { state.noticeOpen = false; renderBrandAndNotice() }
  })
  $('btnDismissToday')?.addEventListener('click', async () => {
    state.noticeOpen = false
    renderBrandAndNotice()
    await mutate({ op: 'dismiss_notice', noticeScope: 'both', dismissMode: 'today' })
  })
  $('btnCheckUpdate')?.addEventListener('click', () => mutate({ op: 'check_update' }))
  $('nmBody')?.addEventListener('click', async (e) => {
    if (e.target.closest('#btnCopyWechat')) {
      const wx = state.dashboard?.brand?.wechatId || 'xuanbai_slide'
      try { await navigator.clipboard.writeText(wx); showToast(`已复制微信号：${wx}`) } catch { showToast(`微信号：${wx}`) }
      return
    }
    if (e.target.closest('#linkXuanbaiHome')) {
      e.preventDefault()
      await openExternal(state.dashboard?.brand?.homepage || 'https://xuanbaislide.com')
      return
    }
    if (e.target.closest('#btnOpenRelease')) {
      await openExternal(state.dashboard?.updateInfo?.releaseUrl || state.dashboard?.brand?.releasesUrl || 'https://xuanbaislide.com')
      return
    }
    const skipBtn = e.target.closest('#btnSkipVersion')
    if (skipBtn) {
      state.noticeOpen = false
      renderBrandAndNotice()
      await mutate({ op: 'dismiss_notice', noticeScope: 'update', dismissMode: 'skip_version', skipVersion: skipBtn.dataset.ver })
    }
  })

  // Global dismiss & keyboard shortcuts
  document.addEventListener('click', (e) => {
    if (state.popoverMode && !e.target.closest('#popover')) closePopover()
  })
  window.addEventListener('resize', () => { if (state.popoverMode) closePopover() })

  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase()
    const inInput = tag === 'input' || tag === 'textarea' || tag === 'select'

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !inInput) {
      e.preventDefault()
      if (state.dashboard?.undoCount > 0) mutate({ op: 'undo' })
      return
    }
    if (e.key === 'Escape') {
      if (state.noticeOpen) { state.noticeOpen = false; renderBrandAndNotice(); return }
      if (state.popoverMode) { closePopover(); return }
      if (state.drawerOpen) { state.drawerOpen = false; renderDrawer(); return }
      if (state.selectedIds.size > 0 || state.selectMode) {
        state.selectedIds.clear()
        state.selectMode = false
        renderTaskList()
        renderBatchBar()
        return
      }
      if (state.query) {
        state.query = ''
        $('searchInput').value = ''
        $('searchClear').classList.remove('show')
        renderTaskList()
      }
      return
    }
    if (inInput) return
    if (e.key === '/') {
      e.preventDefault()
      $('searchInput').focus()
      return
    }

    const targetIds = state.selectedIds.size > 0
      ? [...state.selectedIds]
      : (state.focusedId ? [state.focusedId] : [])
    if (targetIds.length === 0 || state.filter === 'archived') return

    const keyMap = { '1': 'today', '2': 'pinned', '3': 'active', '4': 'unpinned', '5': 'done', '6': 'system', '0': 'none' }
    if (e.key in keyMap) {
      e.preventDefault()
      mutate({ op: 'set_color', ids: targetIds, colorKey: keyMap[e.key] }, { busyIds: targetIds })
    } else if (e.key.toLowerCase() === 'p') {
      e.preventDefault()
      const first = findAnyItem(targetIds[0])
      if (first) mutate({ op: 'set_pin', ids: targetIds, pinned: !first.pinned }, { busyIds: targetIds })
    } else if (e.key.toLowerCase() === 's') {
      e.preventDefault()
      const first = findAnyItem(targetIds[0])
      if (first) mutate({ op: 'set_star', ids: targetIds, starred: !first.starred }, { busyIds: targetIds })
    }
  })
}

// Inject crisp static SVG icons into chrome before connecting
$('btnUndo').innerHTML = ICONS.undo
$('btnMore').innerHTML = ICONS.more
$('btnSelectToggle').innerHTML = `${ICONS.checkSq}<span>多选</span>`
$('searchIco').innerHTML = ICONS.search
$('searchClear').innerHTML = ICONS.close
$('btnCloseDrawer').innerHTML = ICONS.close
if ($('btnCloseNotice')) $('btnCloseNotice').innerHTML = ICONS.close

// Register MCP Apps handlers BEFORE connect()
app.ontoolresult = (result) => {
  if (result?.structuredContent?.ok) {
    state.dashboard = result.structuredContent
    renderAll()
  }
}

app.onhostcontextchanged = (ctx) => {
  if (ctx?.theme) {
    applyDocumentTheme(ctx.theme)
    document.documentElement.dataset.theme = ctx.theme
  }
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables)
}

bindEvents()

// Support standalone preview mode (Playwright visual testing) when ?demo=1 is passed
if (typeof window !== 'undefined' && window.__SIDEBAR_COLORS_DEMO__) {
  state.dashboard = window.__SIDEBAR_COLORS_DEMO__
  state.canMessage = true
  renderAll()
} else {
  await app.connect()
  const ctx = app.getHostContext()
  if (ctx?.theme) {
    applyDocumentTheme(ctx.theme)
    document.documentElement.dataset.theme = ctx.theme
  }
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables)
  const caps = app.getHostCapabilities()
  state.canMessage = Boolean(caps?.message)
  if (!state.dashboard) {
    await refreshState(true)
  } else {
    renderAll()
  }
}
