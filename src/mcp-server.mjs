#!/usr/bin/env node
/**
 * Antigravity Sidebar Colors v2.0 — Standalone MCP App Server (stdio transport)
 *
 * Zero hardcoded personal paths. Portable across Windows / macOS / Linux.
 * Supports:
 *   - Direct Live RPC Mode (ANTIGRAVITY_LS_ADDRESS + ANTIGRAVITY_CSRF_TOKEN)
 *   - Queue-Assisted Local Mode (structured .pbtxt reader + durable op queue + receipt sync)
 *   - Single & Batch mutations (color, pin, star, inline rename, tags, archive/unarchive)
 *   - 50-step atomic Undo stack, curated presets, keyword auto-rules, safe conditional restore
 */
import http from 'node:http'
import https from 'node:https'
import { promises as fs, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  BUCKET_ORDER,
  DEFAULT_LABELS,
  PRESETS,
  SCHEMA_VERSION,
  compareSemver,
  computeSafeRestorePlan,
  computeStagedDiffs,
  createEmptyState,
  detectManualRename,
  extractCleanTitleSafe,
  formatColoredTitle,
  getEnvSystemMarkers,
  isSystemSession,
  isoNow,
  localDateKey,
  makeId,
  normalizeState,
  parsePbtxtTopLevel,
  pushUndoBatch,
  resolveBucket,
} from './core.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const APP_URI = 'ui://sidebar-colors/app.html'

function parseCliArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--data-dir=')) out.dataDir = a.slice('--data-dir='.length)
    else if (a === '--data-dir' && argv[i + 1]) out.dataDir = argv[++i]
    else if (a.startsWith('--state-file=')) out.stateFile = a.slice('--state-file='.length)
    else if (a === '--state-file' && argv[i + 1]) out.stateFile = argv[++i]
  }
  return out
}

const CLI_ARGS = parseCliArgs(process.argv.slice(2))

function resolvePaths() {
  const stateFile = CLI_ARGS.stateFile
    || process.env.SIDEBAR_COLORS_STATE_FILE
    || (CLI_ARGS.dataDir ? join(CLI_ARGS.dataDir, 'state.json') : '')
    || (process.env.SIDEBAR_COLORS_DATA_DIR ? join(process.env.SIDEBAR_COLORS_DATA_DIR, 'state.json') : '')
    || join(homedir(), '.antigravity-sidebar-colors', 'state.json')

  const backupDir = process.env.SIDEBAR_COLORS_BACKUP_DIR
    || join(dirname(stateFile), 'backups')

  const annotationsDir = process.env.SIDEBAR_COLORS_ANNOTATIONS_DIR
    || join(homedir(), '.gemini', 'antigravity', 'annotations')

  const htmlCandidates = [
    process.env.SIDEBAR_COLORS_APP_HTML,
    join(HERE, 'app.html'),
    join(HERE, '..', 'dist', 'app.html'),
  ].filter(Boolean)
  const appHtmlPath = htmlCandidates.find((p) => existsSync(p)) || htmlCandidates[0]

  return {
    stateFile: resolve(stateFile),
    lockFile: `${resolve(stateFile)}.lock`,
    backupDir: resolve(backupDir),
    annotationsDir: resolve(annotationsDir),
    appHtmlPath: resolve(appHtmlPath),
    systemMarkers: getEnvSystemMarkers(process.env.SIDEBAR_COLORS_SYSTEM_MARKERS || ''),
  }
}

const PATHS = resolvePaths()

const BRAND_INFO = {
  name: '玄白工坊',
  nameEn: 'Xuanbai Studio',
  tagline: '创意与科技，共创品牌体验',
  homepage: 'https://xuanbaislide.com',
  repoUrl: 'https://github.com/liyong1994221-collab/antigravity-sidebar-colors',
  releasesUrl: 'https://github.com/liyong1994221-collab/antigravity-sidebar-colors/releases',
  wechatId: 'xuanbai_slide',
  groupName: '玄白创作者交流群',
  inviteNote: '微信扫码或搜索微信号 xuanbai_slide，备注【任务色标】即可加入交流群，第一时间获取新图标包、功能更新与插件福利。',
}

const UPDATE_API_URL = process.env.SIDEBAR_COLORS_UPDATE_URL
  || 'https://api.github.com/repos/liyong1994221-collab/antigravity-sidebar-colors/releases/latest'

let _updateCache = {
  checkedAtMs: 0,
  data: {
    currentVersion: SCHEMA_VERSION,
    latestVersion: SCHEMA_VERSION,
    hasUpdate: false,
    releaseTitle: '',
    releaseNotes: '',
    releaseUrl: BRAND_INFO.releasesUrl,
    checkedAt: '',
    source: 'idle',
  },
}

function fetchJsonHttps(urlStr, timeoutMs = 3500) {
  return new Promise((resolvePromise, rejectPromise) => {
    try {
      const u = new URL(urlStr)
      const mod = u.protocol === 'http:' ? http : https
      const req = mod.request(
        {
          hostname: u.hostname,
          port: u.port || (u.protocol === 'http:' ? 80 : 443),
          path: u.pathname + u.search,
          method: 'GET',
          headers: {
            'User-Agent': `antigravity-sidebar-colors/${SCHEMA_VERSION}`,
            Accept: 'application/vnd.github+json, application/json',
          },
          timeout: timeoutMs,
        },
        (res) => {
          const chunks = []
          res.on('data', (c) => chunks.push(c))
          res.on('end', () => {
            if (!res.statusCode || res.statusCode >= 400) {
              rejectPromise(new Error(`HTTP ${res.statusCode}`))
              return
            }
            try {
              resolvePromise(JSON.parse(Buffer.concat(chunks).toString('utf8')))
            } catch (e) {
              rejectPromise(e)
            }
          })
        },
      )
      req.on('error', rejectPromise)
      req.on('timeout', () => req.destroy(new Error('timeout')))
      req.end()
    } catch (e) {
      rejectPromise(e)
    }
  })
}

async function checkLatestRelease(force = false) {
  if (process.env.SIDEBAR_COLORS_DISABLE_UPDATE_CHECK === '1') {
    return _updateCache.data
  }
  const TTL_MS = 6 * 60 * 60 * 1000
  if (!force && _updateCache.checkedAtMs > 0 && Date.now() - _updateCache.checkedAtMs < TTL_MS) {
    return _updateCache.data
  }
  try {
    const json = await fetchJsonHttps(UPDATE_API_URL, 3500)
    const rawTag = String(json.tag_name || json.version || '').trim()
    const cleanLatest = rawTag.replace(/^v/i, '') || SCHEMA_VERSION
    const hasUpdate = compareSemver(cleanLatest, SCHEMA_VERSION) > 0
    _updateCache = {
      checkedAtMs: Date.now(),
      data: {
        currentVersion: SCHEMA_VERSION,
        latestVersion: cleanLatest,
        hasUpdate,
        releaseTitle: String(json.name || (rawTag ? `版本 ${rawTag}` : '')).slice(0, 80),
        releaseNotes: String(json.body || '').trim().slice(0, 600),
        releaseUrl: String(json.html_url || BRAND_INFO.releasesUrl),
        checkedAt: isoNow(),
        source: 'remote',
      },
    }
  } catch {
    // Fail-silent offline: never block UI startup!
    if (_updateCache.checkedAtMs === 0) {
      _updateCache.checkedAtMs = Date.now() - TTL_MS + 10 * 60 * 1000 // retry in 10m if offline
    }
  }
  return _updateCache.data
}

