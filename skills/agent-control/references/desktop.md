# 已有客户端控制：发现、发送、创建与核验

内容：Codex IPC / Cursor 原生服务与 Bridge / Claude inbox / OpenCode server与窗口 / 证据判定。
以下命令中的 ID、ref、PID、目录、server key 必须替换为本轮真实发现结果；示例不授权向任何旧会话发送。

## 重启前记录与重启后续接

- authorization: 本机用户已持续授权，为已授权的本机桌面 Agent 控制使用/启用必要 Bridge，必要时正常重启相应客户端，无需反复询问同一技术步骤。无特殊要求必须使用桌面版；先复用已有接口，不为有许可而重启。当前明确暂停、取消或禁止重启优先；本许可不扩大消息、任务、模型或项目授权，不包含 UI 操作、App 文件修改、常驻安装或外网接口。
- before: 先定位准确实例及进程出生身份，只读核对所有受此次重启影响的对话；保留原生 ID/ref、工具/形态、项目/目录、模型配置、运行/空闲/暂停/等待审批状态、未完步骤，以及已提交但未确认的消息/轮次 ID。能读原生状态就沿原状态，无法确认的字段标为 unknown；不能只记当前标签标题或进程 PID。
- checkpoint: 对正在执行的对话，在现有非 UI 通道可用时先通知重启原因与恢复安排，在自然边界核对必要续接点；保留原会话与任务。无法取得足以恢复的必要信息时先补齐，不盲目关闭；不能用重启绕过工具审批、用户暂停或强行中断不可恢复工作。
- storage: 优先复用已有原生历史与当前任务上下文，只保留恢复必需的最小信息；确需跨重启落盘时放既有任务状态位置或 ~/.local/state/assistant/agent-control/，不写共享助理源码/安装树、不复制完整对话、不另建长期发送账本。续接核实后及时清理本次临时恢复材料。
- restart: 简短告知用户受影响范围，再按已核实的启动方法正常退出/重启精确实例；不强杀、不按进程名批量结束、不切换工作区。核对退出与新进程身份，保留原项目、会话和固定模型。Bridge/调试开关按各工具实际能力和已授权范围处理，不从一个产品推广未核实参数。
- rediscover: 重启后重新 discover/list/probe，核对新 PID/出生时间、endpoint、鉴权与原会话 ID；不能复用失效 token、端口、旧 generation ref，不能新建同名会话替代恢复。原生自动恢复运行时先观察其状态，避免重复启动。
- reply: 向重启前受影响的每个原对话发送一次简洁的重启结果、实际运行状态与必要续接点，附统一七字段 Identity。此前运行中的任务沿原 ID 继续，并通过原生状态、消息/轮次读回确认已续接；此前空闲、暂停、等待审批或已完成的任务只同步状态，保留原边界，不重派旧任务、不自动批准。批量处理多个对话时逐个核对目标，不能把别的项目内容带入。
- uncertain: 已发送但结果未知的消息先按原 ID 核对落地与轮次，不盲目重发；失联、读取不支持或续接失败就保留最小恢复点并报告具体未恢复项，不能把 App 启动、socket 连通或消息 accepted 当成对话已恢复。对方无须为了状态通知另发空回执，不制造循环。

## Codex Desktop 与 CLI

默认优先已有 Codex 桌面。完整流程见 [桌面创建、命名、项目和持续交互](codex-desktop.md)：projects/list/create/register/probe/send/read/wait；无需 UI、CDP 或桌面重启。

- native: 已有任务默认 probe/read/send/wait 用原生 owner IPC；projects/list/create/register 使用 App Tools 原生 pipe。一次 App 原生 create_thread 使用已保存项目根创建、归属并提交首条，随后命名与列表读回；跨宿主使用由获准 Codex 宿主启动的鉴权本地接口，保留原生来源鉴权。不启动替代审核 worker。
- history: 只有显式 --scope history 才读取共享 SQLite 历史，或通过旧 ~/.codex/ipc/ipc.sock 私有 owner/steer/start 协议控制已有 owner。历史、App 可见列表、当前加载和 renderer 是不同证据；普通 ChatGPT/Dot 不套用本地 Codex 命名空间。
- lifecycle: managed App Server 的 thread/start 是持久线程，不因 broker 停止而删除。desktopRegistered 未核验应为未知；不把固定 false 当作桌面永远不可见。managed --title 通过原生 thread/name/set 设置；桌面归属仍需 register/readback。

