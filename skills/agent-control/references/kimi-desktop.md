# Kimi Desktop Work 原生控制

- provider: kimi-desktop
- form: macOS Kimi App 自带的 Work daimon；现有进程，不需要 CDP、重启或启动替代 CLI。
- verified: Kimi 3.2.16，control.v1；已有会话列举、专用会话创建、一次发送、文本回复读取和 busy=false 均已通过原生接口核验。
- scope: client-origin Work history。普通 Chat 的云端历史、Kimi Code Web、全局 CLI 和某个窗口当前 Tabs 均不包含在此声明中。

## 识别和发现

- product: App bundle com.moonshot.kimichat 包含 Chat/Work；不能仅按 bundle 名称判定为无本地 Agent。
- state: 默认从 ~/Library/Application Support/kimi-desktop/daimon-share/daimon/agents/main/runner.state.json 读取原生 receiver manifest。可用 --data-home 指定 daimon 根，或 --manifest 指定精确 runner state；不把它解释为 Code Web home。
- identity: state 必须是当前用户拥有、其他用户不可写的普通文件；原生文件可能是 0644，adapter 不修改其权限。PID/ps 启动时间须与 daemonGeneration 一致；后端必须属于该 Kimi Desktop bundle、父进程是正确 bundle 的桌面主进程，WS listener 由精确后端 PID 所有。
- endpoint: 原生 control.endpoint.url 是动态 loopback WS /control。只允许数字 127.0.0.1，不扫描猜测端口；context.sock 是另一项上下文服务，不当作聊天收件口。
- authentication: 只读取精确已验证 state 中 loopback-dev-token，在本机 WS 握手中使用；不输出 token、不放进 argv/ref、不导出 Cookie 或调用读取账户凭据的接口。
- generation: ref 绑定 backend/main PID 与启动时间、endpoint、manifest、generationId。重启后重新发现取新 ref；旧 generation 拒绝。自定义 profile/root 需显式定位，默认发现不承诺搜遍任意数据目录。
- dependency: Python 3.10+、macOS ps/lsof；adapter 用标准库实现有限 WS/JSON-RPC，不要求安装第三方 CLI、Node 包或 debugger。

```bash
coop agents discover
coop agents list --provider kimi-desktop
coop agents list --provider kimi-desktop --pid '<main 或 backend PID>'
coop agents list --provider kimi-desktop --data-home '<精确 daimon 根>'
```

## 会话控制

- list: 使用 conversations.list，原生 origin=client；按 page.hasMore/nextCursor 翻页。limit 是本次条数上限，未穷尽时返回 nextBefore 和完整性说明。列表只能证明在该桌面 Work 后端可寻址，不证明当前窗口已经打开。
- target: id 是完整 conversationKey，例如 agent:main:main:conversation:<原生 ID>，不是标题、Code Web session ID 或 kernelSessionId。优先直接用 ref；仅在标题/上下文仍有真实冲突时询问。
- create: 必须显式指定已有 --directory。原生 sessionKey=agent:main:main、origin=client、activate=false，不切换用户活动对话；可加 --title，通过原生 rename 完成。成功后返回 ID/ref；rename 或后续校验失败返回 partial，沿原 ID 修复，不重建。
- send: 仅发送到已核对的 client-origin 精确目标，返回 accepted/turnId。使用桌面原生模型和权限；本 adapter 不映射 --model、--mode、--no-tools，不自动批准任何工具请求。
- read: 返回 user/assistant 的 text、message ID、turn ID、status，以及 native busy/status。剔除 reasoning 和工具负载；单页最多 100 条，hasMore 时用 nextBefore 作为下一次 --before。--after 的事件序号不适用。
- completion: accepted 不等于完成；用原 ref 读回用户消息和 assistant 文本，结合 complete/busy 及原生错误判断。busy=false 单独不能证明模型成功，错误或权限等待也不能记为完成。

```bash
coop agents create \
  --provider kimi-desktop --directory ~/projects/example --title 'IPC 专用测试'
coop agents probe --ref '<create/list 返回的 ref>'
coop agents send \
  --ref '<精确 ref>' --message-file ./instruction.txt
coop agents read --ref '<精确 ref>' --limit 100
coop agents read --ref '<精确 ref>' --before '<nextBefore>'
```

## 失败与证据

- unknown: RPC 写入后断连、超时、ACK ID 不符，或上游内部错误可能有部分写入，返回 unknown/automaticRetry=false。先查原 ID，不盲目重试或换接口再发。
- privacy: 输出白名单会话摘要/文本/状态，不透传上游 error message、trace、配置、token、思考或工具参数。原始验收凭据/会话记录只留本机私有证据目录。
- compatibility: control.v1 是当前安装资源核对并实测的私有接口，不是官方稳定 API 承诺。协议/鉴权/原生 schema 变更时停止，报告不兼容，不启用 debugger 或 UI fallback。
- desktop_evidence: 已见测试会话出现在同一原生列表，且桌面 main.log 记录同一 conversationKey/turnId 的 notify_turn_complete；这是主进程收到事件的证据，未验证当前 renderer 像素或 Tabs。adapter 不声称 desktop-open。
- restart_evidence: 每次重新加载 state 并核进程代次；本轮不为测试而重启用户 App。原生 state 发现机制可持续复用，真实重启后仍须新 discover/list 核验。

## 与其他形态的区别

| 对象 | 本 Skill 入口 | 当前能力 |
| --- | --- | --- |
| Kimi Desktop Work | kimi-desktop | 现有桌面 daimon 的 list/probe/create/send/read |
| Kimi 普通 Chat | 无已验证 provider | 不把 Work 结果冒充 Chat 全历史 |
| Kimi Code Web | kimi-web | 原生 Code server registry + REST，独立 ref/命名空间 |
| Kimi Code TUI / ACP | managed/profile=kimi | ACP 是显式新托管进程，不接管普通 TUI |
| 豆包桌面 | catalog=unsupported | 不采用需重启/CDP 的候选路线作为当前支持 |
| 千问桌面 | catalog=unsupported | 磁盘 Work 历史及内部 Mojo 不等于外部活收件口 |

- official_context: [Kimi Work 官方介绍](https://www.kimi.com/help/kimi-work/overview)仅用于确认产品形态；控制协议以当前安装资源及实际收发为准。核验通用分层见 [能力目录](capabilities.md)，工具/形态消歧见 [目标规则](target-resolution.md)。