const ENTRYPOINT_META = {
  ui: { resourceUri: APP_URI },
  'com.google.antigravity/ui': {
    entrypoints: [
      { type: 'global', title: '任务色标' },
      { type: 'aux_pane', title: '任务色标', hideFloatingComposer: true },
    ],
  },
}

const APP_ONLY_META = {
  ui: { visibility: ['app'] },
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function withStateLock(fn) {
  await fs.mkdir(dirname(PATHS.lockFile), { recursive: true })
  const myToken = makeId('lock')
  let handle = null
  const deadline = Date.now() + 12000
  const STALE_MS = 60000
  while (!handle) {
    try {
      handle = await fs.open(PATHS.lockFile, 'wx')
      await handle.writeFile(JSON.stringify({ token: myToken, pid: process.pid, at: isoNow() }), 'utf8')
    } catch (err) {
      if (err?.code !== 'EEXIST') throw err
      try {
        const st = await fs.stat(PATHS.lockFile)
        if (Date.now() - st.mtimeMs > STALE_MS) {
          await fs.unlink(PATHS.lockFile).catch(() => {})
          continue
        }
      } catch {
        continue
      }
      if (Date.now() > deadline) {
        throw new Error('STATE_LOCK_TIMEOUT: 状态文件正被另一进程写入，请稍后重试')
      }
      await sleep(70)
    }
  }
  // Heartbeat lease renewal every 5s so long RPC batches never look stale
  const heartbeat = setInterval(() => {
    const now = new Date()
    fs.utimes(PATHS.lockFile, now, now).catch(() => {})
  }, 5000)
  if (typeof heartbeat.unref === 'function') heartbeat.unref()

  try {
    return await fn()
  } finally {
    clearInterval(heartbeat)
    try { await handle.close() } catch {}
    // Owner-verified unlock: ONLY unlink if lockfile still carries our exact token!
    try {
      const raw = await fs.readFile(PATHS.lockFile, 'utf8')
      const meta = JSON.parse(raw)
      if (meta?.token === myToken) {
        await fs.unlink(PATHS.lockFile).catch(() => {})
      }
    } catch {
      // Lock already removed or replaced by another owner; do not touch
    }
  }
}

async function atomicWriteJson(filePath, data) {
  await fs.mkdir(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`
  const text = `${JSON.stringify(data, null, 2)}\n`
  await fs.writeFile(tmpPath, text, 'utf8')
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      await fs.rename(tmpPath, filePath)
      return
    } catch {
      if (attempt === 7) {
        await fs.unlink(tmpPath).catch(() => {})
        await fs.writeFile(filePath, text, 'utf8')
        return
      }
      await sleep(45 * (attempt + 1))
    }
  }
}

async function loadStateStrict() {
  try {
    const raw = await fs.readFile(PATHS.stateFile, 'utf8')
    const parsed = JSON.parse(raw)
    return normalizeState(parsed)
  } catch (err) {
    if (err?.code === 'ENOENT') {
      return createEmptyState()
    }
    throw new Error(`STATE_LOAD_ERROR: 状态文件损坏或不可读（已拒绝覆写以保护备份）：${err?.message || err}`)
  }
}

async function saveState(state) {
  state.version = SCHEMA_VERSION
  state.revision = (Number(state.revision) || 0) + 1
  await atomicWriteJson(PATHS.stateFile, state)
}

function getRpcConfig() {
  const addr = (process.env.ANTIGRAVITY_LS_ADDRESS || '').trim()
  const csrf = (process.env.ANTIGRAVITY_CSRF_TOKEN || '').trim()
  if (!addr || !csrf) return null
  const [host, portStr] = addr.includes(':') ? addr.split(':') : ['127.0.0.1', '5387']
  return { host: host || '127.0.0.1', port: Number(portStr) || 5387, csrf, addr }
}

function callConversationRpc(method, payload, timeoutMs = 12000) {
  const cfg = getRpcConfig()
  if (!cfg) return Promise.reject(new Error('NO_LS_ENV'))
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  return new Promise((resolvePromise, rejectPromise) => {
    const req = http.request(
      {
        hostname: cfg.host,
        port: cfg.port,
        path: `/product.v1.ConversationService/${method}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Connect-Protocol-Version': '1',
          'x-antigravity-csrf-token': cfg.csrf,
          'Content-Length': body.length,
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8')
          if (res.statusCode && res.statusCode >= 400) {
            rejectPromise(new Error(`HTTP ${res.statusCode}: ${text.slice(0, 160)}`))
            return
          }
          try {
            resolvePromise(text.trim() ? JSON.parse(text) : {})
          } catch (e) {
            rejectPromise(e)
          }
        })
      },
    )
    req.on('error', rejectPromise)
    req.on('timeout', () => req.destroy(new Error('RPC timeout')))
    req.write(body)
    req.end()
  })
}

async function listViaRpc(state, includeArchived = true) {
  const out = []
  let pageToken = ''
  for (let i = 0; i < 25; i++) {
    const payload = { pageSize: 100, includeArchived }
    if (pageToken) payload.pageToken = pageToken
    const resp = await callConversationRpc('ListConversations', payload)
    const batch = resp.conversations || []
    out.push(...batch)
    pageToken = String(resp.nextPageToken || '').trim()
    if (!pageToken || batch.length === 0) break
  }
  return out.map((c) => {
    const meta = c.metadata || {}
    const ann = c.annotations || {}
    const st = c.state || {}
    const id = String(c.id || '')
    const annTitle = String(ann.title || '')
    const summary = String(st.summary || '').replace(/\s+/g, ' ').trim()
    let rawDisplay = annTitle.trim() ? annTitle : summary
    if (!annTitle.trim() && rawDisplay.length > 72) rawDisplay = rawDisplay.slice(0, 72).trimEnd()
    const clean = extractCleanTitleSafe(rawDisplay, id, state)
    const tags = [...new Set([...(meta.tags || []), ...(ann.tags || [])])]
    return {
      id,
      shortId: id.slice(0, 8),
      annTitle,
      hadCustomTitle: Boolean(annTitle.trim()),
      displayTitle: rawDisplay || '(无标题)',
      cleanTitle: clean || '(无标题)',
      pinned: Boolean(ann.pinned),
      starred: Boolean(ann.starred),
      archived: Boolean(ann.archived),
      unread: false,
      tags,
      projectId: String(meta.projectId || ''),
      updateTime: String(st.updateTime || ''),
      runState: String(st.runState || ''),
      parseWarning: false,
      parseError: '',
    }
  })
}

