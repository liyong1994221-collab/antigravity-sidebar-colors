import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(HERE)

// Resolve esbuild & SDK from local node_modules first, fallback to workspace sibling during dev build
const candidateNodePaths = [
  join(ROOT, 'node_modules'),
  join(dirname(ROOT), 'designer-plugin', 'node_modules'),
].filter((p) => existsSync(p))

const esbuildEntry = candidateNodePaths
  .map((p) => join(p, 'esbuild', 'lib', 'main.js'))
  .find((p) => existsSync(p))

if (!esbuildEntry) {
  throw new Error(`esbuild not found in: ${candidateNodePaths.join(', ')}`)
}
const require = createRequire(import.meta.url)
const { build } = require(esbuildEntry)

// 1. Bundle UI JS (ESM singlefile)
const uiBundle = await build({
  entryPoints: [join(HERE, 'src', 'main.js')],
  bundle: true,
  write: false,
  format: 'esm',
  target: ['es2022'],
  minify: true,
  nodePaths: candidateNodePaths,
})

const jsCode = uiBundle.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>')
const cssCode = await readFile(join(HERE, 'src', 'styles.css'), 'utf8')
const logoSvg = await readFile(join(ROOT, 'assets', 'logo.svg'), 'utf8')
const xbMarkPath = join(ROOT, 'assets', 'xuanbai-mark-96.png')
const wechatQrPath = join(ROOT, 'assets', 'wechat-qr-260.png')
const xbMarkDataUri = existsSync(xbMarkPath)
  ? `data:image/png;base64,${(await readFile(xbMarkPath)).toString('base64')}`
  : ''
const wechatQrDataUri = existsSync(wechatQrPath)
  ? `data:image/png;base64,${(await readFile(wechatQrPath)).toString('base64')}`
  : ''

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>任务色标工作台 · 玄白工坊 Sidebar Colors v2.1</title>
<style>
${cssCode}
</style>
</head>
<body>
<script>window.__XUANBAI_ASSETS__=${JSON.stringify({ mark: xbMarkDataUri, qr: wechatQrDataUri })};</script>
<div class="app-shell">
  <header class="topbar">
    <div class="topbar-left">
      <span class="brand-mark" aria-hidden="true">${logoSvg}</span>
      <h1 class="topbar-title">任务色标</h1>
      <span id="totalCount" class="count-pill">—</span>
      <span id="statusPill" class="status-pill"><span class="sdot"></span><span class="status-text">连接中…</span></span>
    </div>
    <div class="topbar-right">
      <button class="btn primary" id="btnPrimarySync">写入侧边栏</button>
      <button class="btn icon-only" id="btnUndo" title="撤销 (Ctrl+Z)" disabled></button>
      <button class="btn icon-only" id="btnMore" title="更多操作与预设"></button>
    </div>
  </header>

  <div class="workspace">
    <aside id="leftRail" class="left-rail" aria-label="侧边栏分类导航"></aside>

    <section class="center-pane">
      <div id="compactFilters" class="compact-filters"></div>

      <div id="syncStrip" class="sync-strip">
        <span id="syncStripText" class="sync-strip-text"></span>
        <div class="sync-strip-actions">
          <button class="btn sm ghost" id="btnStripDiscard">清空队列</button>
          <button class="btn sm primary" id="btnStripAction">立即写入</button>
        </div>
      </div>

      <div class="subbar">
        <div class="search-box">
          <span id="searchIco" class="search-ico"></span>
          <input id="searchInput" class="search-input" type="text" placeholder="搜索标题、标签或 ID（按 /）" />
          <button id="searchClear" class="search-clear" title="清空搜索"></button>
        </div>
        <select id="sortSelect" class="field-select" aria-label="排序方式" style="height:28px;">
          <option value="bucket">按色标分组</option>
          <option value="recent">按最近更新</option>
        </select>
        <button id="btnSelectToggle" class="btn sm" title="多选 / 再点一次全选当前列表"></button>
      </div>

      <main id="taskList" class="list-scroll" aria-label="侧边栏任务列表">
        <div class="empty-state"><strong>正在读取侧边栏任务…</strong></div>
      </main>

      <div id="batchBar" class="batch-bar" role="region" aria-label="批量操作栏"></div>
    </section>

    <aside class="right-inspector" aria-label="变更预览与任务检视">
      <div class="insp-tabs">
        <button id="tabInspSync" class="insp-tab active">变更与回执</button>
        <button id="tabInspTask" class="insp-tab">任务检视</button>
      </div>
      <div id="inspBody" class="insp-body"></div>
    </aside>
  </div>
  <footer class="brand-footer" id="brandFooter">
    <div class="bf-left">
      <span class="xb-badge-wrap"><img id="bfLogo" alt="玄白工坊" /></span>
      <span class="bf-name">玄白工坊</span>
      <span class="bf-ver" id="bfVer">v2.1.0</span>
      <button class="bf-update-pill" id="bfUpdatePill" style="display:none"></button>
    </div>
    <div class="bf-right">
      <button class="bf-link-btn" id="bfOpenCommunity">交流群 · 微信</button>
      <button class="bf-link-btn" id="bfOpenSite">官网</button>
    </div>
  </footer>
