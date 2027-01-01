/**
 * Sidebar Colors v2.0 — Portable Pure Core Engine
 *
 * Shared invariants (zero hardcoded personal paths, zero host-specific hacks):
 *   1. Structured top-level .pbtxt scanner (never regex-guesses inside strings/braces).
 *   2. Exact prefix tracking (`applied_glyphs` + `last_applied_titles`) so user manual
 *      renames and user-typed native emojis are NEVER clobbered by sync or restore.
 *   3. Deterministic precedence:
 *      Manual Override (incl. explicit `none`) > Enabled Keyword Rule > Pinned > Auto System > Default Unpinned.
 *   4. Conditional Safe Restore: only restores `original_ann_title` when live title still
 *      matches plugin's last written title; preserves manual renames in conflict report.
 *   5. Transactional Undo Stack (up to 50 atomic batches) + Durable Op Queue across mode switches.
 */

export const SCHEMA_VERSION = '2.1.0'
export const MAX_UNDO_STACK = 50

export const BUCKET_ORDER = ['today', 'pinned', 'active', 'unpinned', 'none', 'done', 'system']

export const DEFAULT_LABELS = {
  today: '今日重点',
  pinned: '置顶常驻',
  active: '进行中',
  unpinned: '常规任务',
  done: '已完成',
  system: '系统自动',
  none: '无色标',
}

export const PRESETS = {
  faceted_jewels: {
    id: 'faceted_jewels',
    name: '宝石棱面',
    desc: '高定切面宝石微标，常规任务留白降噪（精致立体感首选）',
    palette: {
      today: '♦️',
      pinned: '💎',
      active: '🔸',
      unpinned: '',
      done: '❇️',
      system: '▫️',
      none: '',
    },
  },
  editorial_stars: {
    id: 'editorial_stars',
    name: '极简星曜',
    desc: '瑞士排版几何星标，克制锐利、无彩噪，极具 Linear 高级感',
    palette: {
      today: '✦',
      pinned: '◈',
      active: '◐',
      unpinned: '',
      done: '✓',
      system: '◦',
      none: '',
    },
  },
  modern_badges: {
    id: 'modern_badges',
    name: '现代微徽章',
    desc: '语义直觉图标（火苗 / 指南针 / 闪电 / 完成 / 齿轮），一眼辨识状态',
    palette: {
      today: '🔥',
      pinned: '🧭',
      active: '⚡',
      unpinned: '',
      done: '✅',
      system: '⚙️',
      none: '',
    },
  },
  swiss_prism: {
    id: 'swiss_prism',
    name: '瑞士棱晶',
    desc: '几何彩面棱晶（红三角 / 棱晶钻 / 琥珀菱 / 蓝晶），结构感极强',
    palette: {
      today: '🔺',
      pinned: '💠',
      active: '🔶',
      unpinned: '',
      done: '🔹',
      system: '▫️',
      none: '',
    },
  },
  minimal_focus: {
    id: 'minimal_focus',
    name: '经典圆点',
    desc: '常规任务无圆点留白，仅重点 / 置顶 / 跟进 / 完成 / 系统着标',
    palette: {
      today: '🔴',
      pinned: '🟣',
      active: '🟡',
      unpinned: '',
      done: '🟢',
      system: '⚪',
      none: '',
    },
  },
  swiss_blocks: {
    id: 'swiss_blocks',
    name: '建筑方块',
    desc: '高辨识度瑞士几何方块，常规任务留白降噪',
    palette: {
      today: '🟥',
      pinned: '🟪',
      active: '🟨',
      unpinned: '',
      done: '🟩',
      system: '⬜',
      none: '',
    },
  },
}

export const DEFAULT_PALETTE = { ...PRESETS.faceted_jewels.palette }

// Variation-selector forms (\uFE0F) MUST precede bare base codepoints for greedy matching!
export const KNOWN_GLYPHS = [
  '♦️', '♦', '💎', '🔸', '🔹', '🔶', '🔷', '💠', '🔺', '🔻', '❇️', '❇', '▫️', '▫', '▪️', '▪',
  '✦', '✧', '◈', '◆', '◇', '❖', '◐', '◉', '◎', '✓', '✔', '◦', '◌', '▸', '★', '☆',
  '🔥', '🧭', '⚡', '✅', '⚙️', '⚙', '🎯', '📌', '🚀', '🤖', '⭐', '🏷️', '🏷',
  '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚪', '⚫', '🟤',
  '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬜', '⬛',
]