async function listViaLocalAnnotations(state) {
  let entries = []
  try {
    entries = await fs.readdir(PATHS.annotationsDir, { withFileTypes: true })
  } catch {
    return []
  }

  // Project staged pending_actions onto local view so UI reflects user's queued choices immediately
  const pendingState = new Map()
  for (const op of state.pending_actions || []) {
    if (op.status !== 'pending' || !op.id || op.id === '*') continue
    const cur = pendingState.get(op.id) || {}
    if (op.type === 'pin') cur.pinned = true
    else if (op.type === 'unpin') cur.pinned = false
    else if (op.type === 'star') cur.starred = true
    else if (op.type === 'unstar') cur.starred = false
    else if (op.type === 'archive') { cur.archived = true; cur.pinned = false }
    else if (op.type === 'unarchive') cur.archived = false
    else if (op.type === 'rename' && op.payload?.cleanTitle) cur.cleanTitle = op.payload.cleanTitle
    else if (op.type === 'set_tags' && Array.isArray(op.payload?.tags)) cur.tags = op.payload.tags
    pendingState.set(op.id, cur)
  }

  const items = []
  for (const ent of entries) {
    if (!ent.isFile() || !ent.name.endsWith('.pbtxt')) continue
    const id = ent.name.slice(0, -6)
    try {
      const full = join(PATHS.annotationsDir, ent.name)
      const [txt, stat] = await Promise.all([fs.readFile(full, 'utf8'), fs.stat(full)])
      const parsed = parsePbtxtTopLevel(txt)
      const f = parsed.fields
      const proj = pendingState.get(id) || {}
      const annTitle = f.title !== null ? f.title : ''
      const fallbackOrig = state.original_titles?.[id]?.clean_title || ''
      const displayTitle = annTitle.trim() || fallbackOrig || `(会话 ${id.slice(0, 8)})`
      const cleanRaw = extractCleanTitleSafe(displayTitle, id, state)
      const cleanTitle = proj.cleanTitle || state.title_edits?.[id]?.clean_title || cleanRaw
      const tsMs = f.last_user_view_seconds ? f.last_user_view_seconds * 1000 : stat.mtimeMs
      items.push({
        id,
        shortId: id.slice(0, 8),
        annTitle,
        hadCustomTitle: Boolean(annTitle.trim()),
        displayTitle,
        cleanTitle: cleanTitle || '(无标题)',
        pinned: proj.pinned !== undefined ? proj.pinned : Boolean(f.pinned),
        starred: proj.starred !== undefined ? proj.starred : Boolean(f.starred),
        archived: proj.archived !== undefined ? proj.archived : Boolean(f.archived),
        unread: Boolean(f.marked_as_unread),
        tags: proj.tags !== undefined ? proj.tags : (f.tags || []),
        projectId: '',
        updateTime: new Date(tsMs).toISOString(),
        runState: 'RUN_STATE_IDLE',
        parseWarning: !parsed.ok,
        parseError: parsed.parseError || '',
      })
    } catch {
      // skip unreadable file
    }
  }
  items.sort((a, b) => (b.updateTime || '').localeCompare(a.updateTime || ''))
  return items
}

async function fetchAllItems(state) {
  try {
    const items = await listViaRpc(state, true)
    return { mode: 'direct_rpc', rpcNote: '', items }
  } catch (err) {
    const items = await listViaLocalAnnotations(state)
    return { mode: 'queue_fallback', rpcNote: err?.message || 'NO_LS_ENV', items }
  }
}

function captureOriginals(items, state) {
  const orig = state.original_titles || (state.original_titles = {})
  let added = 0
  const ts = isoNow()
  for (const it of items) {
    if (it.id && !it.parseWarning && !(it.id in orig)) {
      orig[it.id] = {
        original_ann_title: it.annTitle,
        clean_title: it.cleanTitle,
        had_custom_title: it.hadCustomTitle,
        pinned_at_capture: it.pinned,
        captured_at: ts,
      }
      added++
    }
  }
  return added
}

async function runPool(tasks, concurrency = 6) {
  const results = new Array(tasks.length)
  let idx = 0
  async function worker() {
    while (idx < tasks.length) {
      const i = idx++
      results[i] = await tasks[i]()
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()))
  return results
}

function queueOp(state, type, id, payload = {}) {
  const list = state.pending_actions || (state.pending_actions = [])
  // Deduplicate conflicting pending ops of same family on same id
  const familyOf = (t) => {
    if (t === 'pin' || t === 'unpin') return 'pin'
    if (t === 'star' || t === 'unstar') return 'star'
    if (t === 'archive' || t === 'unarchive') return 'archive'
    return t
  }
  const fam = familyOf(type)
  state.pending_actions = list.filter(
    (op) => !(op.status === 'pending' && op.id === id && familyOf(op.type) === fam),
  )
  state.pending_actions.push({
    opId: makeId('op'),
    type,
    id,
    payload,
    createdAt: isoNow(),
    status: 'pending',
    error: '',
  })
}

async function flushQueuedOpsDirect(state) {
  const runnable = (state.pending_actions || []).filter(
    (op) => op.status === 'pending' || (op.status === 'failed' && (op.retries || 0) < 5),
  )
  const applied = []
  const failed = []
  if (runnable.length === 0) return { applied, failed }

  const remaining = []
  for (const op of state.pending_actions || []) {
    if (op.status === 'done') continue
    if (op.status === 'failed' && (op.retries || 0) >= 5) {
      remaining.push(op)
      continue
    }
    if (op.type === 'restore') {
      remaining.push(op)
      continue
    }
    try {
      const patch = {}
      if (op.type === 'pin') patch.pinned = true
      else if (op.type === 'unpin') patch.pinned = false
      else if (op.type === 'star') patch.starred = true
      else if (op.type === 'unstar') patch.starred = false
      else if (op.type === 'archive') { patch.archived = true; patch.pinned = false }
      else if (op.type === 'unarchive') patch.archived = false
      else if (op.type === 'set_tags') patch.tags = op.payload?.tags || []
      else if (op.type === 'rename') {
        if (op.payload?.targetTitle !== undefined) patch.title = op.payload.targetTitle
      }
      if (Object.keys(patch).length > 0) {
        await callConversationRpc('UpdateConversation', { conversationId: op.id, annotations: patch })
        if (patch.title !== undefined) {
          state.last_applied_titles[op.id] = patch.title
        }
      }
      applied.push({ opId: op.opId, type: op.type, id: op.id })
    } catch (err) {
      op.status = 'failed'
      op.retries = (op.retries || 0) + 1
      op.error = String(err?.message || err)
      failed.push({ opId: op.opId, type: op.type, id: op.id, error: op.error })
      remaining.push(op)
    }
  }
  state.pending_actions = remaining
  return { applied, failed }
}

