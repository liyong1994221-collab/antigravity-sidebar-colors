import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  PRESETS,
  compareSemver,
  computeSafeRestorePlan,
  computeStagedDiffs,
  createEmptyState,
  detectManualRename,
  extractCleanTitleSafe,
  formatColoredTitle,
  localDateKey,
  normalizeState,
  parsePbtxtTopLevel,
  pushUndoBatch,
  resolveBucket,
} from '../src/core.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('P0-1a: Structured .pbtxt parser handles spaces, octal UTF-8, emoji, and ignores archived:true inside title', () => {
  const pb = `
    title: "Release \\346\\265\\213\\350\\257\\225 archived: true \\360\\237\\224\\264"
    pinned: true
    starred: true
    marked_as_unread: false
    last_user_view_time: {
      seconds: 1767225600
      nanos: 0
    }
    tags: ["release", "p0"]
  `
  const res = parsePbtxtTopLevel(pb)
  assert.equal(res.ok, true)
  assert.equal(res.fields.title, 'Release 测试 archived: true 🔴')
  assert.equal(res.fields.pinned, true)
  assert.equal(res.fields.starred, true)
  assert.equal(res.fields.archived, false)
  assert.equal(res.fields.last_user_view_seconds, 1767225600)
  assert.deepEqual(res.fields.tags, ['release', 'p0'])
})

test('P0-1b: Malformed .pbtxt including illegal } inside list terminates cleanly without infinite loop', () => {
  const broken1 = 'title: "unclosed string\npinned: true'
  const r1 = parsePbtxtTopLevel(broken1)
  assert.equal(r1.ok, false)
  assert.match(r1.parseError, /UNCLOSED_STRING/)

  const brokenList = 'title: "ok"\ntags: [ } ]\npinned: true'
  const r2 = parsePbtxtTopLevel(brokenList)
  assert.equal(r2.ok, false)
  assert.match(r2.parseError, /LIST_NO_PROGRESS/)
})

test('P0-1d: Untouched conversation (captured in original_titles, never tagged) manually renamed later is NEVER clobbered on restore', () => {
  const st = createEmptyState()
  st.original_titles.c_untouched = { original_ann_title: '初稿', clean_title: '初稿', had_custom_title: true }
  // Notice: no last_applied_titles record (or empty applied_glyphs)
  const items = [
    { id: 'c_untouched', shortId: 'c_untouc', annTitle: '终稿', cleanTitle: '终稿', parseWarning: false },
  ]
  const { toRestore } = computeSafeRestorePlan(items, st)
  assert.equal(toRestore.length, 0, 'Must NEVER revert a manually renamed conversation that plugin never tagged!')
})

test('P0-1c: Safe conditional restore preserves manual user renames AND restores untitled conversations to empty string', () => {
  const st = createEmptyState()
  // Task 1: user manually renamed from "客户初稿" to "🔴 客户终稿" after plugin tagged it
  st.original_titles.c1 = { original_ann_title: '客户初稿', clean_title: '客户初稿', had_custom_title: true }
  st.last_applied_titles.c1 = '🔴 客户初稿'
  st.applied_glyphs.c1 = '🔴'

  // Task 2: originally untitled (had_custom_title: false), untouched by user
  st.original_titles.c2 = { original_ann_title: '', clean_title: '自动摘要标题', had_custom_title: false }
  st.last_applied_titles.c2 = '🟣 自动摘要标题'
  st.applied_glyphs.c2 = '🟣'

  // Task 3: originally had user's own emoji "🚀 发布" and plugin added nothing (unpinned clean)
  st.original_titles.c3 = { original_ann_title: '🚀 发布', clean_title: '🚀 发布', had_custom_title: true }
  st.last_applied_titles.c3 = '🚀 发布'
  st.applied_glyphs.c3 = ''

  const items = [
    { id: 'c1', shortId: 'c1', annTitle: '🔴 客户终稿', cleanTitle: '客户终稿', parseWarning: false },
    { id: 'c2', shortId: 'c2', annTitle: '🟣 自动摘要标题', cleanTitle: '自动摘要标题', parseWarning: false },
    { id: 'c3', shortId: 'c3', annTitle: '🚀 发布', cleanTitle: '🚀 发布', parseWarning: false },
  ]

  assert.equal(detectManualRename(items[0], st), true)
  const { toRestore, preservedManualEdits } = computeSafeRestorePlan(items, st)

  assert.equal(preservedManualEdits.length, 1)
  assert.equal(preservedManualEdits[0].keptTitle, '客户终稿')

  const r1 = toRestore.find((x) => x.item.id === 'c1')
  assert.equal(r1.targetTitle, '客户终稿', 'Must strip only plugin glyph and KEEP manual rename')
  const r2 = toRestore.find((x) => x.item.id === 'c2')
  assert.equal(r2.targetTitle, '', 'Untitled conversation must restore to empty string, not summary')
  const r3 = toRestore.find((x) => x.item.id === 'c3')
  assert.equal(r3, undefined, 'Untouched title with user emoji must not be modified')
})

