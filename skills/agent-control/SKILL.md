---
name: agent-control
description: 仅在本机、不用 UI 控制 AI 编程工具：查找已有对话、定向发指令、换工具接手、创建恢复、各安装版本的桌面/CLI/Web/协议启动方法、IPC/ACP/RPC；查询模型目录、上下文、思考档位、账户额度与刷新时间，或在授权内选择参数。所有跨 AI 对话消息使用统一七字段 Identity。覆盖 Codex、Cursor、Claude Code、OpenCode、Antigravity、agy、CommandCode（Command Code）、Pi、Kimi 桌面 Work 与 Web、DeepSeek Harness/DSH 桌面与 Web、Copilot、Gemini、Qwen、Goose；不涉及任何云端 Cloud Agent 或远程主机 Agent 控制。适配失效时按自维护流程恢复协作。仅提产品名或普通项目修改不触发。
---

# Skill

- purpose: 通过原生接口定位和控制本机 AI 编程工具；准确查询模型、上下文、思考档位与账户限额，分开原生能力、封装和实际采用证据。
- trigger: 用户要求会话发现/投递/恢复、把任务转给另一工具接手、无 UI 控制，或模型目录、上下文、思考强度、额度/重置时间查询及授权参数选择；普通项目修改不触发。
- boundary: 优先使用当前工作所在的本机原生会话。桌面是常见入口，有明确目标时尊重用户选择。遇到版本差异，按真实能力和现有授权选择替代路径，保留原会话和任务条件；需要切换形态时明确说明。只读查询不触发推理。历史和活收件器分别验证。
- workgroup: 多成员任务的分工和角色读取 [workgroup](../workgroup/SKILL.md)。本 Skill 负责原生控制；每个参与者绑定具体工具形态、活进程出生身份/receiver 与固定 session ID。一个进程可含多个会话，工具名/标题不是地址；拉起/创建是获准组建步骤，普通发送不因离线自动创建替身。所有消息沿既有统一 Identity 与发送模式，不新增一套工作组传输。
- target_selection: 调用 AI 负责选对会话，沿原生最新显示标题、工具形态、项目/目录和 ID 识别，不用相似名称、历史首条消息或旧映射猜对象。接口只提供准确信息及明确参数的机械核对，不判断用户意图、不强制逐消息询问用户。Codex 的 title/savedTitle、可选 --expect-title/--directory 和未加载原 ID 的原生接线见 [桌面接入](references/codex-desktop.md)；其他适配按实际能力，不支持的检查不能声称已执行。

## 独立实现与当前版本