async function buildDashboardPayload() {
  const state = await loadStateStrict()
  const { mode, rpcNote, items: allItems } = await fetchAllItems(state)
  const pal = state.palette
  const labels = { ...DEFAULT_LABELS, ...(state.labels || {}) }

  const activeRaw = allItems.filter((x) => !x.archived)
  const archivedRaw = allItems.filter((x) => x.archived)

  const counts = {
    all: activeRaw.length,
    starred: 0,
    archived: archivedRaw.length,
    today: 0,
    pinned: 0,
    active: 0,
    unpinned: 0,
    done: 0,
    system: 0,
    none: 0,
  }

  let driftedCount = 0
  let parseWarnings = 0

  const mapItem = (it) => {
    const editRec = state.title_edits?.[it.id]
    const cleanTitle = editRec?.clean_title || it.cleanTitle
    const { bucket, source, ruleId } = resolveBucket({ ...it, cleanTitle }, state, PATHS.systemMarkers)
    const glyph = pal[bucket] || ''
    const expectedTitle = formatColoredTitle(cleanTitle, glyph)
    const needsSync = !it.archived && !it.parseWarning && Boolean(expectedTitle && it.annTitle !== expectedTitle)
    const manualRenamed = !it.archived && detectManualRename(it, state)
    if (!it.archived) {
      counts[bucket] = (counts[bucket] || 0) + 1
      if (it.starred) counts.starred++
      if (needsSync) driftedCount++
      if (it.parseWarning) parseWarnings++
    }
    return {
      id: it.id,
      shortId: it.shortId,
      cleanTitle,
      annTitle: it.annTitle,
      originalTitle: state.original_titles?.[it.id]?.original_ann_title ?? it.annTitle,
      pinned: it.pinned,
      starred: it.starred,
      archived: it.archived,
      unread: it.unread,
      tags: it.tags || [],
      bucket,
      source,
      ruleId,
      glyph,
      expectedTitle,
      needsSync,
      manualRenamed,
      parseWarning: it.parseWarning,
      parseError: it.parseError,
      updateTime: it.updateTime,
    }
  }

  const items = activeRaw.map(mapItem)
  const archivedItems = archivedRaw.map(mapItem)

  const rank = Object.fromEntries(BUCKET_ORDER.map((k, idx) => [k, idx]))
  items.sort((a, b) => {
    const ra = rank[a.bucket] ?? 9
    const rb = rank[b.bucket] ?? 9
    if (ra !== rb) return ra - rb
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return (b.updateTime || '').localeCompare(a.updateTime || '')
  })

  const stagedDiffs = computeStagedDiffs(allItems, state, PATHS.systemMarkers)
  const pendingOps = (state.pending_actions || []).filter((op) => op.status === 'pending')
  const failedOps = (state.pending_actions || []).filter((op) => op.status === 'failed')
  const undoStack = state.undo_stack || []
  const lastUndo = undoStack.length > 0 ? undoStack[undoStack.length - 1] : null
  const updateInfo = await checkLatestRelease(false)
  const todayKey = localDateKey()
  const notices = state.ui_notices || {}
  const shouldShowUpdatePopup = Boolean(
    updateInfo.hasUpdate
    && notices.update_dismissed_date !== todayKey
    && notices.skipped_update_version !== updateInfo.latestVersion,
  )
  const shouldShowCommunityPopup = Boolean(notices.community_dismissed_date !== todayKey)

  return {
    ok: true,
    version: SCHEMA_VERSION,
    revision: state.revision || 0,
    brand: BRAND_INFO,
    updateInfo,
    noticeState: {
      todayKey,
      communityDismissedToday: notices.community_dismissed_date === todayKey,
      updateDismissedToday: notices.update_dismissed_date === todayKey,
      skippedUpdateVersion: notices.skipped_update_version || '',
      shouldShowUpdatePopup,
      shouldShowCommunityPopup,
    },
    mode,
    rpcNote,
    preset: state.preset || 'custom',
    presets: Object.values(PRESETS).map((p) => ({
      id: p.id,
      name: p.name,
      desc: p.desc,
      palette: p.palette,
    })),
    palette: pal,
    labels,
    options: state.options,
    rules: state.rules || [],
    counts,
    driftedCount,
    parseWarnings,
    pendingActionsCount: pendingOps.length,
    failedActionsCount: failedOps.length,
    // Always surface real pending/drifted count in BOTH direct_rpc and queue_fallback!
    pendingTotal: stagedDiffs.length,
    stagedDiffs: stagedDiffs.slice(0, 60),
    undoCount: undoStack.length,
    undoLabel: lastUndo?.label || '',
    lastSyncAt: state.last_sync_at || '',
    lastSyncReceipt: state.last_sync_receipt || null,
    syncPromptText: '同步侧边栏颜色（立即执行并回读核验我在任务色标面板勾选的全部变更）',
    items,
    archivedItems,
  }
}

function captureUndoSnapshot(state, touchedItems) {
  const origSubset = {}
  for (const it of touchedItems) {
    if (state.original_titles?.[it.id]) {
      origSubset[it.id] = JSON.parse(JSON.stringify(state.original_titles[it.id]))
    }
  }
  return {
    preset: state.preset,
    palette: { ...state.palette },
    labels: { ...state.labels },
    options: { ...state.options },
    rules: JSON.parse(JSON.stringify(state.rules || [])),
    overrides: JSON.parse(JSON.stringify(state.overrides || {})),
    title_edits: JSON.parse(JSON.stringify(state.title_edits || {})),
    pending_actions: JSON.parse(JSON.stringify(state.pending_actions || [])),
    original_titles_subset: origSubset,
    items: touchedItems.map((it) => ({
      id: it.id,
      annTitle: it.annTitle,
      cleanTitle: it.cleanTitle,
      pinned: it.pinned,
      starred: it.starred,
      archived: it.archived,
      tags: [...(it.tags || [])],
    })),
  }
}

