# 本机新托管实例：ACP、Codex App Server、Pi RPC、agy stream-json

此处 managed/headless 仅指本机启动并管理的进程，不是 Cloud Agent。不得用于创建或控制云端后台任务、云端执行环境或远程主机 Agent；本机工具调用在线模型仍遵守原模型、额度和发送授权。

agy 的原生 init/result、多轮收件、单会话限制和恢复示例见 [Antigravity / agy](antigravity.md)。它不是 ACP，不接受通用权限响应。`serve --profile agy` 内部受控运行，外部不要嵌套 controlled-run。

这一模式启动**新进程**。恢复某历史session，也不是接管那个已运行的终端或桌面。用户只要既有实例时，先走desktop/live-inbox接口，不能偷换成serve。

## 使用步骤

在现有项目目录执行（示例目录需真实存在）：

```bash
coop agents serve \
  --profile codex-cli --cwd ~/projects/example --ttl 3600
```

serve是前台服务，自动进入相邻controlled-run的独立进程树监控，启动后输出ready和registry。保留这个终端/有界工具session；不nohup、不双fork、不安装daemon、不随意把它变成登录项。TTL默认一小时，最大一天，父执行器还设有收尾期限。依赖缺失则停止，不退回无监控执行。

另一个调用者可以自动发现：

```bash
coop agents discover
coop agents create --provider managed --registry '<registry>'
coop agents list --provider managed --registry '<registry>'
coop agents send --ref '<managed ref>' --message-file ./instruction.txt
coop agents read --provider managed --registry '<registry>' --after 0
coop agents pending --provider managed --registry '<registry>'
coop agents stop --provider managed --registry '<registry>'
```

`list`只列本broker实际create/resume的会话；不号称工具全局所有会话。多broker必须指定registry。状态默认`~/.local/state/assistant/agent-control/managed/`；可用`COOP_CONTROL_STATE`设为更短的私人持久目录。目录0700、socket/registry0600，同用户token只在registry中；discover/ref不含token。停止移除本实例文件，保留其它实例。

`send`立即返回operationId，不阻塞等模型。`read.result.events`最多保留512条，带单调cursor；及时消费，不当成永久完整transcript。当前不重建流式全文。operation的rpc-returned表示协议请求返回；ACP的prompt返回stopReason较接近该次turn结束，Codex/Pi ACK还需native事件完成。后续原生事件仍可能报告错误，不根据ACK宣布完成。

## Profiles

已有 broker 的元数据与模型控制沿同一 registry，不再启动一个替代实例：

```bash
coop agents models --provider managed --registry '<registry>' --thread '<id>'
coop agents config --provider managed --registry '<registry>' --thread '<id>'
coop agents configure --provider managed --registry '<registry>' --thread '<id>' --config-id thinking --value-json '"high"'
coop agents usage --provider managed --registry '<registry>' --thread '<id>'
```

- selectors: ACP 的 config-id/value 必须来自该会话实际 configOptions，模型、思考和上下文只暴露已有选项；不是所有 agent 都有 thinking/high。Pi 的 ID 为 model（值为 provider/model）与 effort，context setter 不存在。示例 thinking/high 仅在真实目录存在时使用。
- observation: ACP config 是初始配置、最近保留的 config_option_update 或设置回复的观测；没有强制实时读取 RPC，不假称任意时刻全局真值。配置更新返回 requestedValue/appliedValue/confirmed；clamp、忽略或缺读回不能记成功，不自动试其他值。
- quota: 托管 Codex 沿同 peer 查 model/list、账户限额；Pi usage 为会话消耗、accountQuota=null；ACP/agy 无通用账户 quota，返回 unsupported。Copilot 的 SDK quota 不属于它的 ACP 收件通道；Kimi HTTP quota 同理。
- boundary: configure 要精确已注册会话，拒绝 busy 时写入，不控制 mode/permission/allow_all，不绕过固定结对模型。当前只有其他原生接口而无相应会话适配的功能继续用原生命令，遵守既有一致性。

| profile | 协议 | 默认argv | 行为 |
|---|---|---|---|
| codex-cli | App Server JSONL | codex app-server | initialize→initialized，thread/start或resume，turn/start |
| cursor-cli | ACP JSON-RPC | agent acp | initialize；可显式authenticate；session/new/load/prompt |
| kimi | ACP | kimi acp | 同ACP流程 |
| copilot | ACP | copilot --acp | 同ACP流程 |
| pi | RPC JSONL | pi --mode rpc | get_state、new_session、prompt、持续事件 |
| gemini | ACP | gemini --acp | 当前原生旗标；旧版 --experimental-acp 需核本版 help 后显式覆盖 |
| qwen | ACP | qwen --acp | 原生ACP |
| goose | ACP | goose acp | 原生ACP |
| command-code | ACP | commandcode --no-auto-update acp | CommandCode 原生会话；专用 provider 支持历史/活实例区分，见 [接入](command-code.md) |
| acp-custom | ACP | 用户提供 | 相同客户端，适配其它真正的ACP agent |

argv以数组提供，不进shell，避免注入。当前版本的启动旗标以安装版help/官方文档为准；可以覆盖内置命令，不修改全局配置：

