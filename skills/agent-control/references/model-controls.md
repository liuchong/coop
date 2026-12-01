# 模型、上下文、思考档位与额度

- checked: 2026-10-25。查询能力随工具版本、登录账户、provider、地区和组织策略变化；使用前读本机帮助与实际协议结果。
- scope: 覆盖 catalog 全部工具；会话收发、模型目录、设置、上下文与账户额度是不同能力，不能由其中一项推导其余项。
- evidence: 原生文档支持、本机帮助支持、只读实查、设置后实际运行读回分开记录。本文未为验证设置而切换工作模型、启动付费推理或消费重置。
- selection: 只有当前任务授权设置时才写入；结对原对话固定模型，能力存在不代表允许中途切换。沿当时推荐默认上下文，不自动拉满，不开启 Fast 或子 Agent。

## 先区分数值的含义

| 信息 | 正确解释 | 不能替代 |
| --- | --- | --- |
| 模型目录 | 当前配置或账户列出的 provider/model 与可选变体 | 全世界模型、当前账户一定能成功推理 |
| 模型上下文上限 | 模型或路由的最大窗口 | 当前生效输入预算、已经使用的 token |
| 配置输入预算 | 工具为输入、系统提示、工具定义及历史分配的额度 | 模型理论能力、最大输出长度 |
| 输出与 thinking budget | 输出或思考预算；依模型协议定义 | 上下文长度、通用 High 档 |
| 会话 token / cost | 已用 token 或估算花费 | 套餐剩余、账户余额、下次刷新时间 |
| 账户 quota / rate limit | 特定账户、产品、模型组和窗口的余量/重置 | 该会话独占额度、可执行 token 的精确数量 |

- unknown: 缺失或读取失败保留 null/unknown；0 是已知零值，不能丢掉；没有字段不等于无限、耗尽或工具永远不支持。
- completeness: 完整列目录必须遍历分页至终止，并保留隐藏/禁用/未连接的区别。OpenCode 先不带 provider 过滤，再匹配准确 provider/model；不能只查工具同名 provider。
- effort: 逐模型读取支持值、默认值及组织上限；不要把 plan/ask、模式名、显示思考文本、max output 或自动路由当作 reasoning effort。High 在不同模型间没有可比的固定 token 数。
- quota: 保存查询时间、scope、单位、原始重置时间和展示时区；同组模型可能共享窗口，不能把各行百分比相加。usedPercent 的剩余为 100−usedPercent，remainingFraction 乘100；区分已用比率和剩余比率。

## 本 Skill 已提供的只读命令

```bash
coop agents models --provider antigravity
coop agents usage --provider antigravity
# 多个桌面后端时明确 --pid；沿用 PID/创建时间、端口归属、叶证书固定和 CSRF 检查
coop agents models --provider codex-cli
coop agents usage --provider codex-cli
```

- implementation: Antigravity 连接已运行 Desktop 后端；Codex 启动短生命周期、同配置账户的 App Server 元数据进程，结束即回收，不调用 thread/start 或 turn，不接管其他 TUI。它不能证明某个 Desktop/远程 host 正在使用同一账户。
- output: JSON 带 provider、source、scope、observedAt；白名单输出，不导出用户资料、凭据、原始 GetUserStatus 或账户 ID。Codex models 包含 hidden 并有完整分页；本版本目录不提供 contextWindow，因此明确返回 null。
- limits: models 另支持 opencode 的现有 HTTP、agy 的原生目录、managed 的现有 broker；config/configure 支持原生广告选项及 Pi。usage 按真实来源区分账户 quota 与 Pi 会话消耗。没有该传输适配的接口继续按原生方法调用，不另建通用 SDK 封装。
- safety: 查询不自动登录、刷新订阅、购买、消耗重置、修改配置、补发推理或试探权限。账户失败按实际错误报告，不凭查询超时判缺额。

## 已接入工具的能力矩阵

“原生”指对应版本协议或帮助有入口；“文档”不冒充本机运行成功。交互斜线命令是给人或工具原生 dispatcher 的入口，不能当成 shell 命令，也不能把它发进模型 prompt 假装调用控制 API。