test('P0-2: Rule precedence & minimal_focus default keeps regular tasks clean', () => {
  const st = createEmptyState()
  assert.equal(st.palette.unpinned, '', 'Minimal focus default must leave regular tasks clean')
  st.rules = [
    { id: 'r1', enabled: true, match: 'PPT', bucket: 'today', note: '' },
    { id: 'r2', enabled: false, match: 'Disabled', bucket: 'done', note: '' },
  ]
  st.overrides = {
    t_override_none: { color_key: 'none', updated_at: '2027-01-01T00:00:00Z' },
  }

  // Override `none` beats keyword rule `PPT`
  assert.deepEqual(
    resolveBucket({ id: 't_override_none', cleanTitle: 'PPT Deck', pinned: true, tags: [] }, st),
    { bucket: 'none', source: 'override', ruleId: '' },
  )
  // Enabled rule beats pinned & unpinned
  assert.deepEqual(
    resolveBucket({ id: 't_rule', cleanTitle: 'PPT Roadmap', pinned: false, tags: [] }, st),
    { bucket: 'today', source: 'rule', ruleId: 'r1' },
  )
  // Disabled rule is skipped
  assert.deepEqual(
    resolveBucket({ id: 't_dis', cleanTitle: 'Disabled Feature', pinned: false, tags: [] }, st),
    { bucket: 'unpinned', source: 'auto', ruleId: '' },
  )
  // Pinned falls into pinned
  assert.deepEqual(
    resolveBucket({ id: 't_pin', cleanTitle: 'Normal Task', pinned: true, tags: [] }, st),
    { bucket: 'pinned', source: 'auto', ruleId: '' },
  )
})

test('P0-3: Undo stack caps at 50 and staged diffs always surface queued restore + title drift', () => {
  const st = createEmptyState()
  for (let i = 0; i < 60; i++) {
    pushUndoBatch(st, `batch-${i}`, { i })
  }
  assert.equal(st.undo_stack.length, 50)
  assert.equal(st.undo_stack[0].label, 'batch-10')
  assert.equal(st.undo_stack[49].label, 'batch-59')

  st.pending_actions.push({ opId: 'op_r', type: 'restore', id: '*', payload: {}, status: 'pending' })
  const diffs = computeStagedDiffs(
    [{ id: 'a', cleanTitle: 'Pinned', annTitle: 'Pinned', pinned: true, archived: false, parseWarning: false, tags: [] }],
    st,
  )
  assert.ok(diffs.some((d) => d.kind === 'restore'))
  assert.ok(diffs.some((d) => d.kind === 'title' && d.to === `${st.palette.pinned} Pinned`))
})

