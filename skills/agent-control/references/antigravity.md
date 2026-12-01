# Antigravity Desktop / agy CLI

## 能力边界

| 入口 | 已实现范围 |
| --- | --- |
| `--provider antigravity` | 现有 Desktop 自动发现、list/probe/create/send/read，标题和目录读回 |
| 再加 `--scope desktop-open --allow-inspector` | 同一 Electron 主进程的真实 renderer contexts、router、渲染文本；临时 Inspector 用完关闭 |
| `--provider agy`，无 registry | 自己 namespace 的存储历史 list/read/probe；不是活接收器 |
| `serve --profile agy`，再传 registry | 同一个原生 CLI 的 stream-json 多轮收件、create/list/send/read/stop；可显式新进程恢复 |
| 任意非托管既有 agy TUI | 没有验证自动取得 CSRF 的 rendezvous，不承诺 attach |

当前本机协议核验为 macOS Desktop 2.34.0；agy 的独立验收基线仍为 1.4.3。按当前安装包与官方现行接口适配，不为旧 argv 凭证维护兼容分支。Desktop 私有协议、SQLite schema、React 状态随版本变化可能失效；不把 CLI 或 API 模拟结果当桌面验收。Desktop 发现暂未适配 Linux/Windows。

## Desktop 认证状态与恢复

- current_contract: Desktop 2.34.0 主进程把原生会话服务 CSRF 放入自己启动的 language_server 子进程环境，Host Bridge 凭证另走 stdin。只使用 ANTIGRAVITY_SERVER_CSRF_TOKEN；Host Bridge 只实现更新，不是聊天收件口。连接无需更改 App、登录账户、后端认证检查或客户端启动参数。
- authorization: 用户已授权本机跨进程 Desktop 控制时，程序可自动复用精确目标实例的本机原生认证，无需为每次连接再问；授权不扩展到其他账户、远程主机或凭证导出。只读所选后端 PID 的环境，最大 1MiB、2 秒硬截止，凭证仅留内存，原始环境不输出、不保存，取得后清零命令输出 buffer；不读 OAuth/keyring，不借另一实例或 Host Bridge token。
- discovery: discover 不读取私有环境，先核同用户、打包 executable、真实 Electron parent、出生身份、同 PID listener 和 main.log HTTPS URL，返回 authentication=not-checked、controllable=unverified。实际连接前后再次核对同一父子身份与 endpoint，随后取得凭证并钉住该 listener 证书。进程出现、凭证可读、RPC 接收和模型执行是不同证据。
- failures: 零实例、指定 PID 已失效、多实例歧义、认证缺失分别报错。native-auth-unavailable 在任何会话写入前拒绝，delivery=not-sent；保留原 ID、项目和模型。网络写入后超时/断线保留 unknown，查原记录，不自动重发、换模型、转 agy 或再建同名替身。
- creation: StartCascade 只创建一次，UpdateConversationAnnotations 后读取同一 ID 摘要；titleConfirmed、projectConfirmed、readback 说明实际结果。initialDelivery=not-sent 表示没有提交首条推理，创建后须显式 send。标题、项目、打开或读回失败保留原 ID 和部分结果，不重复 create。
- independence: agent-control 直接维护自己的原生发现、认证与会话能力，不依赖外部工具的实例、收件、注册或策略配置，独立验收。
- verified: macOS Desktop 2.34.0 已实测发现、空创建、标题与工作区目录读回、同 ID 多轮发送与历史记忆，以及 register 打开原 ID。加载专用会话后再次发送，未刷新或重新选择，后端与真实 renderer 缓存的回复和 messageId 一致，实际用户文本与助手文本节点均出现。全程无 UI 输入、无 App 重启、无常驻桥接；每次临时 Inspector 关闭后核对 listener 已消失。此证据不等于测试过用户重启，重启后仍须重新发现 PID/端点并沿原 ID 续接。

## 将工作交给 Codex