## Cursor Desktop 原生服务

默认 provider cursor 使用 [原生桌面接入](cursor.md)：自动发现主进程，临时本机 Inspector 调用固定会话服务，支持 list/probe/create/read/send，按每条会话的原生 workspace 归属。Agents 窗口可管理多个项目，不把一个窗口当一个项目。显式 --allow-inspector，普通请求无需重启或实验 Bridge。

## Cursor Desktop Bridge

自动搜索 `$CURSOR_DESKTOP_BRIDGE_DIR/*.json`，默认 `~/.cursor/desktop-bridge/`。manifest 必须同用户普通文件、0600，protocolVersion=1、活 PID、64位十六进制 token、同用户 socket；socket path 与 token 只在内存用于 HTTP/UDS POST，请勿直接 cat manifest。

```bash
coop agents list --provider cursor --manifest '<manifest 文件>'
coop agents send --provider cursor \
  --manifest '<manifest 文件>' --thread '<exact ID>' --expect-title '<exact title>' \
  --message-file ./instruction.txt
```

多实例不自动选第一个；显式 manifest。listThreads 结果最多 200，缺失不等于会话不存在；仅 local 可发送，cloud 和 draft 拒绝。sendMessage 只发一次，保留 submitted/queued/not-sendable/unknown-thread/timeout/error 状态。该接口没承诺 transcript/create，这两个动作不杜撰。

只使用上面的普通发送，不传 --mode。当前封装在写入前拒绝显式 queue、steer、start：本机 Cursor 3.27.22 的普通 Bridge 提交会进入原生 queueMessageDefaultBehavior / queueManualSendBehavior 判断，实际排队或 steering 还受客户端设置、可用能力和运行状态影响。原生 force=true 会设置 ignoreQueuing / forceSubmit，绕过该判断，并可能进入 abortChatAndWaitForFinish / new_message_submitted 的中断路径；它不是可靠的不打断 steer，禁止用它模拟插入。旧映射已移除，不能沿用旧命令。需要保证不打断时等目标空闲再普通发送，不自行改用户排队设置。返回 queued/submitted 仍只代表接口状态，不证明模型已开始处理。完整选择表见 [发送模式](delivery-modes.md)。

### 显式开启与重启

- authorization: Bridge 与正常重启沿用上节持续授权，并必须执行重启前记录及重启后向原对话回复、续接的要求。Cursor 还已获准仅在 127.0.0.1 开启主进程调试，不推广为其他 App 的调试许可；调试命令与创建能力须按版本核验，不把授权写成已经通过的事实。

默认 setup-cursor 仍只展示变更计划；按上述授权需要桥接和普通重启时：

```bash
coop agents setup-cursor
coop agents setup-cursor --apply --restart
coop agents discover
```

只备份并更新 ItemTable 两个键：`cursor.desktopBridge.enabled`、`cursor/desktopBridgeUserEnabled`，值 true。备份是原键值 0600 JSON，位于同一 state 目录；**不复制巨大的整个 state.vscdb**。恢复时先读备份，在关闭 App 后以事务还原这两个键（原本缺失则 DELETE），不要覆盖其它状态。

macOS 默认数据库位于 `~/Library/Application Support/Cursor/User/globalStorage/state.vscdb`，自定义安装用 `--database`。重启只对唯一 Cursor 主进程发 SIGTERM，等待正常退出，不强杀；然后用 OS launch 命令带历史实测旗标：

```text
--glass
--enable-smoke-test-driver
--smoke-test-use-real-agent-http
--test-feature-flags=eyJkZXNrdG9wX2JyaWRnZSI6dHJ1ZX0=
```

