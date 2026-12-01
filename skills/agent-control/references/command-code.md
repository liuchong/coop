# CommandCode：原生历史与本机 ACP 控制

- provider: command-code；产品也写作 Command Code / commandcode，不能按名称当成 Claude Code。
- transport: 官方 ACP stdio，由受控前台 broker 持有；其他进程通过带同用户鉴权的本地 Unix socket 调用。支持发现、列出、创建、恢复、发送、读取及权限待办。
- boundary: 普通 TUI/print 进程、桌面 App、存储历史、ACP broker 是不同形态。没有验证任意已运行 TUI/Desktop 的原生外部收件口，不用新 ACP 进程或恢复历史冒充原实例接管。桌面优先规则仍有效，桌面未接入须明确缺口。

## 先发现和查找

```bash
coop agents discover
coop agents list --provider command-code
coop agents list --provider command-code --scope history --limit 100 --after 0
coop agents read --ref '<历史 ref>' --limit 100 --after 0
```

- discovery: commandCode.managed 列出未过期且 PID/出生身份/socket 有效的本机专用实例；process-name-only 只是进程清点，不是可投递保证。发现和磁盘历史查询均不启动 CommandCode、不调用模型。
- listing: 默认结果 history 为原生持久记录，instances 为各 broker 已加载会话；同一 ID 出现在两处是一个对话的两种视图。历史不推断 liveReceiver、Desktop 可见性或真实创建端；metadata.entrypoint 仅作线索。
- storage: 默认 ~/.commandcode/projects/<原生项目 slug>/<UUID>.jsonl，旁边可有 .meta.json、.prompts.jsonl 等。只读主 v3 transcript 和标题/entrypoint 白名单；不读取 auth/config/providers，不改数据库、凭据或会话文件。--data-home 仅给无 registry 的历史查询，值为含 projects 的原生根。
- bounds: catalog 最多 10000 个会话，目录扫描有限；不支持的格式/不可读文件列入 errors，不把缺项当不存在。历史按 after/limit 分页；read 单文件上限 8 MiB，按最后持久分支回溯父节点，只返回非 meta 用户和助手文字，排除思考和工具输入输出。单条文字超过 32768 字符标 textTruncated；半写入尾行标 incompleteTail。不是模型实时完整上下文，也不是所有分支的全量导出。

## 明确允许新实例后启动

```bash
# 真实项目目录；保持前台。serve 自带 controlled-run，勿再嵌套或 nohup。
coop agents serve --profile command-code --cwd ~/projects/example --ttl 3600
# 自选安装版本时用已核对的 argv 数组；不经过 shell。
coop agents serve --profile command-code --cwd ~/projects/example \
  --argv-json '["./verified/bin/commandcode","--no-auto-update","acp"]'
```

- launcher: 默认 commandcode --no-auto-update acp；不自动安装或升级，不跳过权限。沿 CommandCode 已有原生登录/模型配置，认证失败按实际原因处理，不擅开登录或换身份。
- startup: ready/registry 在 initialize 成功后发布；registry 含私有 token，不打印其内容。公共 discover/ref 只带定位字段。停止/TTL 到期移除该实例 socket/registry，不删除原生会话。
- project: 一个 ACP 进程持有一个项目，支持其中多条会话。不同项目或不同 HOME/配置必须区分实例。未指定 registry 时仅唯一匹配实例可控制，多候选需选定。不能按最新 PID 或标题猜目标。

## 从另一进程创建、发送、读取

```bash
coop agents create --provider command-code --registry '<ready.registry>'
coop agents list --provider command-code --registry '<ready.registry>'
coop agents send --ref '<create/list 的活 ref>' --message '获准的指令'
coop agents read --ref '<同一活 ref>' --after 0 --limit 100
coop agents pending --provider command-code --registry '<ready.registry>'
# 读取该项目原生 ACP catalog，与 broker 已加载列表分开。
coop agents list --provider command-code --registry '<ready.registry>' --scope history
coop agents stop --provider command-code --registry '<ready.registry>'
```