| catalog 工具 | 模型目录 / 选择 | 上下文 / 思考档位 | 账户额度 | 本轮核验与封装 |
| --- | --- | --- | --- | --- |
| codex-cli | App Server model/list；thread/start.model、turn/start.model | tokenUsage.modelContextWindow；配置 model_context_window；目录 supportedReasoningEfforts，turn/start.effort | account/rateLimits/read；分桶和窗口 | 本机0.163.0实查目录/额度；临时thread/start读回指定型号/High；查询已封装 |
| codex-desktop | 不复用私有 UDS 会话收发接口猜模型 RPC；同 host App Server 目录仅辅助 | 当前线程/轮次元数据；CLI 配置不能证明 Desktop 生效值 | Codex App 查询工具或同账户 App Server | Desktop quota/model 控制未统一封装 |
| cursor-cli | agent models / agent --list-models；--model | ACP 实际返回选项；CLI 无已核统一 context/effort 参数 | 个人套餐实时余量 API 未核；Admin API 是组织统计 | 实查默认入口 Bad CPU type；现有兼容 Node 加载同版入口仍被原生模块阻断，目录/设置未成功 |
| cursor-desktop | Desktop 原生选择；CLI/Cloud 列表不能代替 Desktop 当前值 | Max/context 与具体模型关联；Bridge 未封装设置 | Admin 组织用量/支出，非个人实时余额 | 原有 Bridge 只收发，不承诺这四类控制 |
| claude-code / claude-managed | SDK Query.supportedModels()、setModel()；--model、/model | ModelInfo 支持档位；--effort；/context；结果 modelUsage 的窗口信息 | /usage；SDK rate_limit_event 仅已有观测；accountInfo 不是 quota | 原生SDK init实查5项，set_model及High设置/get_settings读回成功；非inbox协议，沿原生调用 |
| claude-desktop | Code 有适用原生接口时分别核验 | 不继承 CLI 当前设置证据 | 不混用 API 余额、Code 订阅和消费聊天额度 | 条件支持 inbox 不代表 SDK 可控现有 Desktop |
| opencode-desktop / opencode-server | GET /api/model；按 location.directory 查询；会话 model={providerID,id,variant} | limit.context/input/output；variants 数组；精确会话模型 | stats 是会话统计；Go/Zen/其他 provider 账户额度各查各家，未核通用 API | 原生 HTTP实查；models 已封装，send 支持 model+variant并核目录 |
| antigravity-desktop | GetUserStatus 的 clientModelConfigs；发送用 modelOrAlias 的原生 enum/alias 映射 | High/Medium/Low 为目录中的具体变体；本次响应没有窗口或通用 effort 枚举 | 同响应 quotaInfo.remainingFraction/resetTime | 已实查；models/usage 已封装；私有版本敏感 |
| agy | agy models；--model | --effort low/medium/high/xhigh/max；支持子集需实际目录/运行读回；上下文未核字段 | 未核独立 quota 命令；不能用 Desktop 结果冒充 CLI 实查 | 原生目录13项已实查并封装 models；stream 无 quota/config RPC |
| pi | --list-models；RPC get_available_models / set_model | Model.contextWindow/maxTokens/reasoning；get_state；set_thinking_level | get_session_stats 是会话统计，无跨 provider 统一订阅额度 | RPC 实查40项、model/High设置与get_state读回成功；managed已封装 |
| kimi | 新版 Server GET /api/v1/models；--model；会话 profile | max_context_size、support_efforts/default_effort；thinking | GET /api/v1/oauth/usage，区分 in-band error | ACP初始目录4项，刷新后6项；切K3并读回High成功。HTTP模型/额度kind=ok；ACP已封装，HTTP沿原生 |
| copilot | SDK listModels() / models.list；session.setModel / model.switchTo；--model | 目录 capabilities.limits；reasoningEffort / --effort；--context；session.metadata.contextInfo | SDK account.getQuota；会话 session.usage.getMetrics 另算 | SDK实查models.list及3类quotaSnapshots；ACP仅mode/agent/allow_all，不冒充支持模型控制；SDK沿原生 |
| gemini | /model、--model；ACP 实际会话配置 | 模型配置 thinkingConfig；窗口按模型配置/元数据；没有已核统一 effort flag | CodeAssist.retrieveUserQuota 内部方法；认证后端专用，不能套到 API key/Vertex 或 Antigravity | ACP initialize成功，session/new返回API key未配置；无会话/额度成功结论 |
| qwen | /model、--model；ACP 实际配置 | /effort 按 provider 映射/钳制；/context；配置 contextWindowSize | /stats(/usage) 为使用统计，未核通用账户余额 API | ACP initialize成功，session/new返回需要认证；通用ACP封装只在真实选项出现时生效 |
| goose | GOOSE_PROVIDER / GOOSE_MODEL；实际 provider/ACP 目录 | 上下文/effort 依 provider；GOOSE_MAX_TOKENS 是输出上限，SHOW_THINKING 只是显示 | provider 专用，无已核通用账户 quota | 官方环境变量已查；本机未安装，未实查/封装 |
| acp-custom | 仅以 initialize 与 session/new/load 实际返回为准 | configOptions 中 model/thought_level 等类别；无选项不杜撰 | ACP 没有各家订阅余额的统一保证 | managed已封装session广告模型/config/configure；缺选项即unsupported，不开放任意RPC |

