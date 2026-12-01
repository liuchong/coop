# Kimi Web 与 DeepSeek Harness 桌面 / Web

这三个 provider 连接**已经运行**的本机 receiver，不启动替代进程，不读取或注入终端，不使用 UI、WezTerm、Inspector。普通 Kimi TUI 仍没有经过验证的既有收件接口；`serve --profile kimi` 是另一种新托管 ACP 进程。

| 对象 | provider | 自动发现 | 鉴权 | 协议 |
| --- | --- | --- | --- | --- |
| Kimi Code Web | kimi-web | native `server/instances/*.json` → 当前用户 PID/启动时间/程序 → PID 实际 listener | 同一数据根的 `server.token`，每次请求读取 | REST `/api/v1` |
| DeepSeek Harness 桌面 | dsh-desktop | 实际 App 主进程 → `dsh-desktop-host` 直属子进程 → listener | 原生 Cookies 数据库只读，选精确 authority 对应 cookie | Host Typert RPC；只读协商版本 |
| DeepSeek Harness Web | dsh-web | Node 入口的实际 package.json 名称 `@deepseek-ai/dsh` + `web`/web profile → listener | 旧版 loopback 无 cookie；需要认证的版本可显式提供私有 auth file | legacy RPC 或 Host Typert RPC |

依赖 Python 3.10+ 标准库、`ps`、`lsof`。DSH 桌面发现与默认 Cookie 路径当前适配 macOS；Web 进程形态以已验证的 Node 包启动器为基线。不把其它平台、任意启动包装器或未来版本当成已经验证的能力。监听所有网卡的服务不在自动接入范围内。

## 操作入口

```bash
coop agents discover
coop agents list --provider kimi-web
coop agents list --provider dsh-desktop
coop agents list --provider dsh-web
# 多实例时 list 按实例分组；选一个 PID/endpoint 创建。ref 优先用于后续动作。
coop agents create \
  --provider kimi-web --pid '<发现的 PID>' --directory ~/projects/example \
  --title 'IPC test' --model '<原生 models 返回的 model 别名>'
coop agents create \
  --provider dsh-desktop --pid '<发现的 Host 或 main PID>' \
  --directory ~/projects/example --title 'IPC test'
# dsh-web 同理；创建不发 prompt。空闲会话默认 queue，不中断已有运行。
coop agents probe --ref '<list/create 的 ref>'
coop agents send \
  --ref '<ref>' --message-file ./instruction.txt
coop agents read --ref '<ref>' --limit 100
```

`list` 返回 `instances[]`，每项含实例、协议、threads、hasMore、完整性和独立错误。某实例认证失败不掩盖其它实例的列表，但必须检查 errors；空 threads 不能被解释为完整空历史。create/probe/send/read 必须唯一定位，多个候选时拒绝猜测。`--thread` 精确匹配原生 ID；标题只供检索或 `--expect-title` 发送前核对。

发现只使用可信 native registry 与精确进程候选，不扫端口试 token。Kimi 自定义根使用 `discover --data-home '<root>'`，后续 list/create 也传该参数，或者 `--manifest '<native instance JSON>'`；默认取 `KIMI_CODE_HOME`，否则 `~/.kimi-code`。不同自定义根需分别查询；未注册到当前根的实例不会凭空发现。原生 registry 可能是 0644：允许同用户、不可被其它用户写入的普通文件；token 要求 0600。符号链接 manifest、token 或不安全权限拒绝。

DSH 需要显式认证材料时，`--auth-file` 读取同用户 0600 JSON：`{"endpoint":"http://127.0.0.1:<实际端口>","cookie":"<原生完整 Cookie header>"}`。endpoint 必须精确匹配已发现进程的 listener；不会接受任意手写地址代替进程发现。此文件内容和 Cookie 不进入 ref、日志、输出或仓库；使用 ref 时仍需再次传 auth-file。不要导出或搬用另一个实例的 cookie、模型凭据。桌面缺少明文 native cookie 或版本改为加密时报告 auth-unavailable，不解密、不伪造、不降级绕过。

## 多实例、历史与桌面身份

实例键由 provider、PID、启动时间、程序、endpoint、profile 及已知数据根等组成。每次 HTTP 前重新验证同用户进程与实际监听归属；所有 HTTP 禁止环境代理、重定向、外网地址。精确 ref 包含无秘密的 generation 标识，不能跨重启复用。

DSH 桌面与 Web 可能共享 `~/.dsh/sessions`，但使用不同 profile、运行时和协议。新桌面能列到旧 Web 历史，标为 `agentAvailable=false`、`formatStatus=migration-required`；这不证明桌面拥有那个 Agent。适配器拒绝隐式迁移。`running`、`agentAvailable` 是原生状态，缺失保持未知，不能自行补 true。

`scope=backend-history` 表示该 receiver 的原生后端列表。`liveReceiver=true` 只证明选中的服务能处理接口，不证明会话当前在桌面 Tabs 打开，也不保证已经有活模型任务。`creationOrigin=created-on-selected-instance` 仅用于本次成功 create 的回执；历史条目的最初创建来源未知。桌面创建使用桌面自己的 Host API，但没有操作界面或强制选中标签，渲染同步仍需独立证据，不能由后端读回冒充。