async function handleMutate(args) {
  return withStateLock(async () => {
    const state = await loadStateStrict()
    const { mode, items: allItems } = await fetchAllItems(state)
    const directOk = mode === 'direct_rpc'
    captureOriginals(allItems, state)

    const itemMap = new Map(allItems.map((x) => [x.id, x]))
    const ids = Array.isArray(args.ids) && args.ids.length > 0
      ? [...new Set(args.ids)]
      : (args.id ? [args.id] : [])

    const op = args.op
    let message = ''
    const conflicts = []
    const failed = []

    const applyDirectPatch = async (cid, patch, glyphUsed = undefined) => {
      await callConversationRpc('UpdateConversation', { conversationId: cid, annotations: patch })
      if (patch.title !== undefined) {
        state.last_applied_titles[cid] = patch.title
        if (glyphUsed !== undefined) state.applied_glyphs[cid] = glyphUsed
      }
    }

    if (op === 'set_color') {
      const colorKey = args.colorKey
      if (!colorKey || !(colorKey in state.palette)) {
        return { ok: false, error: `无效色标键：${colorKey}` }
      }
      const targets = ids.map((id) => itemMap.get(id)).filter((x) => x && !x.archived && !x.parseWarning)
      if (targets.length === 0) return { ok: false, error: '未找到可操作的活跃任务' }

      pushUndoBatch(state, `${targets.length > 1 ? `批量设为` : '设为'}${state.labels[colorKey] || colorKey} (${targets.length})`, captureUndoSnapshot(state, targets))

      const glyph = state.palette[colorKey] || ''
      await runPool(targets.map((it) => async () => {
        const cleanTitle = state.title_edits?.[it.id]?.clean_title || it.cleanTitle
        let nextPin = it.pinned
        if (colorKey === 'today' && state.options.pin_on_today !== false) nextPin = true
        else if (colorKey === 'pinned') nextPin = true

        const autoNatural = resolveBucket(
          { ...it, cleanTitle, pinned: nextPin },
          { ...state, overrides: {} },
          PATHS.systemMarkers,
        ).bucket

        if (colorKey === autoNatural) {
          delete state.overrides[it.id]
        } else {
          state.overrides[it.id] = { color_key: colorKey, updated_at: isoNow(), note: 'set_via_ui_v2' }
        }

        const nextTitle = formatColoredTitle(cleanTitle, glyph)
        if (directOk) {
          try {
            const patch = { title: nextTitle }
            if (nextPin !== it.pinned) patch.pinned = nextPin
            await applyDirectPatch(it.id, patch, glyph)
          } catch (err) {
            failed.push({ id: it.shortId, error: String(err?.message || err) })
          }
        } else if (nextPin !== it.pinned) {
          queueOp(state, nextPin ? 'pin' : 'unpin', it.id)
        }
      }), 6)

      const labelTxt = glyph || '无色'
      message = targets.length === 1
        ? (directOk ? `已设为 ${labelTxt} ${targets[0].cleanTitle}` : `已暂存 ${labelTxt} ${targets[0].cleanTitle}`)
        : (directOk ? `已批量更新 ${targets.length} 条任务为 ${labelTxt}` : `已批量暂存 ${targets.length} 条任务为 ${labelTxt}`)
    } else if (op === 'set_pin') {
      const wantPin = Boolean(args.pinned)
      const targets = ids.map((id) => itemMap.get(id)).filter((x) => x && !x.archived)
      if (targets.length === 0) return { ok: false, error: '未找到目标任务' }

      pushUndoBatch(state, `${wantPin ? '置顶' : '取消置顶'} (${targets.length})`, captureUndoSnapshot(state, targets))

      await runPool(targets.map((it) => async () => {
        const cleanTitle = state.title_edits?.[it.id]?.clean_title || it.cleanTitle
        const { bucket } = resolveBucket({ ...it, cleanTitle, pinned: wantPin }, state, PATHS.systemMarkers)
        const glyph = state.palette[bucket] || ''
        const nextTitle = formatColoredTitle(cleanTitle, glyph)
        if (directOk) {
          try {
            await applyDirectPatch(it.id, { pinned: wantPin, title: nextTitle }, glyph)
          } catch (err) {
            failed.push({ id: it.shortId, error: String(err?.message || err) })
          }
        } else {
          queueOp(state, wantPin ? 'pin' : 'unpin', it.id)
        }
      }), 6)

      message = `${directOk ? '已' : '已暂存'}${wantPin ? '置顶' : '取消置顶'} ${targets.length} 条任务`
    } else if (op === 'set_star') {
      const wantStar = Boolean(args.starred)
      const targets = ids.map((id) => itemMap.get(id)).filter((x) => x && !x.archived)
      if (targets.length === 0) return { ok: false, error: '未找到目标任务' }

      pushUndoBatch(state, `${wantStar ? '星标' : '取消星标'} (${targets.length})`, captureUndoSnapshot(state, targets))

      await runPool(targets.map((it) => async () => {
        if (directOk) {
          try {
            await applyDirectPatch(it.id, { starred: wantStar })
          } catch (err) {
            failed.push({ id: it.shortId, error: String(err?.message || err) })
          }
        } else {
          queueOp(state, wantStar ? 'star' : 'unstar', it.id)
        }
      }), 6)

      message = `${directOk ? '已' : '已暂存'}${wantStar ? '标星' : '取消星标'} ${targets.length} 条任务`
    } else if (op === 'rename') {
      const target = itemMap.get(ids[0])
      const newClean = String(args.newTitle || '').trim()
      if (!target) return { ok: false, error: '未找到目标任务' }
      if (!newClean) return { ok: false, error: '标题不能为空' }

      pushUndoBatch(state, `重命名《${target.cleanTitle.slice(0, 14)}》`, captureUndoSnapshot(state, [target]))
      const { bucket } = resolveBucket({ ...target, cleanTitle: newClean }, state, PATHS.systemMarkers)
      const glyph = state.palette[bucket] || ''
      const nextTitle = formatColoredTitle(newClean, glyph)

      if (directOk) {
        await applyDirectPatch(target.id, { title: nextTitle }, glyph)
        delete state.title_edits[target.id]
      } else {
        state.title_edits[target.id] = { clean_title: newClean, updated_at: isoNow() }
        queueOp(state, 'rename', target.id, { cleanTitle: newClean, targetTitle: nextTitle })
      }
      // Update original_titles clean_title record so user's explicit rename becomes new truth on restore
      if (state.original_titles[target.id]) {
        state.original_titles[target.id].original_ann_title = newClean
        state.original_titles[target.id].clean_title = newClean
        state.original_titles[target.id].had_custom_title = true
      }
      message = directOk ? `已重命名为「${newClean}」` : `已暂存重命名为「${newClean}」`
    } else if (op === 'set_tags') {
      const target = itemMap.get(ids[0])
      if (!target) return { ok: false, error: '未找到目标任务' }
      const nextTags = [...new Set((args.tags || []).map((t) => String(t).trim()).filter(Boolean))].slice(0, 12)
      pushUndoBatch(state, `更新标签 (${target.cleanTitle.slice(0, 12)})`, captureUndoSnapshot(state, [target]))
      if (directOk) {
        await applyDirectPatch(target.id, { tags: nextTags })
      } else {
        queueOp(state, 'set_tags', target.id, { tags: nextTags })
      }
      message = directOk ? `已更新标签（${nextTags.length} 个）` : `已暂存标签变更（${nextTags.length} 个）`
    } else if (op === 'archive' || op === 'unarchive') {
      const isArch = op === 'archive'
      const targets = ids.map((id) => itemMap.get(id)).filter(Boolean)
      if (targets.length === 0) return { ok: false, error: '未找到目标任务' }

      pushUndoBatch(state, `${isArch ? '归档' : '恢复归档'} (${targets.length})`, captureUndoSnapshot(state, targets))

      await runPool(targets.map((it) => async () => {
        if (directOk) {
          try {
            const patch = isArch ? { archived: true, pinned: false } : { archived: false }
            await applyDirectPatch(it.id, patch)
          } catch (err) {
            failed.push({ id: it.shortId, error: String(err?.message || err) })
          }
        } else {
          queueOp(state, isArch ? 'archive' : 'unarchive', it.id)
        }
      }), 6)
      message = `${directOk ? '已' : '已暂存'}${isArch ? '归档' : '取消归档'} ${targets.length} 条任务（保留完整恢复记录）`
    } else if (op === 'apply_preset') {
      const preset = PRESETS[args.presetId]
      if (!preset) return { ok: false, error: `未知预设：${args.presetId}` }
      pushUndoBatch(state, `切换预设「${preset.name}」`, captureUndoSnapshot(state, []))
      state.preset = preset.id
      state.palette = { ...preset.palette }

      // Clean redundant `none` overrides on regular unpinned tasks when unpinned itself is clean (`""`)
      let cleanedOverrides = 0
      if (state.palette.unpinned === '' && args.cleanRedundantNoneOverrides !== false) {
        for (const [cid, ov] of Object.entries(state.overrides || {})) {
          const it = itemMap.get(cid)
          if (ov?.color_key === 'none' && (!it || (!it.pinned && !isSystemSession(it.cleanTitle, it.tags, PATHS.systemMarkers)))) {
            delete state.overrides[cid]
            cleanedOverrides++
          }
        }
      }
      if (directOk) {
        await saveState(state)
        return handleSyncDirectLocked(state, allItems, `已切换「${preset.name}」${cleanedOverrides ? `（同步清理 ${cleanedOverrides} 条冗余无色覆写）` : ''}`)
      }
      message = `已切换「${preset.name}」${cleanedOverrides ? `并清理 ${cleanedOverrides} 条冗余覆写` : ''}，点写入侧边栏立即生效`
    } else if (op === 'update_config') {
      pushUndoBatch(state, '修改配色或自动规则', captureUndoSnapshot(state, []))
      if (args.palettePatch && typeof args.palettePatch === 'object') {
        for (const k of ['today', 'pinned', 'active', 'unpinned', 'done', 'system']) {
          if (k in args.palettePatch) {
            const v = String(args.palettePatch[k] ?? '').trim()
            state.palette[k] = v === 'none' ? '' : v
          }
        }
        state.preset = 'custom'
      }
      if (args.labelsPatch && typeof args.labelsPatch === 'object') {
        for (const k of ['today', 'pinned', 'active', 'unpinned', 'done', 'system']) {
          if (k in args.labelsPatch && String(args.labelsPatch[k]).trim()) {
            state.labels[k] = String(args.labelsPatch[k]).trim().slice(0, 12)
          }
        }
      }
      if (args.optionsPatch && typeof args.optionsPatch === 'object') {
        if (typeof args.optionsPatch.pin_on_today === 'boolean') state.options.pin_on_today = args.optionsPatch.pin_on_today
        if (typeof args.optionsPatch.auto_tag_system === 'boolean') state.options.auto_tag_system = args.optionsPatch.auto_tag_system
      }
      if (Array.isArray(args.rules)) {
        state.rules = args.rules
          .filter((r) => r && String(r.match || '').trim())
          .slice(0, 40)
          .map((r) => ({
            id: String(r.id || makeId('rule')),
            enabled: r.enabled !== false,
            match: String(r.match).trim().slice(0, 48),
            bucket: r.bucket in state.palette ? r.bucket : 'active',
            note: String(r.note || '').trim().slice(0, 40),
          }))
      }
      if (directOk) {
        await saveState(state)
        return handleSyncDirectLocked(state, allItems, '已保存配置并同步侧边栏')
      }
      message = '已保存配色与自动规则，点写入侧边栏立即生效'
    } else if (op === 'clear_today') {
      const todayIds = Object.entries(state.overrides || {})
        .filter(([, ov]) => ov?.color_key === 'today')
        .map(([cid]) => cid)
      if (todayIds.length === 0) return { ok: true, message: '当前没有今日红标任务', dashboard: await buildDashboardPayload() }
      const targets = todayIds.map((cid) => itemMap.get(cid)).filter(Boolean)
      pushUndoBatch(state, `清空今日红标 (${todayIds.length})`, captureUndoSnapshot(state, targets))
      for (const cid of todayIds) {
        delete state.overrides[cid]
        if (args.unpin) {
          if (directOk) {
            await applyDirectPatch(cid, { pinned: false }).catch((err) => failed.push({ id: cid.slice(0, 8), error: String(err?.message || err) }))
          } else {
            queueOp(state, 'unpin', cid)
          }
        }
      }
      if (directOk) {
        await saveState(state)
        return handleSyncDirectLocked(state, allItems, `已清空 ${todayIds.length} 条今日红标`)
      }
      message = `已清空 ${todayIds.length} 条今日红标，点写入侧边栏生效`
    } else if (op === 'archive_done') {
      const doneItems = allItems.filter((it) => !it.archived && resolveBucket(it, state, PATHS.systemMarkers).bucket === 'done')
      if (doneItems.length === 0) return { ok: true, message: '当前没有标绿（已完成）任务可归档', dashboard: await buildDashboardPayload() }
      pushUndoBatch(state, `批量归档已完成 (${doneItems.length})`, captureUndoSnapshot(state, doneItems))
      await runPool(doneItems.map((it) => async () => {
        if (directOk) {
          try {
            await applyDirectPatch(it.id, { archived: true, pinned: false })
          } catch (err) {
            failed.push({ id: it.shortId, error: String(err?.message || err) })
          }
        } else {
          queueOp(state, 'archive', it.id)
        }
      }), 6)
      message = `${directOk ? '已归档' : '已暂存归档'} ${doneItems.length} 条已完成任务`
    } else if (op === 'safe_restore') {
      const activeItems = allItems.filter((x) => !x.archived)
      pushUndoBatch(state, '安全还原原标题', captureUndoSnapshot(state, activeItems))
      if (!directOk) {
        state.overrides = {}
        state.title_edits = {}
        queueOp(state, 'restore', '*', { safePreserveManual: true })
        await saveState(state)
        return {
          ok: true,
          mode: 'queue_fallback',
          needsRestoreCmd: true,
          message: '已安全入队「还原原标题」（将保留你的原生手工改名），点写入侧边栏执行',
          dashboard: await buildDashboardPayload(),
        }
      }
      const { toRestore, preservedManualEdits } = computeSafeRestorePlan(activeItems, state)
      await runPool(toRestore.map(({ item, targetTitle }) => async () => {
        try {
          await applyDirectPatch(item.id, { title: targetTitle }, '')
        } catch (err) {
          failed.push({ id: item.shortId, error: String(err?.message || err) })
        }
      }), 6)
      state.overrides = {}
      state.title_edits = {}
      state.pending_actions = (state.pending_actions || []).filter((op) => op.type !== 'restore')
      state.last_sync_at = isoNow()
      state.last_sync_receipt = {
        receiptId: makeId('rcpt'),
        completedAt: isoNow(),
        mode: 'direct_rpc',
        action: 'safe_restore',
        applied: toRestore.length - failed.length,
        unchanged: Math.max(0, activeItems.length - toRestore.length),
        conflicts: preservedManualEdits,
        failed,
        verified: failed.length === 0,
      }
      await saveState(state)
      const keepNote = preservedManualEdits.length ? `，保护了 ${preservedManualEdits.length} 条原生手工改名` : ''
      return {
        ok: failed.length === 0,
        mode: 'direct_rpc',
        message: `已安全还原 ${toRestore.length - failed.length} 条任务标题${keepNote}`,
        dashboard: await buildDashboardPayload(),
      }
    } else if (op === 'undo') {
      const stack = state.undo_stack || []
      if (stack.length === 0) return { ok: false, error: '没有可撤销的历史批次' }
      const batch = stack.pop()
      const b = batch.before || {}
      state.preset = b.preset || state.preset
      state.palette = { ...state.palette, ...(b.palette || {}) }
      state.labels = { ...state.labels, ...(b.labels || {}) }
      state.options = { ...state.options, ...(b.options || {}) }
      state.rules = Array.isArray(b.rules) ? b.rules : state.rules
      state.overrides = b.overrides || {}
      state.title_edits = b.title_edits || {}
      state.pending_actions = Array.isArray(b.pending_actions) ? b.pending_actions : []
      if (b.original_titles_subset && typeof b.original_titles_subset === 'object') {
        for (const [cid, origRec] of Object.entries(b.original_titles_subset)) {
          state.original_titles[cid] = origRec
        }
      }

      if (Array.isArray(b.items) && b.items.length > 0) {
        if (directOk) {
          await runPool(b.items.map((snap) => async () => {
            try {
              await applyDirectPatch(snap.id, {
                title: snap.annTitle,
                pinned: snap.pinned,
                starred: snap.starred,
                archived: snap.archived,
              })
            } catch (err) {
              failed.push({ id: snap.id.slice(0, 8), error: String(err?.message || err) })
            }
          }), 6)
        } else {
          // Queue compensating ops if user already synced before clicking Undo in queue_fallback mode
          for (const snap of b.items) {
            const cur = itemMap.get(snap.id)
            if (!cur) continue
            if (snap.pinned !== cur.pinned) queueOp(state, snap.pinned ? 'pin' : 'unpin', snap.id)
            if (snap.starred !== cur.starred) queueOp(state, snap.starred ? 'star' : 'unstar', snap.id)
            if (snap.archived !== cur.archived) queueOp(state, snap.archived ? 'archive' : 'unarchive', snap.id)
            if (snap.cleanTitle && snap.cleanTitle !== cur.cleanTitle) {
              state.title_edits[snap.id] = { clean_title: snap.cleanTitle, updated_at: isoNow() }
            }
          }
        }
      }
      message = `已撤销：${batch.label}`
    } else if (op === 'discard_pending') {
      state.pending_actions = []
      state.title_edits = {}
      message = '已清空全部待写入队列'
    } else if (op === 'dismiss_notice') {
      const todayKey = localDateKey()
      const scope = args.noticeScope || 'both'
      const dismissMode = args.dismissMode || 'today'
      state.ui_notices = state.ui_notices || {
        community_dismissed_date: '',
        update_dismissed_date: '',
        skipped_update_version: '',
      }
      if (dismissMode === 'skip_version' && args.skipVersion) {
        state.ui_notices.skipped_update_version = String(args.skipVersion).trim()
        message = `已跳过版本 v${state.ui_notices.skipped_update_version} 的更新提醒`
      } else {
        if (scope === 'community' || scope === 'both') state.ui_notices.community_dismissed_date = todayKey
        if (scope === 'update' || scope === 'both') state.ui_notices.update_dismissed_date = todayKey
        message = '已开启今日免提醒（明日将自动恢复提醒）'
      }
    } else if (op === 'check_update') {
      const u = await checkLatestRelease(true)
      return {
        ok: true,
        mode,
        message: u.hasUpdate
          ? `发现新版本 v${u.latestVersion}！`
          : `当前 v${u.currentVersion} 已是最新版本`,
        dashboard: await buildDashboardPayload(),
      }
    } else if (op === 'sync') {
      if (!directOk) {
        await saveState(state)
        return {
          ok: true,
          mode: 'queue_fallback',
          message: '规则已保存，点击「写入侧边栏」立即同步生效',
          dashboard: await buildDashboardPayload(),
        }
      }
      return handleSyncDirectLocked(state, allItems)
    } else {
      return { ok: false, error: `未知操作：${op}` }
    }

    if (directOk && op !== 'undo') {
      state.last_sync_at = isoNow()
      state.last_sync_receipt = {
        receiptId: makeId('rcpt'),
        completedAt: isoNow(),
        mode: 'direct_rpc',
        action: op,
        applied: Math.max(0, ids.length - failed.length),
        unchanged: 0,
        conflicts,
        failed,
        verified: failed.length === 0,
      }
    }

    await saveState(state)
    return {
      ok: failed.length === 0,
      mode,
      message,
      failed,
      conflicts,
      dashboard: await buildDashboardPayload(),
    }
  })
}