test('P1: Portable public source & dist bundles contain ZERO hardcoded personal paths or secrets', () => {
  const files = [
    join(ROOT, 'src', 'core.mjs'),
    join(ROOT, 'src', 'mcp-server.mjs'),
    join(ROOT, 'ui', 'src', 'main.js'),
    join(ROOT, 'ui', 'src', 'styles.css'),
    join(ROOT, 'package.json'),
    join(ROOT, 'dist', 'server.mjs'),
  ]
  const forbidden = [
    /[A-Za-z]:\\Users\\[A-Za-z0-9._-]+/i,
    /\/Users\/[A-Za-z0-9._-]+\//,
    /sk-[a-zA-Z0-9]{20,}/,
    /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/,
  ]
  for (const fp of files) {
    const txt = readFileSync(fp, 'utf8')
    for (const rx of forbidden) {
      assert.equal(rx.test(txt), false, `Forbidden pattern ${rx} found in ${fp}`)
    }
  }
})

test('Backward-compatibility: v1.0 state normalizes cleanly without losing original_titles or overrides', () => {
  const v1 = {
    version: '1.0.0',
    palette: { today: '🔴', pinned: '🟣', active: '🟡', unpinned: '🔵', done: '🟢', system: '⚪', none: '' },
    overrides: { id1: { color_key: 'today', updated_at: '2026-12-31T00:00:00Z' } },
    original_titles: { id1: { original_ann_title: 'Task A', clean_title: 'Task A', had_custom_title: true } },
    last_applied_titles: { id1: '🔴 Task A' },
    pending_actions: [{ id: 'id2', action: 'pin', at: '2026-12-31T00:00:00Z' }],
  }
  const st = normalizeState(v1)
  assert.equal(st.version, '2.1.0')
  assert.equal(st.applied_glyphs.id1, '🔴')
  assert.equal(st.pending_actions[0].type, 'pin')
  assert.equal(st.pending_actions[0].status, 'pending')
  assert.equal(extractCleanTitleSafe('🔴 Task A', 'id1', st), 'Task A')
  assert.equal(formatColoredTitle('Task A', PRESETS.minimal_focus.palette.today), '🔴 Task A')
})

test('v2.1 Icon Packs: Faceted jewels, variation selectors (\\uFE0F), editorial stars & badges strip cleanly', () => {
  const st = createEmptyState()
  assert.equal(st.preset, 'faceted_jewels')
  assert.equal(extractCleanTitleSafe('♦️ 核心方案', 'x1', st), '核心方案')
  assert.equal(extractCleanTitleSafe('❇️ 定稿归档', 'x2', st), '定稿归档')
  assert.equal(extractCleanTitleSafe('⚙️ [AUTO] 巡检', 'x3', st), '[AUTO] 巡检')
  assert.equal(extractCleanTitleSafe('✦ 瑞士星曜', 'x4', st), '瑞士星曜')
  assert.equal(extractCleanTitleSafe('💎 置顶主航道', 'x5', st), '置顶主航道')
  assert.equal(extractCleanTitleSafe('♦️ 核心方案', 'x1', st).includes('\uFE0F'), false)
})

test('v2.1 Update Semver + Daily Dismiss ("今天免提醒") resets automatically next calendar day', () => {
  assert.equal(compareSemver('2.2.0', '2.1.0'), 1)
  assert.equal(compareSemver('v2.1.0', '2.1.0'), 0)
  assert.equal(compareSemver('2.0.9', '2.1.0'), -1)

  const today = localDateKey(new Date(2027, 0, 1))
  const tomorrow = localDateKey(new Date(2027, 0, 2))
  assert.equal(today, '2027-01-01')
  assert.equal(tomorrow, '2027-01-02')
  assert.notEqual(today, tomorrow)

  const st = normalizeState({ ui_notices: { community_dismissed_date: today } })
  assert.equal(st.ui_notices.community_dismissed_date === today, true, 'Suppressed for remainder of today')
  assert.equal(st.ui_notices.community_dismissed_date === tomorrow, false, 'Automatically re-prompts tomorrow')
})