- handoff: Antigravity 可以通过已经接通的本机管理入口直接创建 Codex 桌面对话；用户只指定 Codex 接手时，按[直接交接给 Codex](codex-desktop.md#直接交接给-codex)发送任务、目录和必要进度。这里的 Antigravity create 是新建 Antigravity 对话，交给 Codex 使用目标 provider codex。

## 桌面使用

默认 `list` 合并已加载轨迹和原生会话目录，按原生 ID 去重；独立存在于目录的会话以 `stored-history` 标注。`probe` 保持只读，按精确 ID 读取历史会话的标题及原生状态（`receiver:false`）。对已存在于原生会话目录中的 `stored-history` 会话，`read` 与 `send` 会在发送前先核对 `GetConversation`，再调用原生 `LoadTrajectory`（`{ cascadeId }`）按需将历史轨迹加载进当前后端内存并重新经 `GetAllCascadeTrajectories` 读回确认；若加载后仍无活轨迹，则在写入前拒绝并返回 `trajectory-not-loaded`（`delivery=not-sent`）。若需要将其同时登记打开到当前桌面窗口，仍可使用已获准的 `register --scope desktop-open --allow-inspector`；不建替身，不把这类会话报成无法定位。`desktop-open` 仍表示已核实窗口登记。

```bash
coop agents discover
coop agents list --provider antigravity
coop agents probe --ref '<list ref>'
coop agents read --ref '<list ref>' --after 0 --limit 100
coop agents create --provider antigravity --directory ~/projects/example --title 'IPC test'
# 将已经创建的原 ID 打开到当前桌面；不再创建、不发送首条：
coop agents register --provider antigravity --thread '<existing id>' \
  --directory ~/projects/example --scope desktop-open --allow-inspector
```

多实例用 `--pid` 选择真实 backend/main；ref 绑定 PID、创建时间、endpoint、会话 ID，重启后重新发现。read.nextAfter 非空时继续取下一页，不宣称第一页就是完整历史。后端创建会话能自然更新桌面侧栏；这与“当前窗口打开”不同。

需要把新会话注册到当前窗口时，create 加 `--scope desktop-open --allow-inspector`。只调用已经运行的 TanStack router.navigate；没有鼠标键盘、DOM 修改、伪造事件或 Page.navigate/reload。通过临时本机主进程 Inspector 调用同一 renderer 的原生路由；需要 --allow-inspector。先验证 SIGUSR1 已被捕获及端口未被其他进程占用，核 PID/UID/出生身份，结束关闭本次开启的 Inspector 并读回确认；不重启 App、不修改 App 文件，既有用户 debugger 不关闭。创建成功但标题/打开失败会保留已创建 ID 和部分完成说明；先 probe/read 该 ID，不再次 create。

```bash
coop agents probe --ref '<ref>' --allow-inspector
coop agents send --ref '<ref>' --message-file ./instruction.txt
# 新会话没有已存模型时，读取 probe.renderer 中这个 ID 的 model 值：
coop agents send --ref '<ref>' --model '<actual enum number>' --message-file ./instruction.txt
```

send 默认继承最近 userConfig，保留模型与权限策略。无配置时报 model-required，发送前停止。也可经授权加 `--allow-inspector` 读取该已加载会话当前选中模型。模型须用实际 protobuf enum 名称或正数，不硬编码另一台机器的值、不按显示名猜。`--no-tools` 显式禁止本次 planner 调工具，适合测试；默认不覆盖工具策略。省略发送模式默认 steer，与显式 `--mode steer` 一样使用 MESSAGE_DELIVERY_STRATEGY_NEXT_INVOCATION，在下一次模型调用前送入，不取消当前工具；需要等整轮结束再处理时才显式 `--mode queue` 采用 WHEN_IDLE。结对长任务中的派工、交回结果、解阻及必要协调，只要对当前工作有用，合并后用 steer 在本轮接收，不限紧急情况；纯进度先合并，queue 只用于明确留到当前整轮结束后的事项：长任务中它几乎相当于“施工期间不执行”，不能用来承载施工中的交接或作为降频手段。遵循 [消息合并与忙碌处理](../../pair-programming/references/communication.md#合并消息与接收方忙碌时的处理)。已有 accepted/unknown 消息不能因更新默认值再发一次；本更改不承诺提升或清空旧队列，旧消息先沿原记录核实。该枚举已在本机 Desktop 2.28.2 后端核对。

HTTP 200 的 accepted 只证明提交。继续 read 用户步骤、助手回复、错误、idle/status。超时/断线为 unknown，不自动重试或换通道再发；服务端失败也可能已创建/写入，先查目标。

## 后台程序的独立计时

等待重要的协作结果时设置明确的可控截止。后台任务的结束通知可作为早到的信号；预计时间内未通知时用宿主支持的有界等待或定时机制回到原会话检查。只有新结果或需要接手续做时才通知搭档。

## 桌面同步与发现机制

```bash
coop agents list --provider antigravity --scope desktop-open --allow-inspector
coop agents read --ref '<desktop-open ref>' --marker '<unique marker>' --allow-inspector
```

核对四层：接口接收；后端 conversationId/trajectoryId/user step/assistant messageId/回复；真实客户端缓存同一对象；实际用户卡片和助手 markdown 文本节点。先加载测试会话再发送，发送后不刷新或再次选择来强迫读历史。当前实现枚举已挂载 contexts，不声称涵盖所有卸载标签、侧栏或关闭历史。窗口是 CDP target/windowId；同一 ID 出现多个窗口时拒绝模糊操作。

发现精确匹配打包 language_server executable 和 Electron parent，同用户、`--app_data_dir antigravity`、同 PID lsof listener、main.log 实际 Local URL。discover 不读取 CSRF，实际连接按上述范围取用；ref/输出不含 token、原始 argv 或环境。不扫任意端口、不读 OAuth keyring。更新 Host Bridge 只用于更新，不是聊天接口。RPC 与渲染读取始终绑定同一 Desktop 主进程及后端。

RPC 使用 exa.language_server_pb.LanguageServerService 的 StartCascade、GetAllCascadeTrajectories、LoadTrajectory、GetTrajectoryTurns、GetCascadeTrajectorySteps、SendUserCascadeMessage 等。read从--after水位以CLIENT_TRAJECTORY_VERBOSITY_PROD_UI加disableRehydration读取步骤，不先下载完整GetCascadeTrajectory；probe只读摘要；send在未加载轨迹时先经LoadTrajectory按需加载并读回摘要，随后优先用GetTrajectoryTurns单点读取lastUserInputStepIndex轮次的userConfig（避免长轮次全量步骤超限），若上一轮为RPC输入无userConfig则回退读取最近16步PROD_UI尾部的userConfig或generatorModel。当前原生步骤接口只核实了stepOffset，--limit限制输出，不宣称限制后端传输；单次响应有8MiB硬上界，超限明确返回response-too-large（delivery=not-sent），不伪装成后端不可达、不回退全历史或重放发送。每次请求重新核对 PID 身份与监听。先无凭据取得该已验证 loopback listener 的证书，随后认证连接信任并钉住该证书；不改全局信任、不走代理、不跟重定向。这不防御已经控制同一用户账号的恶意进程。

renderer 通过已验证主进程的 webContents 原生 API 读取，只接受匹配该后端 URL 的真实窗口；输出安全模型值、缓存步骤和 marker 文本，不导出 auth/config token。仅显式 create/open 可调用语义路由；普通 read/probe/list 不导航。Inspector 只在请求期间使用，不启动常驻服务。

## agy 活收件与恢复

```bash
# 保持前台运行。serve 内部进入 controlled-run，不要再套一层。
coop agents serve --profile agy --cwd ~/projects/example --ttl 3600
# 在另一个进程使用 ready.registry：
coop agents create --provider agy --registry '<registry>'
coop agents list --provider agy --registry '<registry>'
coop agents send --ref '<managed ref>' --message-file ./instruction.txt
coop agents read --provider agy --registry '<registry>' --after 0
coop agents stop --provider agy --registry '<registry>'
```

原生启动 init.conversation_id 是真实 ID，create 注册这个会话，不伪造 ID。每条 stream 仅一个会话，另一个会话需新 broker。send 返回 submitted-to-managed-worker；read.operations 的 native-result/result.status 才是本轮结果。及时按事件 cursor 收集有界环，CLI 内部 stdout 是 NDJSON，不是 ACP/JSON-RPC。权限不自动批准；官方流不接受 control_request/control_response，因此 respond 报 unsupported。未知 turn 结果会阻止后续输入，晚到 result 仍可读取。

恢复指定历史先避免并发写同一会话，再显式启动新进程：

```bash
coop agents serve --profile agy --cwd ~/projects/example \
  --argv-json '["agy","--conversation","<id>","--input-format","stream-json","--output-format","stream-json"]'
coop agents create --provider agy --registry '<new registry>' --thread '<id>'
```

create 校验 native init ID 必须与指定 ID 相同。它不接管原 TUI。任意既有 TUI 的本地服务已观察到 CSRF 鉴权，但尚未发现自动取得凭据的公开入口；不把存储列表、stdin broker 或恢复历史冒充原生 attach。

## 安装、存储与身份

agy 独立安装到 `~/.local/bin/agy`。本机 Desktop 2.24.0 包含 language_server，没有内置 agy CLI。独立版本/进程共享部分核心引擎、设置与登录体系，不代表实时共享会话。

| 内容 | Desktop | agy CLI |
| --- | --- | --- |
| 数据根 | `~/.gemini/antigravity/` | `~/.gemini/antigravity-cli/` |
| 摘要索引 | conversation_summaries.db | conversation_summaries.db，可能缓存 desktop 镜像 |
| 本版正文 | conversations/ID.db，steps 等表及 protobuf payload | 相同布局，独立 namespace |
| 日志 | `~/Library/Logs/Antigravity/` | 数据根的 log/，根下 cli.log 可能链接最新日志 |
| 界面状态 | `~/Library/Application Support/Antigravity/` | CLI 自己的 cache/settings |
| 配置 | `~/.gemini/config/config.json` | 共同设置外另有数据根 settings.json |

```bash
coop agents list --provider agy
coop agents read --provider agy --thread '<id>' --after 0 --limit 100
```

CLI list 精确过滤 app_data_dir=antigravity-cli，排除导入选择器缓存的 desktop 镜像；不据目录名判断全部记录归属。read 在正常 WAL 可见的只读事务中校验 trajectory_meta.cascade_id，再解码已验证用户/助手文本及 messageId。非聊天步骤保留 index/type/status，说明二进制省略，不冒充完整工具轨迹或活模型状态。

## 共享规则与 Skill 接入

官方文档区分项目 `.agents` 与原生全局目录；不要假定主目录的 `~/.AGENTS.md`、`~/.agents/AGENTS.md` 或 `~/.agents/skills` 自动获得全局效力。

| 内容 | 全局原生入口 |
| --- | --- |
| App / IDE Skill | `~/.gemini/config/skills/<name>/SKILL.md` |
| agy CLI Skill | `~/.gemini/antigravity-cli/skills/<name>/SKILL.md` |
| 两端共享总规则 | `~/.gemini/AGENTS.md`；亦支持 `GEMINI.md` 和官方列出的其他位置 |

安装后使用 `coop agents install` 检查目录，用 `coop agents install --apply` 登记协作 Skill。已存在的不同指向会报告冲突并保留。需要额外的加载提示时，按实际使用的 App 或 CLI 入口配置，保留其他规则和用户已有设置。

分别核对文件可读、客户端发现、会话实际读取。运行中的会话在自然边界重读。如原生入口随升级改变，按 [自维护](../../coop-maintenance/SKILL.md) 查当前帮助和安装布局，再更新登记。

依据：[规则与原生包含](https://www.antigravity.google/docs/rules/)、[各端 Skill 目录](https://www.antigravity.google/docs/skills/)。当前接入路径以官方说明和本机版本核验为准；更新产品后如发现差异如实记录。

## Rules、AGENTS.md 与 Skill 如何生效

以下是 2026-10-21 核对的官方入口，规则文件与技能目录分别处理：

| 路径 | 用途与范围 |
| --- | --- |
| `~/.AGENTS.md` | 这个带前导点的家目录文件不是官方列出的默认全局规则入口；不要与 `~/AGENTS.md` 混淆 |
| `~/.agents/AGENTS.md`、`~/.agents/skills/` | 本机共享助理入口；不能仅因其它工具支持就假定 Antigravity/agy 将它们视作全局入口 |
| 工作区的 `AGENTS.md`、`GEMINI.md`、`.agents/AGENTS.md`、`.agents/rules/` | 项目/目录规则；读取范围与 workspace 边界相关，不能据此推断任意家目录规则都会自动继承 |
| 工作区的 `.agents/skills/` | App 与 CLI 的项目级 Skill 入口 |
| `~/.gemini/AGENTS.md`、`~/.gemini/GEMINI.md` | 两端原生全局规则入口 |
| `~/.gemini/config/AGENTS.md`、`~/.gemini/config/GEMINI.md` | 官方共同规则说明中列出的全局独立文件入口 |
| `~/.gemini/config/rules/` | 原生模块化全局规则；需要有效 trigger frontmatter |
| `~/.gemini/antigravity-cli/rules/` | CLI 额外的全局模块规则目录 |
| `~/.gemini/config/skills/agent-control` | App 的本技能全局安装链接 |
| `~/.gemini/antigravity-cli/skills/agent-control` | CLI 的本技能全局安装链接 |

这些“默认没有列出”的路径并不代表程序永远不能读取：工作区恰好覆盖家目录、规则显式引用或配置继承时可能读到。准确说法是不能把共享助理目录当作两端自动约定的全局别名。

安装本技能不需要移动共享目录或复制全套助理规则，执行：

```bash
coop agents install
coop agents install --apply
```

第一条显示计划/冲突，第二条维护 canonical Skill 的链接，包括上表两个原生全局技能入口。遇到已有不同目录/链接会停止，不覆盖用户配置。这样源文件更新后各入口读取同一版本；正在执行的对话仍需在自然边界刷新或重新读取。

如果另外需要在原生全局规则中提醒使用本技能，可以在已经获准维护的 AGENTS.md 中保留原内容、添加简短路由，按场景指向 `~/.agents/skills/agent-control/SKILL.md`。这与安装技能是两件事；`coop agents install` 登记协作 Skill，不写全局 AGENTS.md、不复制私有账号规则。需要同步全部共享 Skill 与规则桥接时，使用上文“共享规则与 Skill 接入”的 `coop agents install`，不要混淆两个安装器。

## 安装、发现、读入和采用分别验证

1. **安装**：两个 native 路径能解析到 canonical，SKILL.md 与 references 可读；这是文件系统证据。
2. **发现**：实际客户端的技能注册/列举结果包含 agent-control，且路径正确；仅发现其它同名工作区技能不算全局链接成功。
3. **读入**：实际执行记录证明读取了更新后的 SKILL.md/target-resolution.md，或原生 Skill 展开内容含新规则。CLI 文档支持将 Skill 转为斜杠命令；使用安装版本实际支持的刷新/重新加载方式，不猜通用 reload 命令。
4. **采用**：在专用测试会话给出工具/标题冲突、已有上下文和真实歧义等场景，接收 Agent 明确应用工具优先、形态/实例核对、先查找和歧义才问规则。接口接受或回复一个固定 OK 不能单独替代采用确认。

agy 的 headless `/agent-control` 可原生展开本技能正文，但读取 references 或执行脚本仍受原生权限限制。本机验收中，额外 read_file 被拒绝时虽然进程退出码为 0、result.status 为 SUCCESS，response 仍为空并带 denied_actions；不能据此宣称完成。继续使用已展开正文可以验证本节规则采用，但不能替代被拒绝的文件读取。需要进一步操作时按用户既有授权处理精确权限，不使用危险跳过权限或换工具绕过拒绝。

通知只发给当前授权且相关的会话，保留任务进度和暂停状态，不向所有历史对话广播。没有采用回复或执行证据就保留待确认，不反复刷消息。磁盘入口、客户端发现和模型是否主动触发 Skill 各自报告，不承诺每个模型每轮都会自动调用。

依据：[CLI 官方仓库](https://github.com/google-antigravity/antigravity-cli)、[Headless 协议](https://www.antigravity.google/docs/cli/headless/)、[导入/恢复](https://www.antigravity.google/docs/cli/commands/resume/)、[Rules 入口](https://www.antigravity.google/docs/rules/)、[Skills 入口](https://www.antigravity.google/docs/skills/)。私有 Desktop RPC、renderer 和 SQLite 机制依据本机源码及实机结果，不是官方稳定接口承诺。