async function handleSyncDirectLocked(state, initialItems, customPrefix = '') {
  // 1. Drain any previously queued ops (prevents lost ops across fallback -> direct mode switch!)
  const { applied: opsApplied, failed: opsFailed } = await flushQueuedOpsDirect(state)
  const hasQueuedRestore = (state.pending_actions || []).some((op) => op.status === 'pending' && op.type === 'restore')
  if (hasQueuedRestore) {
    const freshForRestore = await listViaRpc(state, true)
    const activeForRestore = freshForRestore.filter((x) => !x.archived)
    const { toRestore, preservedManualEdits } = computeSafeRestorePlan(activeForRestore, state)
    const rFailed = [...opsFailed]
    await runPool(toRestore.map(({ item, targetTitle }) => async () => {
      try {
        await callConversationRpc('UpdateConversation', {
          conversationId: item.id,
          annotations: { title: targetTitle },
        })
        state.last_applied_titles[item.id] = targetTitle
        state.applied_glyphs[item.id] = ''
      } catch (err) {
        rFailed.push({ id: item.shortId, error: String(err?.message || err) })
      }
    }), 6)
    state.overrides = {}
    state.title_edits = {}
    state.pending_actions = (state.pending_actions || []).filter((op) => op.type !== 'restore')
    state.last_sync_at = isoNow()
    state.last_sync_receipt = {
      receiptId: makeId('rcpt'),
      completedAt: isoNow(),
      mode: 'direct_rpc',
      action: 'safe_restore',
      applied: opsApplied.length + (toRestore.length - (rFailed.length - opsFailed.length)),
      unchanged: Math.max(0, activeForRestore.length - toRestore.length),
      conflicts: preservedManualEdits,
      failed: rFailed,
      verified: rFailed.length === 0,
    }
    await saveState(state)
    return {
      ok: rFailed.length === 0,
      mode: 'direct_rpc',
      message: `已执行排队的「安全还原」（还原 ${toRestore.length} 条，保护 ${preservedManualEdits.length} 条手工改名）`,
      dashboard: await buildDashboardPayload(),
    }
  }

  const freshItems = opsApplied.length > 0 ? await listViaRpc(state, true) : initialItems
  const activeItems = freshItems.filter((x) => !x.archived)
  const pal = state.palette

  const toUpdate = []
  for (const it of activeItems) {
    if (it.parseWarning) continue
    const cleanTitle = state.title_edits?.[it.id]?.clean_title || it.cleanTitle
    const { bucket } = resolveBucket({ ...it, cleanTitle }, state, PATHS.systemMarkers)
    const glyph = pal[bucket] || ''
    const targetTitle = formatColoredTitle(cleanTitle, glyph)
    if (targetTitle && it.annTitle !== targetTitle) {
      toUpdate.push({ it, targetTitle, glyph })
    }
  }

  const failed = [...opsFailed]
  let appliedCount = opsApplied.length

  if (toUpdate.length > 0) {
    const snapTs = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15)
    await atomicWriteJson(join(PATHS.backupDir, `snapshot-${snapTs}-ui-sync.json`), {
      captured_at: isoNow(),
      reason: 'ui-sync-v2',
      count: activeItems.length,
      conversations: activeItems,
    }).catch(() => {})

    await runPool(toUpdate.map(({ it, targetTitle, glyph }) => async () => {
      try {
        await callConversationRpc('UpdateConversation', {
          conversationId: it.id,
          annotations: { title: targetTitle },
        })
        state.last_applied_titles[it.id] = targetTitle
        state.applied_glyphs[it.id] = glyph
        delete state.title_edits[it.id]
        appliedCount++
      } catch (err) {
        failed.push({ id: it.shortId, error: String(err?.message || err) })
      }
    }), 6)
  }

  state.last_sync_at = isoNow()
  state.last_sync_receipt = {
    receiptId: makeId('rcpt'),
    completedAt: isoNow(),
    mode: 'direct_rpc',
    action: 'sync',
    applied: appliedCount,
    unchanged: activeItems.length - toUpdate.length,
    conflicts: [],
    failed,
    verified: failed.length === 0,
  }
  await saveState(state)

  const summaryMsg = customPrefix
    || (appliedCount > 0 ? `已核验同步 ${appliedCount} 项变更` : '全部任务色标已是最新状态')
  return {
    ok: failed.length === 0,
    mode: 'direct_rpc',
    message: failed.length > 0 ? `${summaryMsg}（${failed.length} 项失败）` : summaryMsg,
    dashboard: await buildDashboardPayload(),
  }
}

