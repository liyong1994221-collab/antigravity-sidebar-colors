<p align="center">
  <img src="assets/icon-512.png" width="96" height="96" alt="Sidebar Colors Logo" />
</p>

<h1 align="center">Antigravity Sidebar Colors v2.1 · 任务色标工作台</h1>

<p align="center">
  <strong>由 玄白工坊（Xuanbai Studio）出品 · 创意与科技，共创品牌体验</strong><br/>
  Google Antigravity 原生侧边栏任务色标、批量分诊、50 步撤销与安全无损还原工作台（MCP App SEP-1865）
</p>

---

## 核心特性

- **6 套高定图标风格 + 任意自定义符号**：宝石棱面（`♦️ 💎 🔸 ❇️ ▫️`）、极简星曜（`✦ ◈ ◐ ✓ ◦`）、现代微徽章（`🔥 🧭 ⚡ ✅ ⚙️`）、瑞士棱晶（`🔺 💠 🔶 🔹 ▫️`）、经典圆点与建筑方块，默认「常规任务留白降噪」。
- **双断点原生工作台**：
  - 右侧边栏 (`aux_pane`, 340–480px)：44px 紧凑单行 + 浮层选色微面板 + 一键写入并回读核验；
  - 左侧全屏 (`global`, ≥880px)：左分类预设栏 + 中间任务列表 + 右侧实时变更预览/任务检视器三栏布局。
- **Shift 批量整理 + 50 步原子撤销 (`Ctrl+Z`)**：多选/Shift 连选，2 次点击完成几十条任务的批量调色、置顶、星标或归档。
- **原生能力闭环**：双击行内重命名、星标 (`⭐`)、原生标签 (`#tag`)、已归档抽屉一键取消归档、确定性关键词自动规则。
- **安全条件还原与防丢保护**：结构化 `.pbtxt` 解析 + Token 归属锁与 5s 心跳续租 + 仅移除插件写入过的前缀，绝不覆盖你在原生侧边栏手工修改过的标题。
- **自动更新提醒与创作者交流群**：内置非阻塞 GitHub Releases 更新检查，新版发布自动弹窗通知；支持「今天免提醒」（按本地自然日次日自动复位）与「跳过此版本」。

## 快速安装（Google Antigravity 插件）

1. 将本仓库下载或克隆到 `~/.gemini/config/plugins/sidebar-colors/`；
2. 复制 `mcp_config.example.json` 为 `mcp_config.json`（默认零依赖直跑 `dist/server.mjs`，仅需 Node.js 18+）：

```json
{
  "mcpServers": {
    "sidebar-colors": {
      "command": "node",
      "args": ["${PLUGIN_ROOT}/dist/server.mjs", "--data-dir=${PLUGIN_DATA}"]
    }
  }
}
```

3. 刷新 MCP Servers 后，即可在左侧栏或右侧 `+` 菜单直接打开 **「任务色标」**。

## 玄白工坊 · 官方交流群与联系

<table>
  <tr>
    <td width="160" align="center">
      <img src="assets/wechat-qr-260.png" width="144" height="144" alt="玄白工坊官方联系微信二维码" />
    </td>
    <td>
      <img src="assets/xuanbai-mark-96.png" width="28" height="28" align="absmiddle" alt="玄白工坊 Logo" /> <strong>玄白工坊（Xuanbai Studio）</strong><br/><br/>
      微信扫码或搜索微信号 <code>xuanbai_slide</code>，备注 <strong>【任务色标】</strong> 即可加入创作者交流群，第一时间获取新图标包、版本更新与开源工具生态。<br/><br/>
      - 官网主页：<a href="https://xuanbaislide.com">https://xuanbaislide.com</a><br/>
      - 通用离线分诊技能（WorkBuddy / SkillHub / 百宝箱 / Claude Code）：<a href="https://github.com/liyong1994221-collab/xuanbai-workspace-triage">xuanbai-workspace-triage</a>
    </td>
  </tr>
</table>

## 开发与测试

```bash
npm run build   # 编译 dist/app.html + 零依赖单文件 dist/server.mjs
npm test        # 运行核心解析、安全还原、跨天提醒与零泄露测试
```

## License

MIT © Xuanbai Studio（玄白工坊）
