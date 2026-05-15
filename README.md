# Mini Notes App

一个本地运行的最小 Anna 风格应用，用于演示以下闭环：

- 前端 UI bundle 通过 `AnnaAppRuntime.connect()` 接入 host API
- 笔记列表通过 Anna storage 持久化
- 点击 `Summarize` 后，前端通过 `anna.tools.invoke` 调用本地 Executa tool
- tool 通过 `stdin/stdout` 走 JSON-RPC 2.0 over stdio 返回规则总结

## 运行环境

- 本项目要求在 Linux 环境运行，推荐使用 WSL 2 或原生 Linux
- 不推荐直接在原生 Windows 环境运行 `anna-app dev`，因为本地 runtime、bridge 与 Python/uv 命令在 Linux / WSL 下更稳定
- README 中的命令默认按 WSL / Linux 环境编写，Python 命令统一使用 `python3`

## 项目结构

```text
.
├── app.json                       # App 基本元数据
├── manifest.json                  # Anna App manifest
├── bundle/                        # 由 Vite 构建生成的 static-spa
├── executas/
│   └── mini-notes/                # 本地 Executa tool（Python）
├── src/                           # React 前端源码
└── .trae/documents/               # PRD 与技术方案文档
```

## 安装依赖

### 前端与本地 harness 依赖

```bash
npm install
```

### Python tool 运行环境

本项目的 tool 使用 Python 3.10+。

可直接用系统 Python 运行，也可以用 `uv` 安装为本地命令：

```bash
cd executas/mini-notes
uv tool install . --reinstall
```

## 本地开发

### 1. 生成 Anna UI bundle

```bash
npm run build:bundle
```

构建结果会输出到 `bundle/`，对应 `manifest.json` 中的 `ui.bundle.entry = "index.html"`。

### 2. 启动 Anna 本地 harness

```bash
npm run dev
```

该命令会先执行 `npm run build:bundle`，再运行：

```bash
anna-app dev
```

启动后可在 Anna harness 中验证：

- 输入 note 后可保存并展示
- 点击 `Summarize` 后可在 RPC log 中看到 `tools.invoke`
- tool 返回规则总结文本

### 3. 严格校验 manifest

```bash
npm run validate
```

对应命令：

```bash
anna-app validate --strict
```

## 手动测试 Executa JSON-RPC

### 直接用 Python 运行

```bash
python3 executas/mini-notes/mini_notes_executa/main.py
```

启动后向标准输入发送：

```json
{"jsonrpc":"2.0","id":1,"method":"describe"}
{"jsonrpc":"2.0","id":2,"method":"invoke","params":{"tool":"summarize_notes","arguments":{"notes":[{"id":"note-1","content":"修复登录 bug","createdAt":"2026-05-15T10:00:00.000Z"},{"id":"note-2","content":"准备 workshop 提纲","createdAt":"2026-05-15T10:10:00.000Z"}]}}}
```

### 用管道做一次性验证

```bash
echo "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"describe\"}" | python3 executas/mini-notes/mini_notes_executa/main.py
```

```bash
echo "{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"invoke\",\"params\":{\"tool\":\"summarize_notes\",\"arguments\":{\"notes\":[{\"id\":\"note-1\",\"content\":\"修复登录 bug\",\"createdAt\":\"2026-05-15T10:00:00.000Z\"}]}}}" | python3 executas/mini-notes/mini_notes_executa/main.py
```

### 使用测试命令

```bash
npm test
```

该命令会执行：

- `npm run check`
- Python `unittest`，验证总结规则逻辑


## `bundle` / `manifest` / `executas` 的关系

- `src/` 是前端源码，经过 `npm run build:bundle` 后输出到 `bundle/`
- `bundle/` 是 Anna UI Runtime 实际加载的静态页面资源
- `manifest.json` 定义 App 需要哪些能力，包括 UI bundle 入口、视图尺寸、以及允许调用的 host API
- `executas/mini-notes/` 是本地 tool，负责实现 `describe` 与 `invoke`
- 当前端在 Anna 环境中执行 `anna.tools.invoke({ tool_id, method, args })` 时，host 会把请求转发给 `executas` 里的本地进程

## 关键实现说明

- 前端连接：`src/hooks/useAnnaBridge.ts`
- 页面主逻辑：`src/pages/Home.tsx`
- 前端规则 fallback：`src/utils/summary.ts`
- Python tool：`executas/mini-notes/mini_notes_executa/main.py`
- manifest：`manifest.json`

## 备注

- `tool_id` 使用本地占位值 `tool-local-mini-notes-summary`，并在 `manifest.json`、前端调用常量、tool `describe.name`、`pyproject.toml` script 名中保持一致
- `Summarize` 在 Anna harness 中通过 `anna.tools.invoke` 调用本地 Executa tool