```bash
coop agents serve \
  --profile acp-custom --cwd ~/projects/example \
  --argv-json '["my-acp-agent","--stdio"]'
```

这是格式示例，`my-acp-agent`不是预装命令。Gemini、Qwen、Goose已有文档对应的profile（分别是gemini --acp、qwen --acp、goose acp）；旧版本不符时先核对本版launcher，再填覆盖数组；没有公开协议的程序不能因指定acp-custom就变成ACP。没有自动安装/npm下载未验证第三方adapter。

### 认证

沿用工具原生登录/环境，不在命令行塞API key。Cursor官方协议包含cursor_login认证方法；可启动时加`--auth-method cursor_login`。其它ACP方法以initialize响应为准，提前按本机登录流程完成。认证失败报告失败，不自动启动浏览器/跳过权限。

### 恢复历史

```bash
coop agents create --provider managed \
  --registry '<registry>' --thread '<existing history ID>'
```

Codex用thread/resume，ACP用session/load（需agent支持load）。仅载入到本broker，不影响另一原始实例。Pi每个broker只保留一个当前会话，new_session后由get_state读取真实sessionId，扩展取消会报错；第二个会话需另起broker，以免旧ref发到新会话。Pi当前不支持此命令resume；需要明确的session-file启动配置，再核对原生get_state，不能用不相关UUID冒充。

## 双向请求和权限

stdout由reader thread持续消费，request/response按ID关联；stderr不解析为协议且不转储到共享日志。未知文件/terminal客户端方法返回-32601，并且initialize声明客户端不提供fs/terminal能力。

以下请求保留在pending等待当前用户/调用者按权限处理：ACP session/request_permission，Cursor ask_question/create_plan，Codex commandExecution/fileChange批准及requestUserInput。**不自动approve、不会把跨Agent文本当人的授权。** 没有回答时工作可能阻塞；先读取pending，查看具体method、options、命令/文件，然后仅在当前授权允许时明确respond：

```bash
# ACP取消示例，不批准工具
coop agents respond --provider managed \
  --registry '<registry>' --request-id '<pending ID>' \
  --result-json '{"outcome":{"outcome":"cancelled"}}'
```

允许某选项时optionId必须来自该请求的options，不能把所有工具套用同一个allow字符串。Codex result结构不同，按对应method的官方App Server schema。Cursor问答/plan结构也不同。Pi extension_ui_request当前作为事件展示，没有交互响应适配；需交互的扩展不适用于这一最小broker，应关闭该扩展或扩展本Skill，并如实说明。

同一broker普通send仅允许一个待返回的prompt RPC；busy不等于原生模型空闲。显式 `--mode steer` 对 Pi/Codex 允许在原操作未返回时插入，不释放原操作的 busy 状态。Pi 将 prompt 的 streamingBehavior 设为 steer；`--mode queue` 则设为 followUp。Codex 先 thread/read 核对唯一 inProgress turn，再用它的 expectedTurnId 调用 turn/steer；原生轮次变化时拒绝，不回退 turn/start。ACP 和 agy stream-json 没有映射的发送模式会明确拒绝。每条消息仍有独立 operation，须 read 对应结果，不能用提交 ACK 代替原生完成事件。

## 停止、失败和边界

- stop只结束本Skill自己托管的进程。不要用它结束另一个用户工作实例。
- 正常退出关闭子进程及自己的socket/registry；controlled-run只回收本次所属后代，不管理其它原有App。
- 请求超时/进程EOF返回delivery=unknown；先读events/目标状态，不自动重新prompt。
- create失败可能已创建会话；不自动resume成新建、不自动再建。
- 事件ring是有界内存，没有完整持久事件journal；重要结果由调用者保存到私人证据文件。
- 无权限提升、无Fast mode、无sandbox旁路、无默认全自动批准。

协议依据：[App Server](https://learn.chatgpt.com/docs/app-server)、[ACP初始化](https://agentclientprotocol.com/protocol/initialization)、[Cursor ACP](https://cursor.com/docs/cli/acp)、[Pi RPC](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc.md)。这些公开接口说明托管子进程能力，不证明能向任意已有TUI注入。

额外launcher依据：[Gemini CLI reference](https://geminicli.com/docs/cli/cli-reference/)、[Qwen architecture](https://qwenlm.github.io/qwen-code-docs/en/developers/architecture/)、[Goose ACP](https://goose.vcorp.ai/docs/gdk/acp/)。

## Codex 持久历史与桌面

- default: 未特别要求时优先 [Codex Desktop](codex-desktop.md)，不为结对默认启动短暂 broker。显式 managed 仍用于用户选择的 CLI/headless 场景。
- title: managed Codex create --title 调用原生 thread/name/set；重命名失败保留已建 ID/partial，不重建。其它协议未映射标题时明确拒绝，不静默忽略。
- visibility: managed 返回 desktopRegistered=null、desktopVisibility=unverified；这不是没有历史或桌面永远不可见。broker 停止只关闭执行入口。原 ID 可读取/命名；只有 App 可安全识别来源项目时才能 register 移动，旧未归属线程可能拒绝，不宣称通用迁移已经打通。