最后一个是 `{"desktop_bridge":true}` 的 base64。它们是内部实验/测试旗标，会影响其它 gate，并非公开生产接口。设置持久，但下次普通启动是否启用取决于版本/flag；再次显式运行 setup/restart 可重建入口。**没安装登录自启/常驻服务，也没有改 App bundle。** 若用户要长期产品化应单独设计启动方式，而非在研究 Skill 中暗装 daemon。

Cursor `agent ls` 是 CLI 列表；与 Desktop listThreads 不同。`cursor desktop ls` 在 bridge 不存在时可能退回打开路径，不以此证明控制成功。

## Claude Code / Claude Desktop

```bash
coop agents list --provider claude
coop agents send \
  --ref '<live-inbox ref>' --message-file ./instruction.txt
```

发现流程是 `claude agents --json` → 活 PID → lsof 同机 Unix sockets → cc-socks 或 cc-socks-UID 下收件 socket。没有返回时报告没有可识别 receiver；不把 `~/.claude/projects` 的持久 JSONL 冒充活会话。

当前帧 newline JSON：type=user、from=agent-control、msg_id/uuid 随机、priority=next、message role=user/content=text、可选 session_id。只报告 transport-written-unconfirmed。对方仍可 hold/refuse 或遇到账号、额度、模型错误。环境启用 token 认证时当前适配器拒绝发送并要求核对该版本官方协议；不会忽略 token。Windows named pipe 未实现。

历史调查中 CLI inbox 的写入/触发成立，但额度错误妨碍模型回复；Desktop Code 账号初始化失败没有活 inbox，**不能写成 Desktop 已实测送达**。Desktop Chat、Code、Cowork 与 CLI 不是天然共同一份对话列表。新版本官方跨会话能力优先使用它的 ListAgents/SendMessage 等原生工具，仍按当前授权处理；它们不是通用外部 HTTP API。

## OpenCode：当前官方协议与真实桌面窗口

- target: 默认控制运行中的 OpenCode 桌面 App；`--scope history` 才只查询共享后端。桌面有图形界面，但控制全走本机接口，不点击、不模拟键鼠、不使用 Computer Use。后端历史不能证明桌面打开，不能还原所有对话的创建来源。
- protocol: 跟踪官方当前接口，直接替换旧实现；不自定义 V2 命名、版本分支或旧接口回退。官方文档称第二代体系为 V2，但实际路径是 `/api/*`。
- discovery: 官方客户端读取 `${XDG_STATE_HOME:-~/.local/state}/opencode/service.json`；本地开发通道可能使用 `service-local.json`。文件内含 pid、url、version、password。验证同用户、0600、loopback listener、`GET /api/info` 返回的 PID/版本与登记一致。密码仅在内存使用，不输出、不进入 ref。共享服务可能跨桌面与 CLI 使用，并在 App 退出后继续运行，不能只按父 PID 判断归属。
- multi_instance: 多服务选择 `--service-file`，多桌面选择 `--pid`，多窗口/服务器使用 `--window-id`、`--server-key`；优先沿 list 返回的 ref。重启后旧 PID/ref 失效，按原项目、服务和 session ID 重新发现，不试发或换会话。
- desktop_entry: `setup-opencode --apply` 把随发行构建的 GUI-only 插件登记到原生全局配置。插件通过官方 GUI host 的 sessions/tabs/servers 和已鉴权 SDK 操作桌面，不改 App bundle、不启用调试端口。原生主进程生命周期管理的 loopback 收件服务，随机 token 仅保存在当前用户私有状态目录；应用退出清理，重启生成新入口。
- setup_limits: 设置只修改原生 JSON 配置的 plugins 数组，保留其他字段；JSON 配置含注释或结构不合法时拒绝，不能覆盖成空配置。全局配置仍按 OpenCode 原生优先级合并，显式禁用插件时报告原因。

```bash
coop agents setup-opencode
coop agents setup-opencode --apply
coop agents discover
coop agents list --provider opencode
coop agents models --provider opencode --directory ~/projects/example
```

### 创建、项目与持续交互

