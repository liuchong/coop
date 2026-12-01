# 能力目录和发现规则

本目录只覆盖本机 AI 工具及本机控制接口；managed、headless 和 server 均不表示云端托管 Agent。任何 Cloud Agent、云端后台任务或远程主机 Agent 功能均在范围之外。本机工具调用在线模型、查询模型目录和账户额度，仍按原能力与授权执行。

## 阅读方式

模型目录、上下文、思考档位、账户额度及选择控制另见 [原生能力矩阵与命令](model-controls.md)；catalog 的 modelControls 标明当前只读封装，不能由 send/create 能力推断模型或额度 API 已实现。

`catalog` 是机器可读目录，目录在 `resources/agent-policy.json`。此文解释能力层级，不能把目录收录理解成全部实现了现有实例控制。产品升级后以本机安装版、运行协议与官方最新版为准，必要时更新本机安装；直接替换过时实现，不为旧版兼容限制新版。

| 工具 | 已有实例 | 可执行脚本能力 | 限制 |
|---|---|---|---|
| Codex/ChatGPT 中的本地编程会话 | 原生 App Tools pipe，默认桌面 | projects/list/create/register/probe/send/read/wait；名称与项目读回 | 不含普通 Chat/Dot/Cloud；创建需已保存项目根；已有任务 probe/read/send/wait 默认直连 owner IPC；创建/项目管理的 App Tools 跨宿主路径才可能需鉴权转发；见 [桌面接入](codex-desktop.md) |
| Codex CLI | 普通 TUI 无通用收件口承诺 | managed App Server initialize/thread/turn/read | resume 是恢复历史，不接管原 TUI |
| Cursor Desktop | 原生 local repository / 临时本机 Inspector | 自动发现、list/probe/create/read/send；原生标题与项目读回 | 显式 --allow-inspector；已知本地单根项目，忙碌拒发，未映射模型/steer；显式 Bridge 仍仅 list/probe/send；见 [接入](cursor.md) |
| Cursor CLI | 普通 TUI 无 attach | managed `agent acp` | 新子进程，与 Desktop 分离 |
| Claude Code CLI | live inbox | `claude agents --json`、socket 定位、一次发送 | 写入无 ACK；hold/refuse、余额、权限照常有效 |
| Claude Desktop Code | 条件支持同种 inbox | 若它真实发布 inbox，可用同一接口 | 消费 Chat/Cowork 不等于 Code；不能由 CLI 列表推断 Desktop |
| OpenCode Desktop | 官方服务登记 + GUI host API | 自动发现、list/probe/create/register/send/read、steer/queue、原生窗口同步 | 桌面插件随 App 生命周期；不使用 Inspector 或 UI 操纵 |
| OpenCode serve/CLI 后端 | HTTP | 服务登记、健康、分页历史、send/read/create | server history 不标注 desktop-origin |
| Antigravity Desktop | 已有 language_server Connect HTTPS | 自动发现/list/probe/create/send/read，标题/项目读回，原生 renderer 同步 | 2.34.0 同实例内存认证；renderer 需 --allow-inspector，临时接口用完关闭；见 [说明](antigravity.md) |
| agy CLI | 任意原生 TUI 自动鉴权未验证 | own-namespace 历史 list/read；managed stream-json create/send/read/resume | 独立安装/存储；新进程恢复不等于原 TUI attach |
| Pi | 普通 TUI 无通用 attach | managed `pi --mode rpc` | RPC ACK 与 agent_settled 不同 |
| Kimi Code | 普通 TUI 无通用 attach | managed `kimi acp` | 旧 kimi-cli 版本可能不支持 |
| Kimi Desktop Work | 原生 runner state + 桌面自带 daimon WS | 自动发现/list/probe/create/send/read；无需 CDP 或重启 | 仅 macOS client-origin Work，对话列表不等于已显示窗口；见 [接入](kimi-desktop.md) |
| 豆包 / 千问桌面 | 当前不支持现有实例控制 | 不实现 create/send adapter | 重启/CDP 候选、内部 Mojo、历史缓存不计为已接入；Qwen CLI 分开 |
| Kimi Web | 原生 registry + REST | 自动发现、多实例 list/probe/create/send/read | token 不进入 ref；不等于 TUI attach；见 [接入](kimi-dsh.md) |
| DSH Desktop / Web | 精确进程、listener、原生 HTTP | 各自 provider 的发现与对话收发 | 共享历史不证明桌面归属，协议/凭据分实例；见 [接入](kimi-dsh.md) |
| GitHub Copilot CLI | 普通 TUI 无通用 attach | managed `copilot --acp` | 认证与版本要求照常 |
| Gemini CLI / Qwen Code / Goose | 不声称已实现已有 TUI 收件 | 内置 managed ACP profiles；可用 acp-custom 覆盖 | 文档旗标已核对，安装版本与认证仍需匹配 |
| Aider | 未验证既有 TUI 收件 | 检测；官方 scripting 可启动独立 run | `--message` 不是向原窗口注入 |
| Amp / Auggie / OpenHands | 未接入既有 receiver | 检测；按厂商 SDK/API 接入 | 不猜服务地址或凭据 |
| Cline / Roo Code / Continue | 未接入 IDE 会话 API | 产品检测范围依赖进程；参考扩展文档 | VS Code IPC 不等于这些扩展的聊天协议 |
| Windsurf / Trae / Qoder | 未验证桌面收件 | 检测入口/文档 | 没有接收口时明确 unavailable |
| VS Code / Zed | 编辑器主机 | 检测、可另托管 ACP | 打开文件、deeplink 不证明送达某聊天 |
| CommandCode / Command Code | 原生 v3 历史 list/read；任意旧 TUI/Desktop 无接管保证 | command-code 专用 ACP profile/provider 支持创建、恢复、发送、读取和跨进程发现 | 不支持 ACP title/mode，见 [接入](command-code.md) |
| 任意真实 ACP stdio agent | 不自动 attach | acp-custom 可托管 | argv 必须来自当前版本，initialize 协商为准 |