const ESCAPED_GLYPHS = KNOWN_GLYPHS.map((g) => g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
export const STRIP_PREFIX_RE = new RegExp(`^(?:(?:${ESCAPED_GLYPHS})\\s*)+`, 'u')

export const DEFAULT_SYSTEM_MARKERS = ['[AUTO]', '[SCHEDULED]', '[BOT]']
export const DEFAULT_SYSTEM_TAGS = new Set(['automation', 'scheduled', 'cron', 'daily-iteration'])

export function isoNow() {
  return new Date().toISOString()
}

export function localDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function compareSemver(a, b) {
  const pa = String(a || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
  const pb = String(b || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1
    if ((pa[i] || 0) < (pb[i] || 0)) return -1
  }
  return 0
}

export function makeId(prefix = 'op') {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${Date.now().toString(36)}_${rand}`
}

export function getEnvSystemMarkers(envStr = '') {
  if (!envStr || !String(envStr).trim()) return [...DEFAULT_SYSTEM_MARKERS]
  const extras = String(envStr)
    .split(/[|,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
  return [...new Set([...DEFAULT_SYSTEM_MARKERS, ...extras])]
}

export function createEmptyState() {
  return {
    version: SCHEMA_VERSION,
    revision: 0,
    preset: 'faceted_jewels',
    palette: { ...DEFAULT_PALETTE },
    labels: { ...DEFAULT_LABELS },
    options: {
      pin_on_today: true,
      auto_tag_system: true,
    },
    rules: [],
    overrides: {},
    title_edits: {},
    original_titles: {},
    last_applied_titles: {},
    applied_glyphs: {},
    pending_actions: [],
    undo_stack: [],
    ui_notices: {
      community_dismissed_date: '',
      update_dismissed_date: '',
      skipped_update_version: '',
    },
    last_sync_at: '',
    last_sync_summary: {},
    last_sync_receipt: null,
  }
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('STATE_SCHEMA_INVALID')
  }
  const base = createEmptyState()
  const palette = { ...base.palette, ...(raw.palette && typeof raw.palette === 'object' ? raw.palette : {}) }
  palette.none = ''
  const labels = { ...base.labels, ...(raw.labels && typeof raw.labels === 'object' ? raw.labels : {}) }
  const options = { ...base.options, ...(raw.options && typeof raw.options === 'object' ? raw.options : {}) }

  // Detect matching preset if not set
  let preset = typeof raw.preset === 'string' && raw.preset ? raw.preset : 'custom'
  if (!raw.preset) {
    for (const p of Object.values(PRESETS)) {
      const same = ['today', 'pinned', 'active', 'unpinned', 'done', 'system'].every(
        (k) => (palette[k] || '') === (p.palette[k] || ''),
      )
      if (same) {
        preset = p.id
        break
      }
    }
  }

  // Upgrade legacy v1 pending_actions seamlessly
  const pending_actions = Array.isArray(raw.pending_actions)
    ? raw.pending_actions
        .filter((a) => a && typeof a === 'object')
        .map((a) => {
          if (a.opId && a.type) return a
          return {
            opId: makeId('op'),
            type: String(a.action || 'sync'),
            id: String(a.id || '*'),
            payload: a.payload && typeof a.payload === 'object' ? a.payload : {},
            createdAt: String(a.at || isoNow()),
            status: 'pending',
            error: '',
          }
        })
    : []

  const rules = Array.isArray(raw.rules)
    ? raw.rules
        .filter((r) => r && typeof r === 'object' && typeof r.match === 'string' && r.match.trim())
        .map((r) => ({
          id: String(r.id || makeId('rule')),
          enabled: r.enabled !== false,
          match: String(r.match).trim(),
          bucket: r.bucket in palette ? r.bucket : 'active',
          note: String(r.note || '').trim(),
        }))
    : []

  // Backfill applied_glyphs from legacy last_applied_titles if upgrading from v1.0
  const last_applied_titles = raw.last_applied_titles && typeof raw.last_applied_titles === 'object'
    ? { ...raw.last_applied_titles }
    : {}
  const applied_glyphs = raw.applied_glyphs && typeof raw.applied_glyphs === 'object'
    ? { ...raw.applied_glyphs }
    : {}
  for (const [cid, title] of Object.entries(last_applied_titles)) {
    if (!(cid in applied_glyphs) && typeof title === 'string') {
      const m = title.match(STRIP_PREFIX_RE)
      applied_glyphs[cid] = m ? m[0].trim() : ''
    }
  }

  return {
    version: SCHEMA_VERSION,
    revision: Number.isFinite(Number(raw.revision)) ? Number(raw.revision) : 0,
    preset,
    palette,
    labels,
    options,
    rules,
    overrides: raw.overrides && typeof raw.overrides === 'object' ? { ...raw.overrides } : {},
    title_edits: raw.title_edits && typeof raw.title_edits === 'object' ? { ...raw.title_edits } : {},
    original_titles: raw.original_titles && typeof raw.original_titles === 'object' ? { ...raw.original_titles } : {},
    last_applied_titles,
    applied_glyphs,
    pending_actions,
    undo_stack: Array.isArray(raw.undo_stack) ? raw.undo_stack.slice(-MAX_UNDO_STACK) : [],
    ui_notices: {
      community_dismissed_date: String(raw.ui_notices?.community_dismissed_date || ''),
      update_dismissed_date: String(raw.ui_notices?.update_dismissed_date || ''),
      skipped_update_version: String(raw.ui_notices?.skipped_update_version || ''),
    },
    last_sync_at: String(raw.last_sync_at || ''),
    last_sync_summary: raw.last_sync_summary && typeof raw.last_sync_summary === 'object' ? { ...raw.last_sync_summary } : {},
    last_sync_receipt: raw.last_sync_receipt && typeof raw.last_sync_receipt === 'object' ? raw.last_sync_receipt : null,
  }
}

/**
 * Strip ONLY a known color prefix when no applied_glyph record exists,
 * OR strictly strip the exact plugin-applied glyph when tracked.
 */
export function stripKnownColorPrefix(title) {
  return String(title || '').replace(STRIP_PREFIX_RE, '').trim()
}

export function extractCleanTitleSafe(liveTitle, convId, state) {
  const raw = String(liveTitle || '').trim()
  if (!raw) return ''
  const trackedGlyph = state?.applied_glyphs?.[convId]
  const lastApplied = state?.last_applied_titles?.[convId]

  // If we tracked the exact glyph we wrote, only strip THAT exact leading glyph
  if (typeof trackedGlyph === 'string') {
    if (trackedGlyph && raw.startsWith(trackedGlyph)) {
      return raw.slice(trackedGlyph.length).trim()
    }
    // If live title was NEVER touched by our glyph, preserve any emoji the user already had!
    if (trackedGlyph === '' && lastApplied === raw) {
      return raw
    }
  }
  // If user manually typed a configured palette glyph at the start, strip it for clean body comparison
  return stripKnownColorPrefix(raw)
}

export function formatColoredTitle(cleanTitle, glyph) {
  const base = String(cleanTitle || '').trim()
  if (!base) return ''
  return glyph ? `${glyph} ${base}` : base
}

export function detectConfiguredGlyphBucket(title, palette) {
  const trimmed = String(title || '').trimStart()
  if (!trimmed) return null
  for (const key of ['today', 'active', 'done', 'pinned', 'unpinned', 'system']) {
    const g = palette?.[key]
    if (g && trimmed.startsWith(g)) return key
  }
  return null
}

/**
 * Decode protobuf text format escaped UTF-8 string (octal bytes + standard escapes + raw Unicode).
 */
export function decodePbtxtString(rawEscaped) {
  const bytes = []
  for (let i = 0; i < rawEscaped.length; ) {
    if (rawEscaped[i] === '\\' && i + 1 < rawEscaped.length) {
      const oct = rawEscaped.slice(i + 1, i + 4)
      if (/^[0-7]{3}$/.test(oct)) {
        bytes.push(parseInt(oct, 8))
        i += 4
        continue
      }
      const nxt = rawEscaped[i + 1]
      if (nxt === '"') { bytes.push(34); i += 2; continue }
      if (nxt === "'") { bytes.push(39); i += 2; continue }
      if (nxt === '\\') { bytes.push(92); i += 2; continue }
      if (nxt === 'n') { bytes.push(10); i += 2; continue }
      if (nxt === 'r') { bytes.push(13); i += 2; continue }
      if (nxt === 't') { bytes.push(9); i += 2; continue }
    }
    const cp = rawEscaped.codePointAt(i)
    const ch = String.fromCodePoint(cp)
    for (const b of Buffer.from(ch, 'utf8')) bytes.push(b)
    i += cp > 0xffff ? 2 : 1
  }
  return Buffer.from(bytes).toString('utf8')
}

/**
 * Structured top-level Protobuf Text Format (.pbtxt) parser.
 * Properly ignores strings and nested `{ ... }` blocks so a title containing
 * `archived: true` or `title: "..."` with spaces never causes false positives.
 */
export function parsePbtxtTopLevel(text) {
  const fields = {
    title: null,
    pinned: false,
    starred: false,
    archived: false,
    marked_as_unread: false,
    tags: [],
    last_user_view_seconds: null,
  }
  const src = String(text || '')
  const len = src.length
  let i = 0
  let braceDepth = 0

  const skipWsAndComments = () => {
    while (i < len) {
      const ch = src[i]
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === ',' || ch === ';') {
        i++
      } else if (ch === '#') {
        while (i < len && src[i] !== '\n') i++
      } else {
        break
      }
    }
  }

  const readQuoted = () => {
    const quote = src[i++]
    let raw = ''
    let closed = false
    while (i < len) {
      const ch = src[i++]
      if (ch === '\\' && i < len) {
        raw += ch + src[i++]
        continue
      }
      if (ch === quote) {
        closed = true
        break
      }
      raw += ch
    }
    if (!closed) return { ok: false, value: '' }
    return { ok: true, value: decodePbtxtString(raw) }
  }

  const readBlock = () => {
    const start = i
    if (src[i] !== '{') return { ok: false, raw: '' }
    let depth = 0
    while (i < len) {
      const ch = src[i]
      if (ch === '"' || ch === "'") {
        const q = readQuoted()
        if (!q.ok) return { ok: false, raw: '' }
        continue
      }
      if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        i++
        if (depth === 0) return { ok: true, raw: src.slice(start, i) }
        continue
      }
      i++
    }
    return { ok: false, raw: '' }
  }

  const readScalar = () => {
    const start = i
    while (i < len && !/[\s,;#{}[\]]/.test(src[i])) i++
    return src.slice(start, i)
  }

  try {
    while (i < len) {
      skipWsAndComments()
      if (i >= len) break
      const loopBefore = i
      if (src[i] === '}') {
        return { ok: false, fields, parseError: 'UNEXPECTED_CLOSING_BRACE' }
      }
      // Read identifier key
      const keyStart = i
      while (i < len && /[A-Za-z0-9_.]/.test(src[i])) i++
      const key = src.slice(keyStart, i)
      if (!key) {
        return { ok: false, fields, parseError: `UNEXPECTED_TOKEN_AT_${i}` }
      }
      skipWsAndComments()
      if (i < len && src[i] === ':') {
        i++
        skipWsAndComments()
      }
      if (i >= len) {
        return { ok: false, fields, parseError: `MISSING_VALUE_FOR_${key}` }
      }

      if (src[i] === '{') {
        const blk = readBlock()
        if (!blk.ok) return { ok: false, fields, parseError: `UNCLOSED_BLOCK_${key}` }
        if (braceDepth === 0 && key === 'last_user_view_time') {
          const sm = blk.raw.match(/\bseconds\s*:\s*(\d+)/)
          if (sm) fields.last_user_view_seconds = Number(sm[1])
        }
      } else if (src[i] === '[') {
        // List value e.g. tags: ["a", "b"]
        i++
        let closed = false
        while (i < len) {
          skipWsAndComments()
          if (i >= len) break
          if (src[i] === ']') {
            i++
            closed = true
            break
          }
          const listBefore = i
          if (src[i] === '"' || src[i] === "'") {
            const q = readQuoted()
            if (!q.ok) return { ok: false, fields, parseError: `UNCLOSED_LIST_STRING_${key}` }
            if (key === 'tags') fields.tags.push(q.value)
          } else if (src[i] === '{') {
            const blk = readBlock()
            if (!blk.ok) return { ok: false, fields, parseError: `UNCLOSED_LIST_BLOCK_${key}` }
          } else {
            readScalar()
          }
          if (i <= listBefore) {
            return { ok: false, fields, parseError: `LIST_NO_PROGRESS_AT_${i}` }
          }
        }
        if (!closed) return { ok: false, fields, parseError: `UNCLOSED_LIST_${key}` }
      } else if (src[i] === '"' || src[i] === "'") {
        // Adjacent string literals in pbtxt concatenate
        let combined = ''
        while (i < len && (src[i] === '"' || src[i] === "'")) {
          const q = readQuoted()
          if (!q.ok) return { ok: false, fields, parseError: `UNCLOSED_STRING_${key}` }
          combined += q.value
          skipWsAndComments()
        }
        if (key === 'title') fields.title = combined
        else if (key === 'tags') fields.tags.push(combined)
      } else {
        const val = readScalar()
        if (!val) return { ok: false, fields, parseError: `SCALAR_NO_PROGRESS_AT_${i}` }
        if (key === 'pinned') fields.pinned = val === 'true'
        else if (key === 'starred') fields.starred = val === 'true'
        else if (key === 'archived') fields.archived = val === 'true'
        else if (key === 'marked_as_unread') fields.marked_as_unread = val === 'true'
      }
      if (i <= loopBefore) {
        return { ok: false, fields, parseError: `PARSER_NO_PROGRESS_AT_${i}` }
      }
    }
    return { ok: true, fields, parseError: '' }
  } catch (err) {
    return { ok: false, fields, parseError: String(err?.message || err) }
  }
}

export function isSystemSession(cleanTitle, tags = [], systemMarkers = DEFAULT_SYSTEM_MARKERS) {
  const t = String(cleanTitle || '')
  if (systemMarkers.some((m) => m && t.includes(m))) return true
  if (Array.isArray(tags) && tags.some((tag) => DEFAULT_SYSTEM_TAGS.has(tag))) return true
  return false
}

/**
 * Deterministic bucket resolution:
 *   1. Manual override (including explicit `none`)
 *   2. User-enabled keyword rule (case-insensitive substring, first match wins)
 *   3. Pinned (`pinned === true`) -> `pinned`
 *   4. Auto system detection (if `options.auto_tag_system !== false`) -> `system`
 *   5. Default -> `unpinned`
 */
export function resolveBucket(item, state, systemMarkers = DEFAULT_SYSTEM_MARKERS) {
  const ov = state.overrides?.[item.id]
  if (ov && typeof ov === 'object' && ov.color_key in state.palette) {
    return { bucket: ov.color_key, source: 'override', ruleId: '' }
  }

  const cleanLow = String(item.cleanTitle || '').toLowerCase()
  for (const rule of state.rules || []) {
    if (!rule || rule.enabled === false || !rule.match) continue
    if (cleanLow.includes(String(rule.match).toLowerCase())) {
      if (rule.bucket in state.palette) {
        return { bucket: rule.bucket, source: 'rule', ruleId: rule.id }
      }
    }
  }

  if (item.pinned) {
    return { bucket: 'pinned', source: 'auto', ruleId: '' }
  }
  if (state.options?.auto_tag_system !== false && isSystemSession(item.cleanTitle, item.tags, systemMarkers)) {
    return { bucket: 'system', source: 'auto', ruleId: '' }
  }
  return { bucket: 'unpinned', source: 'auto', ruleId: '' }
}

/**
 * Detect if user manually edited the conversation title directly in native Antigravity sidebar
 * since the plugin last wrote to it.
 */
export function detectManualRename(item, state) {
  const lastApplied = state.last_applied_titles?.[item.id]
  if (lastApplied === undefined) return false
  if (item.annTitle === lastApplied) return false
  const prevClean = extractCleanTitleSafe(lastApplied, item.id, state)
  const currClean = extractCleanTitleSafe(item.annTitle, item.id, state)
  return Boolean(currClean && prevClean && currClean !== prevClean)
}

/**
 * Safe conditional restore planner (Fixes GPT P0 #1):
 *   - If live title still matches plugin's last written title (or body unchanged):
 *       restore to `orig.had_custom_title ? orig.original_ann_title : ""`.
 *   - If user manually renamed the title in native sidebar after plugin tagged it:
 *       PRESERVE user's new title (only strip the exact `applied_glyphs[id]` if still leading)
 *       and report it in `preservedManualEdits` so we NEVER clobber real work!
 */
export function computeSafeRestorePlan(items, state) {
  const origMap = state.original_titles || {}
  const lastAppliedMap = state.last_applied_titles || {}
  const appliedGlyphMap = state.applied_glyphs || {}

  const toRestore = []
  const preservedManualEdits = []

  for (const it of items) {
    if (it.parseWarning) continue
    const cid = it.id
    const rec = origMap[cid]
    const hasWriteRecord = Object.prototype.hasOwnProperty.call(lastAppliedMap, cid)
    const trackedGlyph = appliedGlyphMap[cid] || ''

    // Strict invariant (GPT P0 #1): NEVER touch conversations that have no plugin write record
    // or never received a non-empty glyph prefix (e.g. clean unpinned tasks manually renamed later).
    if (!hasWriteRecord || !trackedGlyph) {
      continue
    }

    const manualRenamed = detectManualRename(it, state)
    if (manualRenamed) {
      let safeTarget = it.annTitle
      if (trackedGlyph && safeTarget.startsWith(trackedGlyph)) {
        safeTarget = safeTarget.slice(trackedGlyph.length).trim()
      }
      preservedManualEdits.push({
        id: cid,
        shortId: it.shortId,
        currentTitle: it.annTitle,
        keptTitle: safeTarget,
        reason: 'preserved_manual_rename',
      })
      if (safeTarget !== it.annTitle) {
        toRestore.push({ item: it, targetTitle: safeTarget, preservedManual: true })
      }
      continue
    }

    let targetTitle
    if (rec) {
      targetTitle = rec.had_custom_title ? String(rec.original_ann_title || '') : ''
    } else if (it.annTitle.startsWith(trackedGlyph)) {
      targetTitle = it.annTitle.slice(trackedGlyph.length).trim()
    } else {
      continue
    }

    if (it.annTitle !== targetTitle) {
      toRestore.push({ item: it, targetTitle, preservedManual: false })
    }
  }

  return { toRestore, preservedManualEdits }
}

/**
 * Push an atomic undo batch onto state.undo_stack (capped at MAX_UNDO_STACK).
 */
export function pushUndoBatch(state, label, snapshot) {
  const stack = Array.isArray(state.undo_stack) ? state.undo_stack : (state.undo_stack = [])
  stack.push({
    batchId: makeId('undo'),
    label,
    createdAt: isoNow(),
    before: snapshot,
  })
  if (stack.length > MAX_UNDO_STACK) {
    state.undo_stack = stack.slice(-MAX_UNDO_STACK)
  }
}

/**
 * Build a human-readable diff preview of all staged changes (color/rename/pin/star/archive/restore)
 * so both aux_pane and global inspector show exact before -> after truth.
 */
export function computeStagedDiffs(items, state, systemMarkers = DEFAULT_SYSTEM_MARKERS) {
  const diffs = []
  const pal = state.palette
  const pending = state.pending_actions || []

  const hasPendingRestore = pending.some((p) => p.type === 'restore' && p.status === 'pending')
  if (hasPendingRestore) {
    diffs.push({
      kind: 'restore',
      id: '*',
      title: '全部活跃会话',
      summary: '安全还原全部插件色标前缀（保留手工改名）',
    })
  }

  // Per-op queued actions (pin/star/archive/unarchive/rename/tags)
  const itemMap = new Map(items.map((x) => [x.id, x]))
  for (const op of pending) {
    if (op.status !== 'pending' || op.type === 'restore') continue
    const it = itemMap.get(op.id)
    const labelTitle = it?.cleanTitle || state.original_titles?.[op.id]?.clean_title || op.id.slice(0, 8)
    const descMap = {
      pin: '置顶',
      unpin: '取消置顶',
      star: '设为星标',
      unstar: '取消星标',
      archive: '归档',
      unarchive: '取消归档',
      rename: `改名为「${op.payload?.cleanTitle || ''}」`,
      set_tags: `更新标签 (${(op.payload?.tags || []).join(', ') || '清空'})`,
    }
    diffs.push({
      kind: op.type,
      opId: op.opId,
      id: op.id,
      title: labelTitle,
      summary: descMap[op.type] || op.type,
    })
  }

  // Title/color drift diffs
  for (const it of items) {
    if (it.archived || it.parseWarning) continue
    const editRec = state.title_edits?.[it.id]
    const effectiveClean = editRec?.clean_title || it.cleanTitle
    const { bucket } = resolveBucket({ ...it, cleanTitle: effectiveClean }, state, systemMarkers)
    const glyph = pal[bucket] || ''
    const expected = formatColoredTitle(effectiveClean, glyph)
    if (expected && it.annTitle !== expected) {
      diffs.push({
        kind: 'title',
        id: it.id,
        title: effectiveClean,
        from: it.annTitle || '(无自定义标题)',
        to: expected,
        bucket,
        glyph,
        summary: `${it.annTitle || '(无标题)'} → ${expected}`,
      })
    }
  }

  return diffs
}