- identity: create 返回 CommandCode 原生 UUID 与同一实例 ref；后续复用，不创建同名替代。--directory 如提供必须匹配 broker.cwd。ACP 未核实 title setter，因此 --title 在创建前拒绝；不能只改旁路元数据声称命名成功。
- send: 一次 session/prompt，先返回 operationId/delivery=submitted-to-managed-worker；read.operations 中同一操作 rpc-returned 且原生 stopReason 说明协议轮次结束，仍按回复内容和权限/错误核实结果。忙时拒绝新普通发送；没有已验证的 steer/queue 映射，不传 --mode，不取消当前工具。--model、--no-tools 等未实现旗标也拒绝，不静默忽略。
- read: 活 ref 的 events 是仅该 session 的 ACP session/update，nextCursor/oldestCursor/eventGap 表明 512 条环形缓冲的完整性；--after 是事件 cursor。附带 history 是该 session 已持久化的文字第一页（独立 nextAfter）；更多页使用历史 read，而不是混用两种 cursor。尚未持久化或读取受限时 historyError 明示，不因此重发。
- permissions: 需要权限时 pending 返回原生请求，只有当前用户授权才 respond；不能自动批准。没有权限请求不代表模型永远不调用工具。工具调用与模型失败按真实消息报告。
- model: 创建后沿 managed config/configure 使用该 session 实际广告的 model/effort 值，配置后读回；固定对话不能中途改模型。本适配不提供账户 quota 保证。

## 重启与恢复同一 ID

```bash
# 原 broker 停止后，沿同项目启动新实例，重新 discover 取新 registry。
coop agents serve --profile command-code --cwd ~/projects/example --ttl 3600
coop agents create --provider command-code --registry '<新 registry>' --thread '<原生 UUID>'
coop agents read --ref '<恢复后的新活 ref>'
```

- resume: 先核原生历史存在且项目匹配，再 session/load；load 只恢复、不自动发送 prompt。原 TUI/另一个 broker 仍可能持有同一存储记录，未确认空闲/释放前不要双写。历史列表不能证明没有其他活跃写入者。
- restart: registry/ref 绑定实例路径、PID 与出生身份；旧 ref 失效就沿原会话重新发现/恢复。禁止把旧 ref 自动转向任意新进程。新 broker 不会自动恢复全部历史。
- unknown: 发送超时、断线或部分结果先沿原 operation/session 和持久历史核实，不能换参数、接口或新会话重发。模型或额度故障不等于 IPC 不通，须分别报告。
- quarantine: 原生 prompt 结果未知时，该 broker 记住原会话并以 turn-unknown 拒绝后续发送；先读原记录确认结局，再按明确授权结束旧 broker、恢复原 ID。不能靠再次 create 或换 ref 绕过此状态。

## 原生依据与验收边界

- sources: [官方 ACP](https://commandcode.ai/docs/acp)、[Sessions](https://commandcode.ai/docs/sessions)、[CLI](https://commandcode.ai/docs/reference/cli)。实际支持以安装版本 initialize/capabilities 及原生格式为准，不能仅凭文档宣称所有版本通过。
- verification: 对专用会话验证发现→创建→两个独立调用进程发送/读取→停止 broker→新 broker 恢复同一 ID→后续发送/读取；同时验证历史不能直接发送、实例/项目冲突和未知结果不重放。隔离协议测试与真实模型回复分开报告；不声称桌面同步或任意旧 TUI 接管。
- actual_acceptance: 2026-11-09，安装版 CommandCode 1.88.0。无 receiver 时只读发现 25 条原生历史；专用会话完成两轮真实跨进程输入/回复，停止 broker 后新实例恢复同一 UUID，第三轮正确回忆首轮口令。三轮均返回 end_turn，原生历史共六条可见消息，工具事件为零；两次停止均移除原 registry。该结果验证本机 ACP/持久恢复，不代表桌面同步。