- independence: 统一命令直接使用目标工具的本机原生接口和本项目适配。适配失效时可用用户授权且相符的其他本机入口。先查实际送达情况，再决定是否补发和交接。
- versions: 原生能力随客户端版本变化。先依据当前实例、原生帮助与实际响应择路，必要时读 [自维护](../coop-maintenance/SKILL.md)；优先完成本次获准协作，再修适配、重装及读回同一会话。
- creation: “AI 自己创建”允许任意本机调用方调用已实现的 create，不由发送者的工具名决定权限。先选择目标工具/形态/实例/项目，再按该适配创建与读回；各工具的支持和缺口见 [能力目录](references/capabilities.md)。Codex Desktop 的 create 已提交首条，其他适配按其 initialDelivery/实际协议决定是否再 send；不能统一盲发两遍。未支持的工具明确报缺口，不用 CLI 子进程冒充桌面对话。
- handoff: 用户要求停止并转给另一工具接手，立即停下原业务；已指定接收对话就直发，只指定工具且没有明确接手对话时，由当前助手直接创建该工具的独立桌面对话，首条就是交接，不先找另一个助手代建。正文只带任务、工作目录、当前进度和继续所需的决定；原日志路径复用 Identity。Codex 跨工具按[直接交接](references/codex-desktop.md#直接交接给-codex)先确认一个可用的创建入口，再发一次、读回一次。
- start_work: 实际组建按 [创建到开工流程](../workgroup/references/provisioning.md#从创建到开工连续推进)：支持空创建就先按必要实例/项目和原 ID 去重建好，再完成首次推理必需配置并立即投递真实任务；不以完整能力/模型目录普查、回执或实际运行字段作为空创建前提。unsupported 一次明确缺口，不反复调用或把业务接入扩成全盘反向工程；配置未满足不能伪装匹配，已提交首条不重发。

## 仅限本机

- independent_sessions: 所有任务：绝对禁止创建、调用或委派子智能体，包括内置委派、隐藏 worker 及通过脚本或其他对话间接启动。需要 AI 协作时只使用同工具或其他本机 AI 工具的独立关联对话，须有真实原生 ID、可查历史和续接入口；创建持久对话不等于使用子智能体。不能把一次性无会话 worker 改名为关联对话绕过；不支持独立对话时自己完成，不自动降级为子智能体。普通命令、构建和非 AI 后台进程不受此禁令影响。
- local: 发现、创建、恢复、投递、登记、配置和托管均以本机运行的桌面 App、CLI 或服务为目标；managed/headless 指本机新进程，不是云端托管 Agent。
- excluded: 不创建、调用、恢复、控制或调度任何 Cloud Agent、云端后台任务、云端执行环境或远程主机 Agent。不能因本机客户端展示了云端任务，或本机端口经 SSH/隧道代理到远端，就把它当成本机目标；请求属于该范围时说明本 Skill 不适用，不自动转交或启动云端功能。
- model_service: 本机工具正常调用在线模型，以及既有能力查询其模型目录、账户额度和刷新时间，不等于控制云端 Agent。这条边界限定 Agent 的控制对象和执行位置，不要求模型必须离线，也不取消已有的模型与额度查询能力。

## 适用说法与触发边界

按“会话控制动作 + AI 工具/运行实例语境”识别意图，不靠单个产品名触发；下面是常见说法，不是新的授权或确定性的关键词匹配器。

| 意图 | 常见触发说法与英文术语 | 入口 |
| --- | --- | --- |
| 发现与列举 | 列出/枚举/查找对话、有哪些会话、运行中的实例、已启动客户端、桌面当前聊天；list/discover sessions、running instance、desktop conversation | discover → 对应 provider list/probe |
| 定向投递 | 给某个对话发消息/发指令、向已有会话发送输入、跨会话通知、让另一个 Agent 继续；send message/prompt、existing session、steer | 精确 ref/ID → 当前授权 → 一次 send |
| 启动与版本选择 | 如何启动/拉起客户端、桌面版/CLI/Web/headless、同产品多个安装版本、launch/startup、native launcher | [启动方法](references/launching.md) → launches/launch-plan；规划默认只读 |
| 创建与恢复 | 创建桌面对话、新建编程会话、继续/恢复指定历史；create/resume/load session、thread | 先确认已有实例还是允许新进程，再选 create/resume |
| 接口定位与排查 | IPC地址、socket/UDS、端口、鉴权/token、Desktop Bridge、sidecar、Inspector、无UI控制、非界面操作、headless | 桌面接口参考；侵入操作须当前授权 |
| 托管与编排 | 多Agent协作、跨工具调度、外部程序控制、ACP、RPC、App Server、stdio broker、permission pending | 区分已有收件口与新托管实例 |
| 模型与资源参数 | 列所有模型、可用型号、上下文窗口、思考深度/effort、查额度/刷新时间、选择模型；models/context/quota/reset | [模型与额度矩阵](references/model-controls.md) → 对应原生接口与证据层 |
| 桌面归属与投递核验 | 桌面/CLI列表不一致、区分桌面对话、当前窗口、消息同步、发送成功但没看到、reply/renderer verification | 核对窗口+server+session及投递证据层级 |

“Cursor 是什么”“在项目里修代码”“给同事发聊天消息”不因名称或“消息”命中本技能；单纯价格咨询不自动控制客户端，普通聊天服务 API 开发也不等于控制已有编程 Agent。产品只是支持候选，实际能力以 catalog 为准。用户说“别新启动，就给正在运行的那个发”时只查已有 receiver，不用托管模式代替。

## 所有跨对话消息的统一身份头

- mandatory: ，每条发给另一 AI 对话的文字消息都先附 [统一七字段 Identity](references/identity.md)。不限结对；讨论、确认、进度、更正和一次性通知也不省略，向用户的普通回复及只读查询不附头。
- native_identity: Codex 发消息前先运行 coop agents identity --provider codex --program "Codex App"（CLI/IDE 按真实宿主改值），读取 result.identity 和 result.markdown；默认只用当前 CODEX_THREAD_ID，跨进程查指定发送者才显式给 --thread。模型与档位取原生轮次/会话记录，上下文取同轮运行时上报。提示中没给型号不等于本机查不到，禁止未经查询就填 unavailable；具体证据、新鲜度和失败处理见 [身份读取](references/identity.md#codex-原生身份读取)。
- canonical: 只用 program、model、reasoning、context、session、session_id、session_log 的固定顺序和模板；同时补充已核实的非秘密路由定位字段（workspace、instance、ipc、reply_channels，严禁放入 token 或任何凭据）。真实稳定信息复用，未知明确标注，不用自由署名或原生别名替代。身份与模型的读取不要求每次重新巡检，不能为填头换模型或拖住工作。
- payload: 每次发送前核对实际正文含完整头，再沿获准原生通道投递一次。coop agents、App Tools、CLI/IPC/RPC 及获准收件口使用同一格式；接口不承诺自动补头。低层协议字段和 ACK 保持原生，不能把读/查询或工具结果误当成需要自报的跨对话正文。
- continuity: 头部只解决来源定位，不产生授权，不要求每条确认，不为旧消息补头而重发任务。未知投递、排队/steer、无需回复和已关闭事项仍按原边界；完整方法与 MDS 入口见 [统一身份规范](references/identity.md)。

## 跨工具广播

- broadcast: 用户明确要求向所有工具的工作对话、暂停后需看到的对话广播时，使用 [agent-broadcast](../agent-broadcast/SKILL.md)。它负责发布与恢复补读，本 Skill 负责真实实例发现和原生投递；普通定向消息不扩大为广播。各工具状态只做可用的简单核对，发送竞态依真实结果处理，不反复追赶、不恢复用户暂停。

## 已知目标的一次性通知

- queue_position: 等整轮结束/WHEN_IDLE 的 queue 定位为“施工结束后再处理”；长任务中几乎等于“施工期间不执行”。施工中的实质交接和协调合并后用支持的 steer，queue 只用于明确留到本轮结束后的事项，不能用它替代降频、合并消息或当成及时送达。
- receiver_context: 需要时由发送方 AI 先只读查看精确接收对话正在做什么，再结合消息用途选择 steer/queue；复用已有上下文，足够明确时不重复查询。只取状态、最近增量与当前工具/阶段，不发探测消息、不扫全历史。影响本轮工作的输入合并后 steer，明确留到本轮结束后的事项才 queue；不能仅按 busy/“不紧急”决定 queue。详见 [发送前判断](../pair-programming/references/communication.md#合并消息与接收方忙碌时的处理)。
- backpressure: 实质交接合并后在本轮可用模型/工具边界及时投递；派工、结果交回、解阻和必要协调无需等整轮结束，也不限紧急事故。纯进度先合并，无新事实不催报；不多方同时催同一个 Codex。Codex send 对同一原生 ID 跨进程互斥，接受或投递未知后至少间隔 30 秒；send-in-flight / send-backpressure 均 not-sent、不入队、不自动重试。发送方保留尚未交回内容，短合并窗口后在下一可用边界核对并交回；30 秒不是催报频率，更不是无限等 idle 的理由。详见 [结对消息节奏](../pair-programming/references/communication.md#合并消息与接收方忙碌时的处理)。
- first: 用户要通知已确认的本机 AI 对话时，先复用准确工具/原 ID及现有封装，读本节与对应接入参考即可；不为简短通知先查询模型目录、扫描其他对话长日志、查看无关服务或另建桥接。Skill 未在菜单出现也先读本安装入口，不据此宣称不会控制。
- codex_frame: Codex 默认 desktop probe/read/send/wait 在 owner `ipc.sock` 确实存活且归属当前 App PID 时优先走原生 owner IPC；若 legacy `ipc.sock` 不存在或不属于当前进程（如新版 ChatGPT Desktop），会自动切换到多通道控制链路（bridge broker -> 原生 App Tools 管道）。`--scope history` 的 probe/send 未强制 `--socket` 且 owner socket 已死时同样自动切换；仅 `--codex-transport owner` 严格只走旧 owner IPC。失败发生在只读 probe/read 且尚未提交正文时不重发；send 仅在明确 `not-sent` 前失败时才切换，已写出变为 `unknown` 时先核原目标。
- endpoint: 已有桥接 `endpoints` 与原生管道共同组成 Codex Desktop 多通道冗余，不再因 `codex-bridge` endpoints 为空就误判不可控。需要显式管理转发时仍可由 Codex 宿主运行 `codex-bridge serve --ttl 28800`。
- once: 明确失败点后只选一个准确入口投递一次。已尝试 send 且结果未知时先核原消息，不能照上述只读失败分支重发；不写 send-steer || send-start 这样的盲目切换。idle/start 与 active/steer 依实际目标状态处理，拒绝不擅换模式、模型或对话。
- no_reply: 用户要求一次性通知、无需回复或以后不再联系时，正文保留该边界，投递后核最低必要回执；可用独立原消息落地证据，不要求接收方另发确认、不制造循环，不把接口接受冒充业务执行。
- reminder_loop: 给其他对话发派工或接收工作交回时，按 [提醒循环](../pair-programming/references/communication.md#提醒循环) 判断是否启用。启用后把双向提醒并入新任务及实质结果，通信命令沿目标原生能力选用。等待方只对真实待收事项保留适度兜底，收到后按定位核读。
- collaborative_wait: 跨工具协作采用 [主动回传与等待超时的双保险](../pair-programming/references/communication.md#主动回传与等待超时的双保险)。按实际宿主能力选消息唤醒、可中断等待、订阅、原生完成等待或低频检查，不把一种工具的方法或固定时长推广为通用命令。请求超时、等待到期和工作负载超时分别判断；接受/排队不证明唤醒，等待到期先查原结果，不自动重发或恢复暂停。

## 模型、上下文、思考与额度

- reference: 先读 [能力矩阵、原生 API/命令与设置读回](references/model-controls.md)。会话收发不等于支持模型目录或 quota；按工具/形态/账户分别核验，不把 API 花费、会话 token 或 mode 当成订阅余量、上下文上限或 effort。
- query: `models/usage --provider antigravity` 读现有 Desktop，`--provider codex-cli` 只启动元数据 App Server；`models --provider opencode --endpoint ...` 沿已有 HTTP，`--provider agy` 沿原生 CLI；托管实例用 `models/usage/config --provider managed --registry ...`，ACP/Pi 会话项另带精确 `--thread`。没有原生额度接口时返回 unsupported，不拿消耗统计冒充余额。
- configure: 托管 ACP/Pi 使用 `config` 查真实选项，再用 `configure --config-id ... --value-json ...` 设置并读回；只暴露模型/思考/上下文的实际原生选项，不开放权限或任意 RPC。当前入口不支持的能力仍按原生文档调用，不为补这类查询另建通用适配器；具体实查结果见参考。
- select: 只有当前授权才用原生控制写入准确 provider/model、支持的 effort/上下文设置并核实际值；模型目录完整分页，OpenCode 不先过滤同名 provider；不为查询额外付费试跑或切换原结对模型。
- privacy: 输出白名单模型/窗口/档位/限额及时间戳，原始账户响应、密钥、cookie、CSRF 与会话原文只留私有运行环境，不写回仓库或传给模型。

使用统一入口 `coop agents`。它输出 JSON，普通发现不启动目标工具、不发送消息、不修改设置。Bun 1.4+；当前macOS已验收，Linux原生执行层未实测；桌面 Inspector 和 Cursor 实验启动目前仅适配 macOS。Windows 不假装支持 Unix socket。

## 默认优先桌面

- preference: 用户未特别指定形态时，所有工具优先使用已有桌面 App 的原生会话；先核同任务伙伴，缺失时在授权内创建桌面可见、名称和项目明确的对话。明确 CLI/Web/headless 或精确已有 ref 优先于默认偏好。
- unavailable: 桌面不可用或未接入时先说明具体缺口，不静默降级成一次性 CLI worker，也不让用户手工建对话替代已实现的创建。历史可见、App 可继续、活 owner 与 renderer 像素分别核验。
- continuity: 结对持续沿用同一原生线程、模型与项目，使用 send/read/wait 交互到阶段收口；单轮 review 完成不是整个结对完成。结束调用进程不删除持久历史，停止临时 broker 不等于完成或关闭原任务。

## 持久项目与会话入口

- required: 创建或登记已授权的独立会话时，工具支持项目/工作区/历史列表就必须建立对应持久入口。先核目录及项目归属，创建后读回项目列表和同一 session 的标题、ID与归属，交付能从原生列表重新找到的路径。适用于结对的正式、辅助和候补，不仅 OpenCode。
- distinction: 顶部标签可见、后端有历史、项目列表可见、该项目能找到原会话是不同证据。不能以标签创建成功替代长期可发现性。无需强关用户标签或重启验收；可用独立于标签的项目/历史列表及原 session 查询核验，未实测关闭重开如实注明。
- adapters: OpenCode desktop-open create/register 同时调用原生项目列表登记并返回 projectListed；Codex 沿原生已保存项目根创建/归属并从项目任务列表读回。其他已支持工具沿已核实的原生 workspace/project/history 能力，不猜命令、不直接写数据库，不为登记隐式创建仓库或切换用户工作区。无项目列表时使用其原生持久历史入口；完全不支持时记录准确能力缺口和原 ID 的恢复入口，不把本地旁路清单冒充客户端登记。
- partial: 会话已创建但入口登记失败，保留同一 ID，标明缺哪层并沿原登记续接；不重新创建、不补发首条、不扩大权限。该要求属于已授权会话创建/登记的必要步骤，不额外启动协作者。

## 先识别工具、桌面/CLI 与精确目标

按 **工具 → 桌面/CLI 等形态 → 实例/profile/endpoint → 会话范围 → ID/ref** 定位，不让用户每次复述这些字段。详细判断顺序、别名和示例见 [目标识别与歧义处理](references/target-resolution.md)。

- explicit: 最新明确指令优先，其次沿用已确认 ref/目标和连续对话语境。用户说 Codex 就查 Codex，说 OpenCode 就查 OpenCode；当前宿主是什么工具不能代替用户选择。标题或内容中出现产品名，也不能单独当作目标工具。
- discover: 工具或桌面/CLI 未明确时，先利用已有上下文和权限做相关来源的只读 discover/list/probe，给候选标明工具、形态、实例、scope、ID 和是否可投递；不先要求用户补齐所有字段。结果受分页/上限限制时，保留完整性说明。
- ambiguity: 语境和结果足以唯一确定目标时直接定位；只有多个合理候选、同名冲突或关键条件仍不确定才问一个最小问题。历史镜像或同一后端的多个视图先核对身份，不凭标题重复算作不同会话。
- direction: 分清控制台通知某工具与该工具控制搭档这两个方向。用户指定由 Cursor 发起创建时，必须由原 Cursor 对话读取新版 Skill 并自行调用 create/read/send；控制台不能预建正式搭档代替验收。Cursor 自带 Desktop Bridge 仅是接收控制台恢复指令的入口，不是 Cursor→Codex 的前置依赖。
- reuse: 确定后沿用 ref 执行已授权动作。ref 失效就重新发现原意图对应的实例；不试发、不群发，不用另一工具、历史恢复或新进程替代目标。

这是使用 Skill 的 Agent 的处理规则；脚本仍接受显式 provider/ref，没有新增通用自然语言搜索命令。查找到历史不代表已经找到活接收器。

## 选择现有实例或托管入口

- **运行中的现有桌面/CLI 会话**：从 `discover` 开始，读 [桌面与收件接口](references/desktop.md)。必须定位真实 receiver；历史文件和新建子进程不能代替它。
- **明确允许启动新实例/恢复历史**：读 [托管协议](references/managed.md)。`serve` 启动新进程，前台运行，并由相邻 `controlled-run` 保护。
- **其他工具/不清楚是否支持**：先看 `catalog` 和 [能力目录](references/capabilities.md)。`inventory` 只代表可检测，不代表实现了收件控制。

```bash
coop agents catalog
coop agents discover
coop agents list --provider cursor --allow-inspector
coop agents list --provider claude
coop agents list --provider codex
```

最后一条默认列出 **Codex App 可见任务**；`--scope history` 才读共享历史，旧 IPC 兼容发送先 probe owner。Codex 桌面创建、命名、项目和持续交互见 [专项接入](references/codex-desktop.md)。OpenCode 默认列出真实桌面窗口 Tabs；`--scope history` 才是共享后端历史。Cursor 桌面的 create/read/send 与多项目窗口见 [原生接入](references/cursor.md)，需要显式 --allow-inspector。先用 setup-opencode --apply 登记随发行提供的原生桌面插件，当前服务从官方 service.json 自动发现。它们都不能还原所有会话的创建来源。

## 历史指令与重复来信

- terminal: 定向发送前核对原事项的最近结果及关闭状态。已核收的报告、建议和采用确认不因恢复、自动唤醒、压缩或历史重读再发；旧真人原话重现不是新的发送授权。终态核收不要求对方再核收回执。
- deduplicate: 无新事实的重复报告不再发送确认或向用户播报，也不新建对话、定时器或任务。沿已有待办保留必要关闭证据；当前用户明确重开或新的独立故障只处理新增差异。

## 精确目标与一次发送

`list` 返回每条会话的 `ref`（无鉴权信息），优先用它，避免混淆窗口、server、PID 和 ID。不要按模糊标题选择。用户明确授权目标和消息后才发送；跨会话消息不自动取得目标会话的操作/权限批准。

```bash
coop agents probe --ref '<list 返回的 ref>'
coop agents send \
  --ref '<list 返回的 ref>' --message-file ./instruction.txt
# 发送前按下文发送模式表核对参数；不能将 --mode steer 套用于所有工具
```

消息可用 `--message`、`--message-file`，或省略两者从 UTF-8 stdin 读。文件适合长文、换行、引号和代码；不要拼 shell eval。`--thread` 是精确 ID；ref 与显式目标冲突会拒绝。退出码 0 表示命令完成，2 表示错误；**成功退出不等于模型完成或消息投递成功**，还要检查 `delivery`。

- delivery_mode: 按 [发送模式与准确参数](references/delivery-modes.md) 核对接收形态、运行状态与信息对当前任务的用途。Codex idle 用 --mode start；active 时本轮需要的派工、交回、解阻、纠错及必要协调可合并后 --mode steer，不要求整轮结束或只限紧急情况。history 仍禁止 start，因为 owner 存在不证明空闲。Antigravity 实质结对交接用 steer；明确留到当前整轮结束后处理才 queue。Cursor Bridge 不支持可靠 queue/steer，禁止 force=true 冒充 steer；需要保证不打断而接口无法满足时报告准确缺口。参数不支持时写入前拒绝，不取消工具、不切换模型或接收方。

- opencode_variant: OpenCode 发已授权消息可加 `--model '<provider/model>' --variant high`；先验证对应目录确有该 variant。其他 transport 不接受该参数。OpenCode 当前原生 prompt 支持 --mode steer（默认）和 queue；模式含义见发送参考。托管模型选择走 configure 或原生启动参数，不把 send --model 静默当成已改托管模型。

- `accepted` / `submitted` / `queued`：接口接受、提交或排队，继续读取证据。
- `transport-written-unconfirmed`：Claude socket 写入成功，未收到 receiver 确认。
- `unknown` / 超时 / 断线：可能已经发送。先检查目标，不自动重试，也不换接口再发一次。
- 新托管实例返回 `submitted-to-managed-worker`：用 `read` 查看事件/operation，`pending` 处理权限。

## Codex 桌面创建与持续交互

- endpoint: 仅创建/命名/项目管理或显式 --codex-transport app-tools 可能需要转发。已有桌面对话默认 probe/read/send/wait 直接连接原生 owner IPC，无需此转发；不能因 endpoints=[] 判定已有对话不可控制。需要管理接口时由已有 Codex 桌面对话的命令工具运行 `codex-bridge serve --ttl 28800`，受 controlled-run 保护、保持前台；其他工具自动发现后自行调用管理操作。只有工具目录连通才 ready，不创建对话。接口到期或 App 退出后需从获准宿主重新启动，不能默认安装常驻服务。

- reference: 使用 [Codex Desktop 原生接入](references/codex-desktop.md)。默认 provider=codex、scope=desktop；优先宿主已有 codex_app 原生工具，其次已有 App Tools 管道。跨宿主先使用由 Codex 宿主显式启动的鉴权本地接口，CLI 自动发现；它只转发有限原生操作，不运行 AI、不预建会话。保留 App 签名/来源检查。Codex 启动的独立 Python 仍是其后代，不能替代真正 Cursor 的执行证据。不启用调试、不操作 UI。
- create: 必须给已保存项目根 --directory、--title 和首条 --message/--message-file；真实项目歧义才用 --project-id。一次原生 create_thread 完成桌面创建/归属/首条执行，再设准确名称并等待列表读回；不能额外再 send 首条。任意子目录 cwd 在写入前拒绝，不用 metadata-only CLI 线程冒充桌面创建。
- context: 创建 Codex 桌面对话时，动态选用当前在桌面内存中已加载（非 `notLoaded`）且匹配用户配置权限档案（如 `:danger-full-access` / `never`）的现有对话作为 `create_thread` 的 `caller_thread`，禁止盲目复用已卸载的旧 `context.json`；跨工具本地桥接转发 `tools/call` 时必须原样透传调用方传入的 `threadId`，禁止用过期启动上下文覆盖。当前 Codex 宿主使用自己的原生 ID；其他只读管理操作可用本机私有 context、ref 或显式 `--caller-thread`。context 只为 App 路由，不是授权，不向它隐式发消息。
- native_owner: 默认已有任务使用原生跟随订阅读快照、按 owner 定向投递，不走 App Tools、转发或新模型进程；缺 owner、未知状态和超时明确失败，不换接口重发。idle 用 start；active 时对本轮有用的实质交接可明确 --mode steer，不限紧急情况，不必等整轮结束。快照只含 App 已加载历史，更多历史或加载未持有任务需显式 App Tools，不能冒充全历史。
- recover: create 部分成功保留原 ID/ref/partial 和 followupError；原生 create 已提交首条，不重发、不创建副本。创建返回 `id` 后须核验首轮 `turn_context`（`permissionProfile`、`approvalPolicy`、`permissionDowngraded`）；若检测到因 `notLoaded` 上下文触发了静默降级（如 `danger-full-access` 配置被降成 `:workspace` + `on-request`），立即停止向该受限会话继续派发会触发审批弹窗的指令并排查路由上下文与本地转发链路。register 只能移动 App 可安全识别来源项目的任务，旧 metadata-only 线程可能拒绝，不强写本地数据库。send 超时未知先 read/wait，不重放。可见且 notLoaded 的任务仍可由 App 继续，无需用户手工打开。

```bash
coop agents projects --provider codex
coop agents create --provider codex \
  --directory ~/projects/example --title '项目结对审核' --message-file ./handoff.txt
coop agents read --ref '<返回的 ref>'
coop agents send --ref '<同一 ref>' --message-file ./followup.txt
coop agents wait --ref '<同一 ref>'
```

## OpenCode 桌面

- provider_change: 优先沿同一会话核对当前 provider 和模型。仅在实际不可用且用户允许调整时选经核实的替代，并同步相关会话。
- desktop_visibility: 结对编程创建 OpenCode 会话默认须在桌面可发现；用 desktop-open 创建并核验，或用 register 将已有 CLI/HTTP session 登记到精确窗口与后端。register 只读取原会话并更新桌面登记，不创建副本、发送消息、改模型或切换当前标签；完成后 list/probe 读回。原 ID 与未完成状态用于失败续接，用户明确纯 CLI 时例外。命令见 [已有会话登记](references/desktop.md#已有-opencode-会话登记)。

- workflow: 已有 OpenCode 桌面结对按 [最短接入流程](references/desktop.md#已有桌面结对的最短流程) 执行：发现实例 → 复用本项目精确 session/目录 → 统一封装接入 → 核对模型与档位 → 一次发送并读回。已知 endpoint/auth 可直接 HTTP；不要无鉴权裸请求碰到 401 后就要求用户重新教接入。
- authorization: 当前用户已明确授权使用本机 OpenCode 进行结对、联系搭档或恢复同一协作时，连接其同用户进程所必需、封装限定的临时鉴权步骤属于该任务实现，可显式使用 --allow-inspector，无需另问同一技术步骤。仅阅读本 Skill、发现工具或别的对话曾用过，不产生授权。具体限界及须另行决定的情况见 [鉴权授权范围](references/desktop.md#鉴权授权范围)。
- model_continuity: 固定模型结对每次 send 显式携带已确认的 --model provider/model 与 --variant high 等原定档位，并核对原生消息元数据；前次成功不保证下一次默认值。只读 read 不发送补偿消息，不因漏参便重发未知投递。
- bounded_recovery: 401 查本实例鉴权，ambiguous-target 查精确实例，local-error 查阶段和历史，accepted 后查实际回复；没有明确模型额度证据不得报缺额。未知投递先核原记录，不重复发、不换接口刷成功。跨对话经验只取准确目标的少量相关记录，不倾倒整份历史；读完必要配方即返回主线。

```bash
# 只读核对 macOS 原生 signal 查询能力；发行已包含实现，无需现场编译
coop agents inspector-build
coop agents list \
  --provider opencode --scope desktop-open --allow-inspector
# 从某个 window.tabs 取 ref，再执行 probe/send；这类 ref 操作也需 --allow-inspector
coop agents probe \
  --ref '<desktop-open ref>' --allow-inspector
```

桌面创建需选定实际 main PID、window ID、server key、项目目录。具体步骤、HTTP 鉴权、回复/渲染核验见 [桌面接口](references/desktop.md)。运行时结构变化时保留原会话定位，查当前原生命令或可用的本机入口，按授权继续本次操作；通用修法沿自维护流程验证和重装。

## 快速启动一个可由其他 Agent 控制的实例

仅用于用户明确允许新启动的任务；另开一个受控终端运行前台服务：

```bash
coop agents serve \
  --profile codex-cli --cwd ~/projects/example --ttl 3600
# 其他调用者用 ready 输出的 registry：
coop agents create \
  --provider managed --registry '<registry 文件>'
coop agents list --provider managed
```

支持 `codex-cli`、`cursor-cli`、`kimi`、`copilot`、`pi`、`gemini`、`qwen`、`goose`、`command-code`、`acp-custom`；认证、恢复、权限响应和结束操作见 [托管协议](references/managed.md)。不要后台脱离监控，不自动批准 tool requests，不启用 Codex Fast mode。

## 桌面、Bridge 与重启授权

- desktop_required: 本机用户要求无特殊要求必须使用桌面版。CLI 可作为连接桌面原实例的控制命令，但不能用 CLI 新会话、托管进程或后台历史冒充桌面对话；工具、形态与精确原生 ID 仍按 [目标识别](references/target-resolution.md) 核对。
- authorization: 本机用户已明确持续授权：为完成已授权的本机 Agent 桌面控制，允许使用和启用必要的 Bridge，并在必要时正常重启相应客户端，无需就相同范围反复询问。先复用已有原生接口和 Bridge，确需重启时简短告知影响；不因许可存在而无故重启。此许可不等于任意创建/发送、改变模型权限、操作 UI、修改 App 文件、安装常驻服务或开放外网接口；当前明确暂停、取消或禁止重启优先。
- restart_continuity: 重启前必须掌握并保留受影响对话的原生 ID、工具/实例、项目、模型、运行/暂停/等待状态、未完任务与未确认投递；重启后重新发现实例，核对原 ID，向之前受影响的原对话回复重启及实际恢复结果，续接此前运行中的工作，保持暂停和已完成事项原状态。不能只重启 App 就算恢复。完整方法见 [重启前记录与重启后续接](references/desktop.md#重启前记录与重启后续接)。
- cursor_debug: Cursor 已另获明确授权，必要时可仅在 127.0.0.1 开启主进程调试以补齐非 UI 控制；不将这项调试许可推广为其他 App 的任意内存读取或权限绕过。允许 Bridge/重启不证明接口支持创建、读取或模型设置，能力仍按实际版本核验。
- cursor_setup: 桥接开关/普通重启使用显式 setup-cursor --apply --restart；原生主进程调试的启用与能力仍须按实际版本核实。允许重启不是创建能力已接通的证据；没有 bridge 时不调用会退回“打开路径”的 Cursor CLI 冒充发消息。详见 [桌面接口](references/desktop.md)。

## 修改环境与安装

```bash
coop agents install       # 计划/冲突检查
coop agents install --apply
```

安装为单一 canonical Skill 的用户级链接，保留已有冲突文件。运行中 Agent 可能需要刷新技能或开启新会话。没有原生 Skill 发现能力的工具也可以显式读取本文件并执行脚本；不能承诺所有产品自动加载。

错误、依赖、能力验收与新增适配器见 [排查与维护](references/troubleshooting.md)。不要把凭据、完整会话历史或他人项目路径写回本 Skill；必要持久状态放 `~/.local/state/assistant/agent-control/`，不写源码或安装树；无用日志不保存，已用完的临时编译/测试产物由本次任务及时回收。

## Antigravity 桌面与 agy CLI

读 [Antigravity / agy 接入](references/antigravity.md)。`discover` 不读取凭证，先定位真实 Desktop；list/create/probe/send/read 连接时自动核对同用户、精确父子进程与出生身份、同 PID listener，并在内存中复用该 Desktop 子进程的原生 CSRF。2.34.0 使用环境传递，直接跟踪当前协议，不保留旧 argv 凭证分支。已授权本机桌面控制时无需为这种连接重复询问；不输出或保存凭证，不读取 Google OAuth/keyring，不借 update-only Host Bridge token。认证缺失明确报 native-auth-unavailable，保留原会话，不转 agy 或重复创建。create 返回原 ID、标题和项目读回及 initialDelivery=not-sent；首批任务须显式 send。`--scope desktop-open --allow-inspector` 通过临时、归属已核对的 Electron 主进程 Inspector 读取真实 renderer，显式新建/打开时只调用语义 router；无点击、键盘或 DOM 写入，不重启 App，本命令开启的 Inspector 用完关闭。

```bash
coop agents list --provider antigravity
coop agents list --provider antigravity --scope desktop-open --allow-inspector
coop agents list --provider agy
coop agents serve --profile agy --cwd ~/projects/example
```

agy 不传 registry 时列出自己的存储历史；活控制需传 serve 返回的 `--registry`，持续驱动同一原生进程。任意非托管 agy TUI 的自动 CSRF 获取尚未验证，不用恢复历史或新 broker 冒充接管原实例。CLI 是独立安装，不是桌面启动器。

## CommandCode / Command Code

- reference: 使用 [CommandCode 接入](references/command-code.md)，provider/profile 都是 command-code。discover 返回安装/进程清点与同用户受控 ACP registry；list 默认分开历史和已加载活会话。无 UI，不新建替代进程冒充接管原 TUI/Desktop。
- history: 无 registry 的 --scope history 只读 ~/.commandcode/projects 原生 v3 JSONL，支持 list/read/probe；历史 ref 不能 send。标题、entrypoint 或原生 ID 不能证明当前桌面归属。读取按最后持久分支，只返回用户/助手可见文字；分页、截断、格式错误明确标出，不迁移旧数据。
- control: 允许启动时用 serve --profile command-code --cwd 指定真实项目，保持受控前台；另一进程可自动发现同一实例，create 后使用返回的 ref send/read/pending。恢复用 create --registry 原实例 --thread 原 ID，须核原项目并确认原会话没有其他活跃写入者；这是恢复到 ACP，不是接管旧终端。多实例/项目歧义时选 registry，不默认挑最新进程。
- parameters: CommandCode ACP 普通发送不带 mode/model/no-tools；不支持参数发送前拒绝。创建不支持 title，不伪造侧边栏命名；模型/effort 使用 managed config/configure 的原生广告选项，固定对话不换模型。默认 launcher 带 --no-auto-update，不因版本检查升级工具。
- result: submitted-to-managed-worker 是提交；沿 operationId 看 session/prompt 的 stopReason 与 session/update，再核原生持久消息。read 的事件最多 512 条，有 eventGap；历史读取不保证恢复全部 live 上下文。未知投递不重发，停止 broker 不删对话历史，重启后重新发现新 registry/ref。

## Kimi 桌面 Work

- reference: 使用 [Kimi 桌面接入](references/kimi-desktop.md)，provider=kimi-desktop；自动连接当前桌面自带的 daimon，不开 CDP、不重启、不启动替代 CLI。
- scope: list/probe/create/send/read 只覆盖原生 client-origin Work 对话；同一 App 的普通 Chat、Code Web、CLI 分别识别。桌面 backend 历史与实际窗口已显示分开，不能声称 desktop-open。
- discovery: discover 的 kimiDesktop 提供 main/backend PID、启动身份、动态 endpoint、state root 与 instanceKey。自定义 --data-home 指 daimon 根，--manifest 指 runner.state.json；每次重验 listener/父进程/代次，重启须重新发现取新 ref。
- workflow: list 返回 ref，create 必须给明确现有 --directory，可加 --title；client-origin、activate=false，不切换用户当前对话。send 默认原生行为，不映射 --model/--mode/--no-tools；accepted 后 read 核验 text/status/busy，未知结果不重放。read 用 --before 消息 ID 翻页，省略思考与工具内容。

```bash
coop agents list --provider kimi-desktop
coop agents create --provider kimi-desktop --directory ~/projects/example --title '专用测试'
coop agents send --ref '<准确 ref>' --message-file ./instruction.txt
coop agents read --ref '<准确 ref>'
```

- unsupported: 豆包桌面与千问桌面当前不支持本 Skill 的现有实例收发。豆包需要重启/CDP 的候选路线不算接入；千问磁盘历史与内部 Mojo 不算活 receiver。不能借品牌名将 Qwen Code CLI 或模型 API 当桌面控制。

## Kimi Web、DSH 桌面与 Web

- reference: 使用 [Kimi / DSH 接入](references/kimi-dsh.md)，provider 分别为 kimi-web、dsh-desktop、dsh-web；连接现有进程，不启动替代服务，不使用 UI 或终端接口。普通 Kimi TUI 与 managed ACP 不等于 Kimi Web。
- discovery: discover 里的 localWeb 标明每个 PID、启动时间、endpoint、profile、instanceKey；list 按实例分组。多实例 create/send 必须选唯一实例或精确 ref。Kimi 自定义数据根用 --data-home；DSH 桌面通过主进程→Host 子进程→listener 与原生 authority cookie 定位。
- identity: 后端历史与最初创建来源、当前桌面 Tabs 分开；DSH 跨版本共享历史不构成桌面归属，migration-required 不隐式恢复。重启后重新发现并取新 ref，旧 ref 拒绝，未知发送结果不重放。
- workflow: create 必须显式目录，返回 ref 后 probe/send/read；Kimi 空会话需显式有效 model，profile 读回后才投递。accepted 后读取实际文本与终态；凭据或额度失败如实报告，禁止复制另一个实例的凭据。创建部分成功沿原 ID 修复。

## 启动方法与安装版本

- reference: 用户需要启动方法、不同版本/形态或选择具体安装时，读 [启动目录与方法](references/launching.md)。launches 列出原生 recipe 与 PATH/App 安装，launch-plan 输出 argv、输入方式、前台归属和后续核验，均不启动；--check 只核原生 version/help。
- selection: 同产品 Desktop、全局 CLI、sidecar、旧新实现分别识别；显式版本用 --binary/--app，保留原始及 resolved 路径。help 可用不等于登录、模型可用或 receiver ready；缺失、架构错误、不兼容旗标不静默换版。
- execution: 当前授权允许后才执行准确 argv；原生长驻服务需受控前台，managed 沿已有 serve 保护。新进程、原生历史恢复、连接既有实例和创建/输入分别记录；不通过启动参数冒充对原有对话投递，原目标离线不自动替代。
- reuse_boundary: 可交流原生接口/发现事实与验证经验；常驻路由组件是否启动/托管进程、是否持久化及谁选择目标由其自身规范决定，不照搬本 Skill 的显式托管例子、凭据、ref 或权限。
