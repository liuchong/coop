# 发送模式与准确参数

- select: 先确认精确 ref、接收工具及形态、当前状态和本次意图；已有上下文不足时，由发送方 AI 只读查看对方最近增量、当前工具/阶段及待收事项，再结合信息何时会被用到选 steer/queue，不只看 busy 或紧急程度。信息已足够时不重复探测，不另发询问消息或扫全历史。状态未知不能假定很快 idle、无条件 queue；按实际支持的接口处理限制。表内参数属于 coop agents send，不是各厂商 CLI 的通用参数；同名 --mode 在其他命令中可能指工作模式。
- handoff: 需要依赖对方交回才能推进时，按 [提醒循环](../../pair-programming/references/communication.md#提醒循环) 将提醒放在实际任务或结果的正文内，仍携带统一 Identity。steer、queue、start 只控制原生接收时机，主动交回、等待与核收由双方按工作项执行。
- timing: steer 是将新输入送到原生支持的运行边界，不等于立即抢占当前工具；queue 通常延至当前轮结束；start 开始新轮，不能当作对忙碌轮次的插入。实际开始时间仍受工具边界、权限、额度及运行状态影响。
- receipt: 参数合法、队列写入、恢复请求和退出 0 都不自动证明原生接收，更不证明执行。Codex 默认桌面 send 可以有界加载既有原 ID 后再投递，history 旧通道不提供加载；正文未写出报 not-sent，可能写出但无回执报 unknown，核原目标后才决定下一步。不能把 codex queue --resume 的 could not resume 包装成完成，也不因失败换目标重发旧正文。
- queue_position: 等整轮结束/WHEN_IDLE 的 queue 是施工结束后的待办入口。很多编程任务整轮很长，queue 几乎相当于“施工期间不执行”；不能把工具返回或下一次模型调用当成它必然会消费的机会。只对明确留到当前整轮结束后的事项选 queue；施工中的交接、反馈和解阻选择该形态已支持的 steer。表中的协议默认 queue 只是接口事实，不能直接当结对调度建议；无 steer 的形态如实说明及时接收缺口，不用 force/取消模拟。
- settings: 不是所有工具都“与桌面设置无关”。Antigravity 的这条 RPC 显式指定 deliveryStrategy；Cursor 普通 Bridge 提交会读取原生排队设置。未映射模式的工具不能凭 async、priority 或成功退出推断排队/插入时机。
- safety: 不通过 abort、杀进程、重启或 force 模拟不打断 steer。不支持的模式写入前明确拒绝，不忽略参数、不盲目退回另一模式。不能为了发通知改用户设置或固定结对模型。
- pacing: 按 [结对消息节奏](../../pair-programming/references/communication.md#合并消息与接收方忙碌时的处理) 合并差异，并保证长任务本轮内能接收。派工、交回、解阻、纠错及必要协调对当前工作有用时使用原生 steer，不限紧急情况；纯进度可合并或不发。queue 只用于明确留到当前整轮结束后的事项；本轮要用的信息不能排到施工结束。Codex send 同一原生 ID 跨进程互斥、接受或结果未知后至少间隔 30 秒，拒绝为 not-sent、不入队、不自动重试；发送者在短合并窗口后下一可用边界核对并交回，不改 scope/transport 绕过、不每 30 秒催同一句。

## 全部发送适配

下表以当前封装和已核对的原生接口为准；同一产品的不同形态分别列出。省略模式的默认值不统一。

| 工具 / 接收形态 | 正确的 send 参数与默认 | 原生调用与运行边界 |
| --- | --- | --- |
| Codex Desktop owner | 空闲 --mode start；活跃时本轮必要交接/协调 --mode steer，不限紧急情况；默认 start；不支持 queue | thread-follower-start-turn / thread-follower-steer-turn；owner 快照拒绝 busy/start 和 idle/steer。显式 --scope history 的轻量旧 owner IPC 只允许必要的 --mode steer；start 返回 unchecked-start，因为轻量 probe 不证明空闲 |
| Codex Desktop 显式 App Tools 路径 | 不带 --mode | 沿该路径原生发送，不把 owner IPC 的模式选项套过来 |
| 托管 Codex App Server | 普通/空闲 --mode start 或省略；活跃 --mode steer；不支持 queue | turn/start；插入先 thread/read 查唯一 inProgress，再 turn/steer 绑定 expectedTurnId，竞态失败不回退 start |
| Antigravity Desktop | --mode steer；明确等整轮结束用 --mode queue；默认 steer；不支持 start | SendUserCascadeMessage：steer → MESSAGE_DELIVERY_STRATEGY_NEXT_INVOCATION，queue → MESSAGE_DELIVERY_STRATEGY_WHEN_IDLE；请求显式指定策略，不读取 GUI 排队偏好来选择。保留原 userConfig，不取消当前工具 |
| Cursor Desktop 原生服务 | 不带 --mode；忙碌返回 not-sendable | submitMessage，保留模型和权限；没有经验证的 steer/queue 映射，不取消当前轮 |
| Cursor Desktop Bridge | 不带 --mode；显式 queue / steer / start 均拒绝 | sendMessage 普通提交；忙碌时原生队列设置及 steering 可用性参与决策。force=true 绕过队列，可能中断当前工作，不能当 steer；需确保不打断时等目标空闲再发 |
| Pi 托管 RPC | 空闲普通发送可省略；运行中 --mode steer 或 --mode queue；不支持 start | prompt：steer → streamingBehavior=steer，queue → streamingBehavior=followUp；省略不设该字段，broker 忙时拒绝普通发送；原生运行边界及批处理设置仍有效 |
| DSH Desktop / Web | --mode queue 或 --mode steer；默认 queue；不支持 start | 原生 prompt.mode 同值；是否已执行须读回，不改运行中模型 |
| Kimi Code Server / Web（provider kimi-web） | --mode queue 或 --mode steer；默认 queue；不支持 start | POST sessions/{id}/prompts；steer 对返回的唯一 promptId 再 POST prompts:steer，已 running 无需第二步。第二步失败仍 accepted + partial，保留 promptId，禁止重发正文 |
| Claude Code inbox / 可发现原生 inbox 的 Desktop Code | 不带 --mode | 固定 priority=next；工具间读取，但接收方可 hold/refuse；只有 transport-written-unconfirmed，无消费回执。不推广到 Desktop Chat/Cowork |
| OpenCode Desktop / 本机 Server HTTP | --mode steer（默认）或 queue | POST /api/session/{id}/prompt 的 delivery；返回持久 inbox/messageID，消费和回复另读 |
| Kimi Desktop Work | 不带 --mode | 桌面原生发送；当前没有映射的模式选择，不套用 kimi-web 的 REST 选项 |
| 托管 ACP：Cursor CLI、Kimi ACP、Copilot、Gemini、Qwen、Goose、CommandCode、acp-custom | 不带 --mode | session/prompt；broker 普通发送忙时拒绝，无已映射的中途插入模式；不把厂商交互界面功能当作 ACP 保证 |
| agy 托管 stream-json | 不带 --mode | 沿本机托管流发送；忙碌或未解决的活跃轮次不盲目再发。原生交互 queuedMessages=send-immediately / Alt+M 不证明此接口有同样能力 |

- inventory_only: catalog 中的 claude-managed、aider、amp、auggie、openhands、cline、roo-code、continue、windsurf、trae、qoder、vscode、zed 当前仅清点，不具有本封装的既有会话发送保证；doubao-desktop、qianwen-desktop 当前 unsupported。不能因为查得到安装或模型目录就替它们编造 send 参数；新增接入先核该版本原生接口。

## 命令用法

以下 ref 必须来自本轮实际发现。只执行符合该目标形态和状态的一条，不把多条示例顺序发送；./instruction.txt 是已准备的获准正文，不据此在任意目录创建临时文件。

```bash
# Antigravity Desktop：下一次模型调用前接收（默认值也相同）
coop agents send --ref '<Antigravity ref>' --mode steer --message-file ./instruction.txt
# Antigravity Desktop：明确等当前整轮结束
coop agents send --ref '<Antigravity ref>' --mode queue --message-file ./instruction.txt
# Codex owner：已核实活跃，向当前轮插入
coop agents send --ref '<Codex owner ref>' --mode steer --message-file ./instruction.txt
# Codex owner：已核实空闲，开始下一轮
coop agents send --ref '<Codex owner ref>' --mode start --message-file ./instruction.txt
# Pi RPC、DSH 或 Kimi Web：仅在对应行支持且需要插入时使用
coop agents send --ref '<对应接收方 ref>' --mode steer --message-file ./instruction.txt
# Cursor Bridge / Claude inbox / Kimi Work / ACP / agy：无模式参数
coop agents send --ref '<对应接收方 ref>' --message-file ./instruction.txt
```

## 证据与失败处理

- receipt: 退出码 0、accepted、submitted、queued 或 operationId 只分别证明命令/接口接受；不是模型已消费、业务已执行或工作已完成。按对应适配 read/wait/events 核对原消息与处理结果；Claude inbox 当前缺消费 ACK，如实未确认。
- unknown: 发送超时、未知或部分成功时保留唯一消息/操作标识，先沿原会话核对，不能换参数、接口或新对话重发正文。只读 probe/read 失败且尚未发本次消息，与发送未知分开处理。
- evidence: 本轮核对全部适配的实际分派与默认值；协议映射和拒绝边界以本机隔离集成/保护测试验证，未为此给所有真实工作会话发试验消息。Cursor 3.27.22 原生 Bridge 的 ignoreQueuing / forceSubmit、队列设置判断和可能 abort 路径已读安装实现；Antigravity 2.28.2 的枚举已核安装后端。升级后按实际版本复核，不把本机实现当永久公开协议。
- implementation: 控制层、协议适配与测试源码为 Eliscript，编译后由 Bun 执行；各 AI 工具仍运行各自原生程序。

原生依据：[Codex App Server](https://learn.chatgpt.com/docs/app-server)、[Pi RPC](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc.md)、[Kimi Server](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/server-api.html)、[Claude 跨会话消息](https://code.claude.com/docs/en/cross-session-messaging)、[agy 设置](https://antigravity.google/docs/settings?tab=cli)。私有 Bridge/RPC 另以安装版本实现为依据，公共文档不能替代其核验。

## OpenCode 当前桌面接口

- mapping: send --mode steer/queue 直接映射官方 prompt.delivery；省略时 steer。长任务需要的派工、结果与解阻合并后 steer，明确整轮结束后才执行的事项 queue。读回原生 messageID、inbox 与 renderer 状态确认接收，不能凭 accepted 声称模型消费；未知先查原记录，不自动重发。