`discover.inventory.binaries` 是 PATH 中的可执行文件；`processes` 是有限产品名匹配的进程，不保证覆盖所有 Electron helper/扩展。`catalog` 的 inventory 产品可能没有独立进程可辨认。**完整会话列表只能来自产品的 receiver registry / server / runtime，不能从进程名推出来。**


## 有没有统一规则

统一的是发现顺序，不是固定端口或通用 API：

1. 优先稳定公开 protocol：HTTP/OpenAPI、App Server、ACP、RPC。
2. 现有客户端查同用户 manifest/registry → PID/创建时间 → socket/listener → 协议身份；不扫任意端口并试密钥。
3. 进程树/lsof 可定位 sidecar 和监听端口；端口只是候选，需鉴权后的健康与身份验证。
4. app 的内部 IPC 有的只负责单实例锁/打开文件/导航，没有聊天 API。不能因为有 socket 就声称能发指令。
5. 没有公开收件口时，私有运行时只能显式启用、限定版本、验证结构；失败停止，不能自动猜帧。
6. 无法定位已有接收器时，报告 unknown/unavailable；除非用户允许，不用新进程、历史 resume 或另建对话替代。

脚本能快速定位已知规则，通常不需要模型逐次逆向；但未知产品或升级会改变协议，无法写出“任意 Agent 自动发现并控制”的通用算法。

## 三个容易混淆的身份

- `creationOrigin`：最初由桌面、CLI、SDK 还是迁移创建。很多共享数据库没有这个字段；返回 null。
- `scope=desktop-open`：现在某个实际窗口 Tabs 打开的 server/session。与创建来源无关。
- `scope=history` / `stored-history` / `managed` / `live-inbox`：分别是后端历史、磁盘快照、本 Skill 托管进程、可发现的活收件 socket。

Codex source 字段只是记录来源线索；有 CLI 历史不代表 Desktop 列表一定呈现它。Desktop 的项目、归档、remote host、加载状态和 UI 过滤还影响展示。OpenCode 同后端的桌面/CLI/SDK 通常共享 session；应使用窗口+server+endpoint+session 组合，不能二分所有历史。

## 官方入口

- [Codex App Server](https://learn.chatgpt.com/docs/app-server)：线程与 turn 的公开集成协议；不是私有 Desktop IPC 的文档。
- [Cursor ACP](https://cursor.com/docs/cli/acp)：CLI stdio JSON-RPC 与授权请求；不是 Desktop Bridge 稳定性承诺。
- [Claude cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging)：同机/跨机范围与收件策略。此 Skill 原始 socket 帧仍需匹配安装版本。
- [OpenCode server](https://opencode.ai/docs/server/)：HTTP server 集成；桌面窗口控制另沿官方 GUI host API。
- [ACP protocol](https://agentclientprotocol.com/protocol/initialization)、[Pi RPC](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc.md)、[Kimi IDE/ACP](https://www.kimi.com/code/docs/en/kimi-code-cli/guides/ides)、[Copilot CLI](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference)。

其他产品 docs 在 catalog 对应行；这些链接是进一步定位入口，不是本 Skill 已验证它们支持现有桌面注入的证据。

## 启动方法

按 [产品、安装版本和运行形态](launching.md) 使用只读 launches/launch-plan。启动目录与会话控制能力独立：有启动 recipe 不等于有已有会话收件口或模型已经可用；同产品不同安装不自动替换。

- desktop_first: 未明确指定其他形态时优先桌面；桌面不可用不静默降级 CLI。Codex --scope history 保留历史/旧 IPC，默认 list 是 App 可见任务；上限和证据层如实记录。