## 重启与端口

| 服务 | 已验证启动规则 | 程序如何重新定位 |
| --- | --- | --- |
| Kimi Web 2.3.3 | 默认 58627；占用时可递增重试，`--port 0` 由 OS 分配 | 每次读 native registry 的实际 bound port，核 PID/start/listener；进程标题可能覆盖原 argv |
| DSH 桌面 0.2.1-rc.3 | 内部 Host 使用 `--port 0`，命令行不含实际端口 | 重新走主进程→Host→lsof；从新 authority 读取匹配 cookie |
| DSH Web CLI 0.1.1-rc.2 | 默认 3080，可显式 port，port 0 可动态分配；占用通常报错 | 重新查包入口与 web profile 的同用户 PID，再取实际 listener，不根据默认端口猜 |

重启后重新 discover/list，再按原工具、形态、项目、会话 ID 收敛新 ref。遇到同名多实例仍需最小澄清。旧 ref 返回 stale-reference/stale-process；不能自动把一次超时发送改投到新实例。没有安装常驻服务、登录自启或固定端口。

## 创建、模型与部分成功

Kimi create 后若指定 `--model`，额外 POST 目标会话 profile 并 snapshot 读回。已验证该版本 create.agent_config.model 虽在 schema 中却没有实际应用，因此不依赖它。没有模型的空会话发送前要求显式 model。现有有效模型默认保留；不修改全局默认、工具权限或 permission mode。

DSH 默认沿用目标实例的原生模型。显式 `--model '<provider/model>'` 先查本实例目录再 selectModel；目录可路由不等于已有凭据或额度。运行中的会话拒绝模型变更。`--mode queue` 是默认，只有明确需要影响当前运行才用 `--mode steer`；Codex 的 start 不映射到 DSH。Kimi Web 的 steer 先提交唯一 prompt，再对返回的 promptId 调用 prompts:steer；已直接 running 时无需再次插入。插入失败仍保留 delivery=accepted、partial=true、promptId 和 steerError，禁止重发正文；旧服务缺少该接口也不伪报已插入。`--no-tools` 没有在这三个接口中实现，明确拒绝；测试可在消息里要求不用工具，但这不等于原生工具禁用。

创建后改标题/模型或读回失败仍返回 ID/ref、`delivery=created`、`partial=true`、followupError，必须沿该 ID 修复，不能新建替代。DSH 创建请求预先指定唯一 sessionId，未知结果错误携带 recoverySessionId；Kimi 原生生成 ID，未知 create 结果先查历史，不自动重复。

## 发送、读取与分页

send 的 `accepted` 只表示服务接受。必须读取原生 user/assistant 文本和终态；模型额度、认证错误、权限等待与传输失败分开。超时/断开/5xx/不匹配 RPC ACK 的写操作返回 unknown，不自动重试，也不尝试另一协议再发。DSH 协议 fallback 只允许无副作用的 list 404 协商。

Kimi read：snapshot 给 busy/last_turn_reason/pending_interaction；messages 只输出 user/assistant 的 text，过滤 injection、hook、tool、reasoning。`--before '<message ID>'` 取更早页，nextBefore 为原生游标；不支持把 `--after` 数字当消息 ID。list 同样支持 before_id 分页，hasMore 与完整性保留。

DSH read：桌面 projections.asOfSeq → session/page，旧 Web session.history。结果按事件序号输出 user/message、assistant/message、turn/start、turn/end 的白名单；错误保留安全 code，不透传 provider 配置或原始错误对象。`--after N` 过滤 seq≤N；`--before N` 与 nextBefore 向前取更早页。原生 maxMessages 不是输出条数承诺；最新页可能尚有早期记录，先处理 hasMore/nextBefore，再保存 nextAfter 作为后续轮询的下界。读取不是自动等待，调用方使用有截止时间的轮询；不要再次 send 代替等待。

## 证据与维护

2026-10-28 已在真实现有服务验证：Kimi Web 创建、显式模型 profile、跨进程 prompt、独立读回完成回复；DSH 桌面 Host 创建、prompt ACK、user/assistant 文本与 completed；旧 DSH Web 创建、prompt 持久化与原生终态错误 MISSING_CREDENTIAL。Web 缺少自己的模型 key，不能把桌面登录复制过去，也不声称已拿到 Web 模型回复。

这些版本与接口证据来自安装产物、native schema 与实际请求。Kimi 的公开 [Server API](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/server-api.html) 可供升级核对；DSH 协议按具体安装版验证，不承诺是稳定公开 Desktop API。原始数据仅放私人证据目录，仓库中只保存通用实现、合成测试与边界说明。

本轮通过统一 agentctl 再次验收三种现有实例：Kimi 与 DSH 桌面均在新建专用会话得到准确测试回复；DSH Web 返回 accepted 并读回 user/message 与 MISSING_CREDENTIAL 终态。另在受控进程树内分别启动两代独立 Kimi Web、DSH Web 原生服务，验证与用户已有实例并存、动态端口发现、创建历史重启后仍可列出、旧 listener/ref 拒绝及全部自有进程回收。没有重启用户的 DSH 桌面；桌面跨代 ref/listener 防护由协议集成 fixture 覆盖，不能称为已做真实 App 重启。