const server = new McpServer({
  name: 'sidebar-colors',
  version: SCHEMA_VERSION,
})

server.registerResource(
  'sidebar-colors-app',
  APP_URI,
  {
    title: '任务色标控制台',
    description: 'Antigravity 侧边栏任务颜色标签与批量整理工作台 v2.0',
    mimeType: 'text/html;profile=mcp-app',
    _meta: { ui: { prefersBorder: false } },
  },
  async () => {
    const html = await fs.readFile(PATHS.appHtmlPath, 'utf8')
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: 'text/html;profile=mcp-app',
          text: html,
          _meta: { ui: { prefersBorder: false } },
        },
      ],
    }
  },
)

server.registerTool(
  'sidebar_colors_open',
  {
    title: '打开任务色标控制台',
    description: '打开 Antigravity 侧边栏任务色标工作台 v2.0（支持 Shift 批量整理、50 步撤销、星标/行内改名/已归档恢复、预设配色、关键词自动规则与安全无损还原）。',
    inputSchema: {},
    _meta: ENTRYPOINT_META,
  },
  async () => {
    const payload = await buildDashboardPayload()
    const c = payload.counts
    return {
      content: [
        {
          type: 'text',
          text: `任务色标工作台 v${SCHEMA_VERSION} 已打开（模式：${payload.mode}，共 ${c.all} 条活跃 / ${c.archived} 条已归档：今日 ${c.today} · 置顶 ${c.pinned} · 进行中 ${c.active} · 常规 ${c.unpinned} · 完成 ${c.done} · 系统 ${c.system} · 无色 ${c.none} · 待同步 ${payload.pendingTotal}）。`,
        },
      ],
      structuredContent: payload,
    }
  },
)