</div>

<div id="popover" class="popover" role="menu"></div>

<div id="noticeBackdrop" class="modal-backdrop">
  <div class="notice-modal" role="dialog" aria-modal="true" aria-label="玄白工坊 · 更新与创作者交流群">
    <div class="nm-head">
      <div class="nm-brand">
        <span class="xb-badge-wrap lg"><img id="nmLogo" alt="玄白工坊" /></span>
        <div>
          <div class="nm-title">玄白工坊 · Xuanbai Studio</div>
          <div class="nm-sub">创意与科技，共创品牌体验</div>
        </div>
      </div>
      <button id="btnCloseNotice" class="btn sm icon-only ghost" aria-label="关闭"></button>
    </div>
    <div id="nmBody" class="nm-body"></div>
    <div class="nm-foot">
      <button id="btnCheckUpdate" class="btn sm ghost">检查更新</button>
      <div style="display:flex;gap:6px;align-items:center;">
        <button id="btnDismissToday" class="btn sm">今天免提醒</button>
        <button id="btnDismissOnce" class="btn sm primary">我知道了</button>
      </div>
    </div>
  </div>
</div>

<div id="drawerBackdrop" class="drawer-backdrop">
  <div class="drawer" role="dialog" aria-label="配色与自动规则设置">
    <div class="drawer-head">
      <h2>配色与自动规则</h2>
      <button id="btnCloseDrawer" class="btn sm icon-only ghost" aria-label="关闭"></button>
    </div>
    <div class="drawer-tabs">
      <button id="tabDrawerPalette" class="insp-tab active">色标与名称</button>
      <button id="tabDrawerRules" class="insp-tab">关键词自动规则</button>
    </div>
    <div id="drawerBody" class="drawer-body"></div>
    <div class="drawer-foot">
      <button id="btnCancelDrawer" class="btn">取消</button>
      <button id="btnSaveDrawer" class="btn primary">保存配置</button>
    </div>
  </div>
</div>

<div id="toast" class="toast" role="status" aria-live="polite"></div>

<script type="module">
${jsCode}
</script>
</body>
</html>
`

await mkdir(join(ROOT, 'dist'), { recursive: true })
await writeFile(join(ROOT, 'dist', 'app.html'), html, 'utf8')
console.log(`Built ${join(ROOT, 'dist', 'app.html')} (${Buffer.byteLength(html, 'utf8')} bytes)`)

// 2. Bundle standalone zero-dependency Node MCP Server -> dist/server.mjs
// CJS shim banner ensures dynamic require() inside bundled CJS deps works cleanly in ESM
const serverBundle = await build({
  entryPoints: [join(ROOT, 'src', 'mcp-server.mjs')],
  bundle: true,
  minify: true,
  legalComments: 'none',
  platform: 'node',
  format: 'esm',
  target: ['node18'],
  outfile: join(ROOT, 'dist', 'server.mjs'),
  nodePaths: candidateNodePaths,
  banner: {
    js: `import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);`,
  },
})

console.log(`Built ${join(ROOT, 'dist', 'server.mjs')} (standalone zero-dependency MCP server)`, serverBundle.warnings?.length || 0, 'warnings')