## 原生 API 与控制要点

### Codex

先 initialize，再 initialized；model/list 用 includeHidden=true、limit、cursor，直到 nextCursor=null。supportedReasoningEfforts 和 defaultReasoningEffort 是逐模型值，不写死统一档位。thread/start 的 model 用于新线程；本机 schema 的 turn/start.model 和 effort 会影响该轮及后续轮，属于设置操作。model_context_window 是配置覆盖，不是模型能力查询；实际 tokenUsage 通知中的 modelContextWindow 才是运行观测，未生成时不造值。

account/rateLimits/read 优先读 rateLimitsByLimitId，primary/secondary 的 usedPercent、windowDurationMins、resetsAt；缺桶保留未知。account/usage/read 是消费记录，不替代剩余限额。不调用 reset-credit consume。来源：[官方 App Server](https://learn.chatgpt.com/docs/app-server)、本机 generate-json-schema 的协议快照。

### Antigravity 与 agy

桌面查询为 process-owned loopback HTTPS 上的 Connect RPC：服务 exa.language_server_pb.LanguageServerService，方法 GetUserStatus，body={}；header 使用本实例 CSRF，不能复制到文档或命令行。只投影 userStatus.cascadeModelConfigData.clientModelConfigs：label、modelId、modelOrAlias、quotaInfo。模型 ID、显示名、protobuf enum 不可互换；不永久硬编码占位 enum 数字。SendUserCascadeMessage 的 cascadeConfig.plannerConfig.planModel 需原生 enum；requestedModel/alias 形状按当前客户端核实，不把 modelId 直接塞成 enum。读现有 userInput.userConfig/实际回复核采用。

agy models 成功证明 CLI 目录可读；--model 与 --effort 由 CLI 帮助确认。本次未找到独立额度入口或上下文上限字段；不把 Desktop 同名模型和相同品牌视作同账户/命名空间证据。相关桌面接入与版本边界见 [原生参考](antigravity.md)，CLI 来源为本机原生帮助；私有字段以实时响应核对。

### OpenCode

完整目录用 agents models --provider opencode --directory PROJECT，读取当前 `/api/model`。创建与发送验证精确 provider/model/variant；创建时固定会话模型，忙碌时不同选择拒绝。读取实际模型元数据，不能用目录存在代替额度或推理成功。

opencode stats 与消息 token/cost 不能推导 Go 余额或刷新时间。来源：[HTTP/OpenAPI](https://opencode.ai/docs/server/)、[CLI](https://opencode.ai/docs/cli/)、[Go](https://opencode.ai/v2/docs/console/go/)。

### Claude 与 Cursor

Claude 官方 SDK 的 Query.supportedModels() 返回 ModelInfo（value、supportsEffort、supportedEffortLevels、supportsAdaptiveThinking），setModel() 是写入操作；effortLevel/CLI --effort 仍受组织上限影响。结果 modelUsage 中 contextWindow/maxOutputTokens 是结果观测，不是完整目录字段。SDK 0.3.310 类型已核；没有为读支持信息发 prompt。rate_limit_event 的 rate_limit_info 只说明已有订阅限流观测，不保证实时全量余额；accountInfo() 只报账户信息。/usage、/context 是原生交互入口，不能通过 inbox 当普通消息发送后声称已查 API。来源：[模型配置](https://code.claude.com/docs/en/model-config)、[官方 SDK 类型与参考](https://code.claude.com/docs/en/agent-sdk/typescript)、[官方 SDK 包](https://www.npmjs.com/package/@anthropic-ai/claude-agent-sdk)。

Cursor 用 agent models 或 --list-models，再按 ID 选 --model；--mode plan/ask 改工作模式，不是思考深度。CLI 本机架构错误时报告该错误，不能自动重装/换运行环境继续操作。Admin API 的 daily-usage-data、spend 等需要组织管理授权；Cloud Agents 的 models 是 Cloud 目录；Origin 的 rate_limit 属于 Origin，均不能套作个人 Desktop 套餐实时余量。来源：[CLI 参数](https://cursor.com/docs/cli/reference/parameters)、[Admin API](https://cursor.com/docs/account/teams/admin-api)。

### Pi、Kimi、Copilot

Pi RPC JSONL 示例：{"id":"catalog","type":"get_available_models"}；set_model 需 provider/modelId，set_thinking_level 需 level；get_state 读实际模型和档位。支持 off/minimal/low/medium/high/xhigh 的 CLI 并不保证每个模型都有全部档位；结合 reasoning 标志和读回，不用显示开关冒充推理。来源：[RPC commands](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc-commands.md)。

Kimi 新版 HTTP：GET /api/v1/models 的 data.items 含 model 别名、provider、max_context_size、support_efforts/default_effort。GET /api/v1/oauth/usage 要同时核 data.kind，HTTP200内的 error 不算成功；usedRatio 是已用0–1，resetAt是RFC3339。POST /api/v1/sessions/{session_id}/profile 的 agent_config 可携 model/thinking，只改目标会话；snapshot 读实际模型/usage。全局 set_default 与 PATCH config 会影响未来会话，不能代替会话选择。无需为查询启动 server；仅用已授权 endpoint/token，禁止 GET provider详情（可能返回储存密钥）。来源：[官方 Server API](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/server-api.html)、[配置](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/config-files.html)。新版 TS 与旧 Python kimi-cli 旗标不同，先核 --help。

Copilot SDK client.listModels() 返回 capabilities、billing、policy；窗口看 capabilities.limits.max_context_window_tokens，effort 看 supportedReasoningEfforts/defaultReasoningEffort（TypeScript 字段，其他语言按类型映射）。session config 的 model/reasoningEffort 和 session.setModel() 属于设置；实际 model.getCurrent 与上下文 metadata 分开读。client.rpc.account.getQuota({}) 是账户；quotaSnapshots 的单位、剩余与 resetDate 以实际套餐字段解释；session.usage.getMetrics 和 --usage-output-file 是会话。来源：[SDK/CLI 对照](https://docs.github.com/en/copilot/how-tos/copilot-sdk/troubleshooting/compatibility)、[SDK 模型类型](https://github.com/github/copilot-sdk/blob/main/nodejs/src/types.ts)、[SDK 用量与额度](https://github.com/github/copilot-sdk/blob/main/docs/features/usage-and-billing.md)。本机 copilot help billing/commands 为只读帮助；copilot billing 不是已核额度查询命令。

### Gemini、Qwen、Goose 与 ACP

Gemini 的 /model 与 --model 选择原生模型；thinkingConfig 属模型生成配置，按对应模型支持参数设置，不臆造 --effort。官方 CodeAssistServer.retrieveUserQuota(req) 调用 retrieveUserQuota，属于认证后端内部接口；不得取凭证拼 curl 或用 Gemini Developer API models.list 推断 CodeAssist 订阅。来源：[模型选择](https://geminicli.com/docs/cli/model/)、[CodeAssist 源码](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/code_assist/server.ts)、[生成配置](https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/configuration.md)。

Qwen 原生 /model、/effort、/context、/stats 分别管模型、思考、上下文、使用统计；effort 会按 provider 映射或限幅，写入后需读回，不能把请求 high 当实际 high。contextWindowSize 为工具的配置认知，不证明后端支持更长输入。来源：[命令](https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/commands.md)、[设置](https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/settings.md)。Goose 的 provider/model 环境选择、输出上限与显示思考开关见 [官方变量](https://goose.vcorp.ai/docs/guides/environment-variables/)；未核原生通用 quota/context/effort 列表，不套别家接口。

ACP session/new/load 可返回 configOptions，优先使用真实 options/currentValue；session/set_config_option 参数为 sessionId/configId/value，返回完整新配置，并跟踪 config_option_update。早期 agents 可能提供 models/availableModels 与 session/set_model；只有本次协议实际暴露时才用，不默认所有 ACP agent 都支持。model、mode 与 thought_level 是不同类别，capabilities/实际响应是准据。初始化、session/new/load 会启动或加载会话，不是无副作用查询已有 TUI。ACP 不保证订阅余额，usage 通知也不等于账户 quota；当前 broker 已封装实际广告的模型/思考/上下文 select；config 是协议观测，configure 用精确configId/value且核返回currentValue，模式/权限不在该入口开放。来源：[ACP 配置规范](https://agentclientprotocol.com/protocol/v1/session-config-options)。

## Inventory 范围：有原生功能也不等于已接入

以下每项仍是本 Skill 的检测/参考对象，未实现现有会话的模型/额度控制；不能为了凑支持率自行安装、启用插件或调用猜测 API。

| catalog 工具 | 已核原生入口或资料 | 上下文 / effort / quota 的边界 |
| --- | --- | --- |
| command-code | 本机 commandcode --list-models、--model、--effort；/model /effort /context /usage；[CLI](https://commandcode.ai/docs/reference/cli) | 原生 --list-models 实查87项；/usage 仅帮助确认，未核独立quota API；现已接入专用 ACP profile；模型/effort 按 managed config 广告值查询/设置，账户 quota 未核实，不把会话消耗当余额 |
| dsh | 本机 dsh --help 只启动 profile；子 app 参数转发；[源码入口](https://github.com/deepseek-ai/deepseek-harness)本次不可访问 | 实际请求 tui profile 帮助返回profile不存在；不替用户安装profile，也不套用其他协议 |
| aider | [官方选项](https://aider.chat/docs/config/options.html)：--list-models '<匹配串>'、--model、--reasoning-effort、--thinking-tokens | 本机 PATH 有入口但实际启动 FileNotFoundError（解释器/安装入口不可用）；不记目录成功。窗口、effort沿官方原生配置，quota依provider |
| amp | [Modes & Models](https://ampcode.com/docs/models-and-subagents) | 模式组合模型、effort、提示与工具，并可能自动分工；不能把 high 模式等同固定型号 High，也未证明满足结对禁子 Agent/不换模型 |
| auggie | [官方 CLI](https://docs.augmentcode.com/cli/reference)：auggie models list --json / --full-info；--model | full-info 包含 effort/cost/default；完整窗口/额度/设置效力需安装版本核验，未封装 |
| openhands | [官方 SDK](https://docs.openhands.dev/) 配置模型/提供方；本次目标 LLM 文档不可读取 | 未核现有 runtime 的目录、窗口/effort 枚举及额度 API，不能编造端点 |
| cline | [官方 CLI](https://docs.cline.bot/cli/cli-reference)：--provider / --model / --thinking；ACP 入口已见文档 | CLI 不等于 IDE 现有会话；窗口/账户额度目录未实查；不因新文档有 ACP 就声称原 adapter 已实现 |
| roo-code | 官方模型文档本次不可读取，未核本机版本 | 四类能力未核，不冒充不存在或已支持 |
| continue | [config.yaml](https://docs.continue.dev/reference)：models 与 defaultCompletionOptions.contextLength/maxTokens/reasoning/reasoningBudgetTokens | 配置不是完整账户目录；IDE 与 cn 分开；未核订阅 quota 查询 |
| windsurf | [原模型文档](https://docs.windsurf.com/windsurf/models)已转至 Devin Desktop 文档 | 不把 Antigravity 的同族后端接口直接套用；现有产品/版本和额度控制未核 |
| trae | [模型文档](https://docs.trae.ai/ide/models)本次返回空正文 | 不能凭 UI 支持选模型推导机器 API；四类控制未核 |
| qoder | [官方资料](https://docs.qoder.com/)；目标模型页本次不可读取 | 未核机器目录、窗口/effort 与 quota；不猜接口 |
| vscode | [Language Model API](https://code.visualstudio.com/api/extension-guides/language-model)：扩展级选取/调用模型，非聊天会话控制 | 编辑器命令和扩展调用不能证明能设置另一个 Copilot/Cline 对话；本 Skill 未接入 |
| zed | [LLM Providers](https://zed.dev/docs/ai/llm-providers)：内置模型来源与外部 Agent 分开配置 | 外部 ACP 自己管理账户/模型；Zed 的目录/余额不能代替外部工具；未接入 |

## 设置与核验

- before: 定位准确工具/实例/账户及原会话，读取真实目录、能力与当前值；只读查询不扩大到配置写入。
- apply: 在原任务授权内使用该工具的真实控制入口，准确传 provider/model、该模型支持的 effort 和需要的上下文设置；不要用自然语言请求“换成某模型”替代控制调用。
- readback: 区分请求值、接口确认值、实际线程/轮次/assistant 元数据；沿原任务的下一次已授权执行核验，不额外付费试跑。被组织策略钳制、回退或参数忽略时如实报告。
- pair: 固定结对模型不变；缺额接替沿 pair-programming。额度查询失败、目录未命中一个 provider、普通忙碌或 timeout 都不足以判模型不可用。新信息在自然边界通知真正受影响伙伴并核实际采用。
- maintenance: 本表覆盖 catalog；新增工具或协议变化时同改本表，注明版本和证据层。私有实查只留本机，不把账户原文、真实会话定位或本机路径写入仓库。

## 本轮实查与一致的封装边界

- date: 2026-10-25；测试仅隔离元数据/参数控制，没有发模型prompt；临时进程均回收；部分Kimi关闭后仍有后代，守护记录descendants_left、退出125且cleanup_complete=true，不冒充正常退出。成功指具体接口与读回，不等于所有账号、所有参数或任务运行都成功。
- wrapper: 已有App Server/Connect/HTTP/Pi/ACP收件封装沿原通道扩展；原来只是检测或SDK参考的工具继续原生方法。Copilot SDK和Kimi HTTP的quota实查成功，但不能塞进它们的ACP通道；Claude SDK同样不能从inbox原始帧调用。
- opencode: 本轮本地原生HTTP和封装均返回完整目录（238个provider、超过8千模型，随目录刷新变化），其中9个provider已连接；目录规模不代表账户有对应额度。models只投影型号/窗口/变体/费用，不返回原始provider密钥或endpoint。
- managed: Pi实查40项并成功读回High；Kimi本机初始默认模型只有thinking=on，这不代表High；隔离会话改选K3后返回low/high/max，封装设置High并读回成功。切换模型可能改变选项，必须按新的回复/通知更新。Copilot ACP本次无模型/effort选择；禁止根据SDK能力替它造选择器。
- cursor: 目标模型、思考档和上下文从实际工具和来源读回。适配未公开能力时查原生设置；保留同一会话 ID 和已确认参数。
- unavailable: Goose/Amp/Auggie/OpenHands/Cline/Continue/相关独立IDE CLI未安装，Roo等没有可用运行接收器；不能声称实际接口已通过。Aider入口不可启动，Dsh缺目标profile；未自动安装或修复客户端。

```bash
# 已有OpenCode服务登记；凭据只在内存使用
coop agents models --provider opencode --endpoint '<loopback URL>'
coop agents models --provider agy
# 同一个已授权broker与其真实会话，不另起实例
coop agents models --provider managed --registry '<registry>' --thread '<id>'
coop agents config --provider managed --registry '<registry>' --thread '<id>'
# ACP的config-id/value来自上一步，Pi用effort/model；不支持的context/额度明确拒绝
coop agents configure --provider managed --registry '<registry>' --thread '<id>' --config-id thinking --value-json '"high"'
```

## OpenCode 当前模型目录

- catalog: GET /api/model，按 location.directory 查询，模型引用为 providerID、id、variant；variants 是数组。agents models --provider opencode --directory PROJECT。完整选择串的第一条斜杠分隔 provider，后续斜杠属于模型 ID。创建固定模型；持续发送保留会话模型，忙碌时不同选择拒绝。

## 可用供应商发生变化

保持原任务和已有配置。确需调整时，核对当前安装的原生目录、账户能力与用户允许的替代范围，记录实际生效的参数。投递未知先查询收件记录，确认未送达后再补发。