server.registerTool(
  'sidebar_colors_get_state',
  {
    title: '获取任务色标状态',
    description: '拉取全部活跃与已归档任务、待同步差异与回执状态（仅 UI 内部调用）。',
    inputSchema: {},
    _meta: APP_ONLY_META,
  },
  async () => {
    const payload = await buildDashboardPayload()
    return {
      content: [{ type: 'text', text: `Loaded ${payload.counts.all} active, ${payload.counts.archived} archived.` }],
      structuredContent: payload,
    }
  },
)

server.registerTool(
  'sidebar_colors_mutate',
  {
    title: '执行单条或批量任务色标事务',
    description: '统一事务入口：支持批量设色、置顶、星标、行内重命名、标签编辑、归档/取消归档、预设切换、规则配置、安全还原与撤销（仅 UI 内部调用）。',
    inputSchema: {
      op: z.enum([
        'set_color',
        'set_pin',
        'set_star',
        'rename',
        'set_tags',
        'archive',
        'unarchive',
        'apply_preset',
        'update_config',
        'clear_today',
        'archive_done',
        'safe_restore',
        'undo',
        'discard_pending',
        'dismiss_notice',
        'check_update',
        'sync',
      ]),
      id: z.string().optional(),
      ids: z.array(z.string()).optional(),
      noticeScope: z.enum(['community', 'update', 'both']).optional(),
      dismissMode: z.enum(['today', 'skip_version']).optional(),
      skipVersion: z.string().optional(),
      colorKey: z.enum(['today', 'pinned', 'active', 'unpinned', 'done', 'system', 'none']).optional(),
      pinned: z.boolean().optional(),
      starred: z.boolean().optional(),
      unpin: z.boolean().optional(),
      newTitle: z.string().optional(),
      tags: z.array(z.string()).optional(),
      presetId: z.string().optional(),
      cleanRedundantNoneOverrides: z.boolean().optional(),
      palettePatch: z.record(z.string(), z.string()).optional(),
      labelsPatch: z.record(z.string(), z.string()).optional(),
      optionsPatch: z.object({
        pin_on_today: z.boolean().optional(),
        auto_tag_system: z.boolean().optional(),
      }).optional(),
      rules: z.array(z.object({
        id: z.string().optional(),
        enabled: z.boolean().optional(),
        match: z.string(),
        bucket: z.enum(['today', 'pinned', 'active', 'unpinned', 'done', 'system', 'none']),
        note: z.string().optional(),
      })).optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (args) => {
    const res = await handleMutate(args)
    return {
      content: [{ type: 'text', text: res.message || res.error || 'done' }],
      structuredContent: res,
    }
  },
)

const transport = new StdioServerTransport()
await server.connect(transport)