- create: 用 list 返回的真实 main PID、windowId、serverKey 和 endpoint 创建。先通过原生 location.get 解析目录/项目，再 session.create，读回同一 ID、目录、projectID、标题，确认原生 project.list 中存在项目，然后 tabs.open 并读回真实窗口。`desktopRegistered` 仅在该窗口确认打开后为 true。
- project: `projectListed=true` 与 `projectListScope=native-server` 表示服务器持久项目目录；不冒充客户端的“最近使用/收藏”筛选状态。桌面 Tab、服务器会话、原生项目、客户端最近使用是不同证据。关掉临时 Tab 不删除持久项目和对话；重启后读回原 ID。
- partial: 后端创建后若 Tab 注册失败，保留返回 ID 与 partialFailure，不再次创建。用 register 续接原 ID；注册先核对目录/项目，重复注册复用 Tab。
- model: models 查询当前 location 的 `/api/model`，使用完整 provider/model；模型 ID 内可以含 `/`。variants 是数组。创建可固定 model/variant；发送显式参数先核对目录和精确目录项，忙碌会话禁止切换模型。

```bash
coop agents create --provider opencode \
  --pid MAIN_PID --window-id WINDOW_ID --server-key SERVER_KEY \
  --directory ~/projects/example --title 'Pair programming' \
  --model 'PROVIDER/MODEL' --variant high
coop agents send --ref 'EXACT_REF' --mode steer \
  --message-file ./instruction.txt
coop agents read --ref 'EXACT_REF' --limit 8
```

- delivery: `steer` 是默认发送方式，当前任务需要的交接合并后及时发送；`queue` 仅用于整轮结束后再执行的事项，长任务中几乎等于施工期间不执行。两者映射官方 prompt.delivery，不用取消当前工具模拟 steer。发送返回原生 messageID/inbox，accepted 是持久接收，实际消费与模型回复通过 read 核实。unknown/超时先读取原 ID 的 inbox/历史，不自动重发。
- read: 默认桌面 read 同时读取 HTTP 历史、持久 inbox 和真实 renderer 响应式数据；renderer 未加载某条消息时不能冒充“已同步”。HTTP 项目目录不是窗口证明。
- endpoints: `/api/info` 健康；`/api/session` 列出/创建；`/api/session/{id}` 详情；`/api/session/{id}/message` 分页消息；`/api/session/{id}/prompt` 提交 text/delivery；`/api/session/{id}/inbox` 未消费输入；`/api/session/{id}/model` 精确模型选择；`/api/model` 模型；`/api/project` 原生项目。按当前结构校验 JSON envelope，旧 URL 可能返回 200 HTML，不能当成功或空数据。

### 重启与恢复

```bash
coop agents setup-opencode --apply --restart
```

- restart: 授权范围内可重启。重启前从现有桌面入口记住窗口、Tab、对话与后台运行状态；正常退出 App，保留独立后台服务，不杀正在施工的模型。原生启动后重新发现 plugin 收件口和服务登记，核对原 Tab/session，沿原 ID 继续 read/send，不能另建对话替代恢复。首次安装或旧插件无法读取时，只读原生 SQLite 中的 tabs/recent 形成最小快照；由 OpenCode 自己恢复窗口，再比对原 ID。返回 snapshotSource 区分活窗口和持久快照，不读取其他业务资料、不修改数据库。
- sources: [官方服务发现](https://github.com/anomalyco/opencode/blob/v2.2.7/packages/client/src/service-probe.ts)、[会话协议](https://github.com/anomalyco/opencode/blob/v2.2.7/packages/protocol/src/groups/session.ts)、[桌面插件 API](https://github.com/anomalyco/opencode/blob/v2.2.7/packages/plugin/src/gui/host-apis.ts)。这些是核验版本的固定来源，运行按当前协议能力验证。

## 统一投递证据

依次记录（缺一层就写 unknown）：发现实例 → 同用户与PID/端口身份 → 接口接受 → 后端用户消息ID → 模型完成/错误 → 桌面缓存同ID → 目标窗口实际文本节点。一次204或socket写入只能证明前几层；账号/额度失败不否定 transport，同时不能被写成模型完成。

先前研究对 Cursor 与 OpenCode 得到了非 UI 送达及回复证据；它们是特定旧版本的依据，当前封装还需按当前版本验收。Skill 的fixture协议测试也不等价实机端到端发送。
