# 使用手册

## 先选对会话

```sh
coop agents catalog
coop agents discover
coop agents list --provider codex --scope desktop
coop agents list --provider antigravity
```

`catalog` 列适配入口，`discover` 检查当前机器。继续从目标工具的列表选精确项目、会话名和原生 ID。有重名时，以项目、实际路径和原生 ID 核对目标。选中列表返回的 `ref` 后复用它：

```sh
coop agents probe --ref "$target_ref"
coop agents read --ref "$target_ref" --limit 8
```

工作交给已有会话时，沿原 ID 续接。需要新开会话时，从对应工具参考核实空创建、首条输入、模型选择和项目登记。Codex Desktop 创建可以随请求提交首条，支持空创建的其他工具可能需要一次独立发送。新建时核对正确项目的持久会话入口，关掉当前标签后仍能从原生列表找到原会话。

## 写完整且简短的交接

下面是格式样例，替换成发送方实际证据和任务信息。Identity 用在发给另一 AI 对话的正文里，普通用户回复沿产品界面。

```md
# Identity

- program: Codex App
- model: 当前会话实际模型
- reasoning: 当前会话实际档位
- context: 默认推荐，具体值不可见
- session: 解析器改进：开发
- session_id: "example-developer"
- session_log: 该会话的原生日志查询入口

# 交接

请审查当前提交里的输入解析改动，重点看空输入和错误路径。
工作目录见本任务项目入口，提交以交接时给出的 SHA 为准。
本批只读审查。发现问题请回复影响、文件位置和最小修法。完成或受阻时回传一次。
```

原生日志未定位时如实写明。传真实文件或日志定位时仅发必要范围。若发送方是 Codex，可尝试用 `coop agents identity --provider codex --program 'Codex App'` 生成当前会话的本地身份证据。更详细的字段见 [Identity 参考](../skills/agent-control/references/identity.md)。

## 发送与读回

将正文保存为只供本次本机交接使用的文件，以下以 `$message_file` 表示。选模式前核对接收形态。部分工具接受显式插话或排队，另一些只提供默认模式。

```sh
# 示例接收方是已核实支持 steer 的 Antigravity Desktop。
coop agents send --ref "$target_ref" --mode steer --message-file "$message_file"
coop agents read --ref "$target_ref" --limit 12
```

| 你看到的结果 | 你可以确认什么 |
| --- | --- |
| `not-sent` | 这条路径在发送前已拒绝。可根据原因修正目标或尝试另一条获准路径。 |
| `accepted`、`queued` 或有原生消息 ID | 接收入口已经处理请求或登记待办。沿原会话核对实际消费。 |
| `unknown` 或部分成功 | 可能已写入。先按会话 ID、原生消息 ID、关联操作或原正文核对，再决定是否还需要补发。 |
| 看到同一会话新回复和实际产物 | 按证据确认已处理的范围。代码审查或测试验收仍看具体结果。 |

Codex Desktop 的 owner 路径空闲可 `start`，当前轮需要协作时用支持的 `steer`。显式 App Tools 路径省略模式。OpenCode 和 Antigravity 支持的 `queue` 会把处理留到当前轮的适当边界。其他工具的细节见 [发送模式表](../skills/agent-control/references/delivery-modes.md)。

长任务约定完成、真正受阻或阶段可核收时主动回传。等待方按预计时间设置可控截止，到期只查原会话的必要增量。先到的真实回传可以直接接续后续工作。

## 广播给多人和暂时离线的会话

使用 [广播模板](../skills/agent-broadcast/templates/notice.mdp) 填真实发送者、消息 ID 和读回入口。以 `$notice_file` 表示准备好的文件。广播发布后，可按当前授权通过各工具向正在工作的目标尽力通知；恢复中的对话用自己的工具名和原生 ID 补读。

```sh
coop broadcast publish "$notice_file"
coop broadcast check --tool "$tool" --session-id "$session_id"
coop broadcast ack "$notice_id" --tool "$tool" --session-id "$session_id" --reason "已重读并采用新版规则"
```

发布一次后使用同一 ID 跟踪，只有实质变化才换 ID。项目限定的消息按明确目标发布，保留暂停状态。详见 [agent-broadcast](../skills/agent-broadcast/SKILL.md)。

## 选协作方式

- 两名搭档轮换开发与审查，读 [pair-programming](../skills/pair-programming/SKILL.md)。
- 三方以上需要角色、分工和最终验收，读 [workgroup](../skills/workgroup/SKILL.md)。
- 要少用指定一方的 token，读 [quota-aware-collaboration](../skills/quota-aware-collaboration/SKILL.md)。
- 当前客户端的接口与文档对不上，读 [自维护手册](maintenance.md)。有可行的原生路径就先用它完成当前任务。
