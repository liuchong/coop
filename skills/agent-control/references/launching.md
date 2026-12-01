# 本机 AI 工具启动：产品、安装版本与运行形态

本页维护启动方法，不将“能启动”解释成“能给原有对话投递”。启动本机新进程、恢复磁盘历史、连接已有实例是三个不同动作；只查找/通知已有对话时仍先 discover/list/probe。启动授权不自动包含登录、安装、浏览器认证、模型调用、修改权限、结束原任务或开启云端功能。

- desktop: 无特殊要求必须使用桌面版，明确的 CLI/Web/headless 或已确认目标按原目标处理，不静默降级。本机用户已允许为已授权桌面控制使用/启用必要 Bridge，必要时正常重启，无需反复询问同一技术步骤。执行重启前必须保留受影响对话的运行状态，重启后向原对话回复实际结果并沿原 ID 续接；具体流程及调试边界见 [桌面重启与续接](desktop.md#重启前记录与重启后续接)。

## 先用启动目录定位

```bash
coop agents launches
coop agents launches --tool kimi
coop agents launches --tool kimi-legacy --check
coop agents launch-plan \
  --recipe kimi-web --cwd ~/projects/example --port 0 --check
coop agents launch-plan \
  --recipe codex-managed --cwd ~/projects/example --check
```

这两个新命令**只输出 JSON，不启动工作实例、恢复会话或发送消息**。launches 列出 recipe、运行形态、PATH 中各安装路径、已识别的 App 内置 Codex CLI，或已验证的 App bundle；`--check` 明确运行固定 `--version/--help` 元数据命令，不发 prompt。launch-plan 选择一个安装，输出 argv/nativeArgv、cwd、输入方式、前台归属、启动后核验步骤；长驻原生协议/Web 的 guardedArgv 复用 controlled-run，managed 的 serve 自带保护，不嵌套。

不要对输出做 shell eval。用子进程 argv 数组原样执行；普通例子也可人工逐项执行。`runnable=false`、argv=null、missingFeatures 或 unverified-or-incompatible 时先处理准确问题。headless 的 argvTemplate 中 `<PROMPT>` 是未填的授权任务，不是真实输入，不能直接执行模板，也不能借此默认启动推理。TUI 需真实新终端/PTY；不通过终端控制工具向别人的现有 TUI 注入。

## 同产品的多个安装版本

- selection: 版本是“原生程序或 App 的安装身份”，不是模型、provider、工具会话或协议号。launches 输出原路径与 resolved 路径；PATH 同名程序按原生优先级，已知用户指定版本时必须用 --binary/--app 精确选择，不凭版本字符串下载或猜目录。同一工具别名指向不同安装则规划拒绝猜测。
- inspection: 只有 --check 才执行元数据探测。help-verified 证明这个入口及关键旗标可识别，不证明身份登录、协议握手、模型额度、会话创建或完成。stderr 原文不输出；failed、timeout、unlaunchable 原样保留。原生脚本存在且可执行仍可能因 shebang 或 CPU 架构失效。Kimi 还核对根 help 的实现标识，避免 Python 与 TS 的相似 Web 旗标被当成同一协议；无法识别的实现保持 unknown。
- namespace: App、全局 CLI、App 打包的 sidecar/CLI 可以独立更新、使用不同 profile/存储；不能因相同品牌或版本号接近就共享会话、令牌或启动旗标。只有重新发现的原生 receiver 和精确会话 ID 才能支撑投递。
- platform: 桌面 App 自动解析当前仅 macOS，检查 Contents/Info.plist 和产品 bundle ID；OS 的 open 命令是进程启动入口，不是点击/键盘输入。其它平台保留原生启动方法说明，不声称已验证启动命令。CLI 规划是 POSIX PATH/路径；不要在 Windows 上照抄 Unix socket/guard 示例。

```bash
# 精确选择另一个已安装版本，不切全局默认、不改 symlink：
coop agents launch-plan \
  --recipe kimi-legacy-web --binary '<该安装的 kimi-cli>' --cwd ~/projects/example --check
coop agents launch-plan \
  --recipe opencode-desktop --app '<实际 OpenCode.app>'
# 恢复历史必须明确原生 ID；这是新进程恢复，不是向原进程发消息：
coop agents launch-plan \
  --recipe claude-resume --cwd ~/projects/example --session '<准确原生 ID>' --check
```

## 各工具启动方法

表中是原生命令模板，用户目录、项目、模型、账号和 session 均由当前任务选择。不是执行清单，也不要求把每种工具全启动一遍。桌面均可用对应 `*-desktop` recipe 解析真实安装并启动；启动后仍须 discover/probe，不自动新建聊天、进入 Code 标签或安装扩展。

| 工具/安装形态 | 交互或桌面入口 | 本机非交互/协议/Web | 恢复与区别 |
| --- | --- | --- | --- |
| Codex 编程桌面 | coding App bundle → open；常见显示名可能是 ChatGPT | Desktop IPC 沿现有 App；无须为投递另起 app-server | bundle ID 区分普通 ChatGPT；启动不是创建对话 |
| Codex CLI | codex | codex exec --json - 从 stdin 读任务；codex app-server 为 stdio；codex-managed recipe 启动受控 broker | codex resume ID；App Server 恢复用 create --thread ID 协议，不能混成 argv attach |
| Cursor IDE | Cursor App，或本版有效 editor launcher | 现有 Desktop Bridge；实验启用/重启另走 setup-cursor | agent/cursor-agent 是 CLI，不是 IDE Desktop receiver；Bridge 普通重启可用性另核 |
| Cursor Agent CLI | agent；旧发行名 cursor-agent | agent --print TASK --output-format json；agent acp；cursor-managed recipe | 本版 --resume ID 先核 help，旧文档可能是 resume 子命令；不共用 Desktop 列表 |
| Claude Desktop | Claude App；Chat/Code/Cowork 是内部不同场景 | 只有 Code 真正发布的 live inbox 才能既有投递 | 不伪造一个启动参数直接进某个已有 Code 聊天 |
| Claude Code CLI | claude | claude -p --output-format json 从 stdin 读任务；claude -p --verbose --input-format stream-json --output-format stream-json，或官方 Agent SDK | claude --resume ID；stream/SDK 为新调用方拥有的运行，不接管原 TUI |
| OpenCode Desktop | OpenCode App 自己启动其 sidecar | 后续用实际 sidecar endpoint；需要窗口证明时按 Inspector 授权处理 | App 版本与全局 CLI 版本分开，后端历史也不等于当前 Tabs |
| OpenCode CLI | opencode | opencode run --format json TASK；opencode serve --hostname 127.0.0.1 --port 0；opencode web 同旗标；opencode acp | opencode --session ID；attach URL 是新客户端连接已有后端，绝非另开后端代替目标 |
| Antigravity Desktop | Antigravity App | App 自带后台 Connect receiver，启动后再按进程发现 | agy 单独安装，不能用 agy 命令冒充桌面启动器 |
| agy CLI | agy | agy --print TASK --output-format json；agy-stream 或 agy-managed | agy --conversation ID；CLI namespace 与桌面分开，stream-json 不是 ACP |
| Kimi Code 新版 TS | kimi | kimi --prompt TASK --output-format json；kimi acp；kimi web --no-open --host 127.0.0.1 --port 0 | kimi --session ID；--continue 是 cwd 上次会话，不是精确已有进程 |
| Kimi CLI 旧版 Python | 明确选择 kimi-cli 对应安装 | kimi-cli --print --prompt TASK；kimi-cli acp；kimi-cli web --no-open --host 127.0.0.1 --port 0 | 原生 --session/--resume 以 help 为准；旧 --acp 是弃用旗标；旧 Web 不套新 REST/registry 适配 |
| Kimi 消费桌面 | Kimi App | 只提供启动与产品区分，不声称有 Kimi Code 收件 API | 本机 com.moonshot.kimichat 不等于 Code Web；未来 Code Desktop 须核实其实际 bundle/后端 |
| DeepSeek Harness Desktop | DeepSeek Harness App，内部启动桌面 Host | 原生 Host API 沿实际动态 endpoint；不手工运行其私有 Host 入口 | 与全局 dsh Web/CLI 是不同发布与 profile，不复制 Cookie 或模型 key |
| DSH CLI/profile | dsh 由本机默认 profile 决定；显式 tui profile 可能根本未安装 | dsh web --no-open --host 127.0.0.1 --port 0；dsh --profile headless TASK | 不根据 help 示例就假定 tui 存在，不自动 dsh plugin add；已有 Web/桌面控制见专项参考 |
| Pi | pi | pi --print 从 stdin 读任务；pi --mode rpc；pi-managed | pi --session FILE_OR_ID；-e EXTENSION 可显式加载可信接收扩展，新扩展是否真的注册 receiver 单独核验 |
| Copilot CLI | copilot | copilot --prompt TASK；copilot --acp；copilot-managed | copilot --resume=ID；不启用远端导出/云会话/跳审批选项 |
| Gemini CLI | gemini | gemini --prompt TASK --output-format json；当前 gemini --acp；gemini-managed | --resume ID/latest；旧版 --experimental-acp 仅在对应 help 存在时用显式旧 recipe |
| Qwen Code | qwen | qwen --prompt TASK --output-format json；qwen --acp；qwen-managed；新 serve --http-bridge --hostname 127.0.0.1 --port 0 是实验 HTTP | --resume ID；当前 --prompt 已弃用，位置参数可用但会立即启动推理；该实验服务自身会预热 ACP 子进程，不能当成原 TUI 收件口；HTTP 方法目录尚非本 Skill 会话适配 |
| Goose | goose 原生命令按安装版 help | goose acp；goose-managed | CLI 各子命令以本版 help 为准，未安装不自动下载 |
| Command Code | commandcode | commandcode --no-auto-update --print TASK --output-format json；serve --profile command-code --cwd PROJECT | commandcode --no-auto-update --resume ID；跨进程用专用 [ACP 接入](command-code.md)，不是旧 TUI inbox |
| Aider / Amp / Auggie / OpenHands / Continue CLI | aider / amp / auggie / openhands / cn | 启动目录只定位已装 CLI；不猜 SDK、ACP、serve 或参数 | 原生 help 与厂商文档核对后再运行；不能默认启远程托管 |
| Windsurf / Trae / Qoder / VS Code / Zed | 对应实际 App 或本版 editor CLI | 编辑器内的 Copilot/Cline/Roo/Continue 等扩展随 host 启动/启用 | 启动 IDE 不证明扩展 Agent 有会话收件口；未配置扩展不自动安装 |

原生 one-shot 可以通过 argv 接收当前授权任务；它和“往已有会话发送消息”用途不同。优先使用已支持的 stdin 或协议，含秘密的大段输入不放命令行。launch-plan 不接受 prompt 正文，也不提供任意 extra-args/permission override；需要具体模型时先依本版原生目录与授权选择，不能全局默认、Fast 或跳审批。

## 托管与既有实例不能混用

agent-control 是供调用 Agent 使用的本机工具，可以在当前用户明确授权后启动新本机进程；serve 是这个明确的托管入口。managed recipe 的 argv 复用已有 serve，ready 后 create/resume→send/read，保留 registry、所属进程树和 TTL。nativeArgv 只是协议的原生启动方法，不能丢掉 broker/guard 或把 stdout 当公开 HTTP。

常驻消息路由组件通常另有稳定身份、授权、幂等台账和恢复职责。它可以复用进程身份、端口发现、原生协议字段和证据分层等事实，但能否启动进程、能否托管、谁选择目标、是否保存状态必须由其自身规范决定。调用方 Skill 的显式启动例子，不能被自动投递组件拿来作离线替代/重试策略；查询不启动、消息不隐式创建，未知投递结果不重放。不要把另一系统的短期 ref、进程 epoch、配置或凭据直接互换。

## 启动后的可用性检查

1. 核对本次确实允许启动，确定实际 installation、cwd/profile 与预期形态。已有目标只做只读发现，不能因离线自动套启动 recipe。
2. 原生启动长驻 Web/协议或未知重型 TUI 时按 controlled-run 管理本次树；managed 仅运行 serve 本身。不用 nohup、后台脱离、登录自启或全局 pkill。
3. 核对真正的 PID/出生、实际 listener/registry 和协议握手；port 0/default 只是输入配置，禁止把它直接写成可投递 endpoint。Web 无需窗口时用确有 --no-open 的命令；OpenCode web 可能打开浏览器，改用 serve 时必须符合原需求。
4. 只有 receiver 成功，才单独执行允许的空会话 create 或明确 resume；输入和模型调用仍是另一个动作。失败或超时先读原生状态，不因进程退出就重复建/发。
5. 停止只针对本次拥有的实例并核清理；借用的客户端不随调用方结束而关闭。旧 ref 在重启后重新发现，不悄悄换实例。

## 本机核对与外部依据

2026-10-28 元数据核对包含 Codex CLI 0.163.0、Claude CLI 2.1.267、OpenCode CLI 1.18.30、agy 1.4.7、Pi 0.80.3、Kimi TS 2.3.3/Python 1.49.0、Copilot 1.0.82、Gemini 0.46.0、Qwen 0.23.4、DSH CLI 0.1.1-rc.2、Command Code 1.88.0。App 元数据独立核对；本机编程 App 打包 Codex CLI 元数据为 0.164.0-alpha.11.1，独立于 PATH 的 0.163.0；目录会分别列出，不能混用版本号。新 CLI 包装目录与旧版 Contents/Resources/codex 两种已知位置只在准确 coding bundle 内探测，均需文件实际存在且可执行。这些不是版本约束或最新版本承诺。

本机 Cursor agent/cursor-agent 别名指向同一安装，其包装运行时返回 CPU 架构错误；PATH 的 cursor 包装器未识别已有 IDE。Aider 文件入口存在但无法启动。DSH tui profile 缺失，headless/web help 可读。这些失败没有通过换版本、安装依赖或改全局配置“消除”。元数据通过不等于本轮启动推理、登录或消息验收；本轮启动目录本身不运行任务，已有实机接入证据见各专项参考。

依据以对应安装版 help 为先，配合 [Cursor ACP](https://cursor.com/docs/cli/acp)、[Claude 本机非交互](https://code.claude.com/docs/en/headless)、[OpenCode CLI](https://opencode.ai/docs/cli/)、[Kimi 新版命令](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html)、[Gemini CLI](https://geminicli.com/docs/cli/cli-reference/)。更多工具官方入口在 catalog；文档或命令名字存在不证明某个实例有活收件口。

## Kimi 桌面 Work

- recipe: kimi-desktop 启动原生 Kimi App 后，以 provider=kimi-desktop 发现已存在的 Work daimon；普通 Chat 与 Work 同属一个 App，启动 App 不等于创建 Work 对话。旧 kimi-chat-desktop recipe ID 保留兼容，含义按当前 Work 能力说明。
- distinction: 无需 CDP 或新增常驻桥接；动态端口、原生 state 和重启 ref 规则见 [Kimi 桌面](kimi-desktop.md)。它不使用 kimi-web 的 server registry 或全局 CLI 的 Code home。
