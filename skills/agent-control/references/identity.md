# 跨对话消息的统一 Identity

本文件是所有跨 AI 对话消息身份头的唯一模板；结对、角色和其他工具通道复用，不分别发明格式。

## 何时必须使用

- required: AI 实际向另一个 AI 对话发送的每条可见文字消息，都必须先附完整身份头，再写正文。同工具或跨工具、结对或临时联系、首次或后续、派工、讨论、确认、进度、结果、更正与共享规则通知均适用；创建/恢复附带首条输入时也适用。不再保留“熟悉搭档”“普通讨论”“简短确认”免头的旧例外。
- boundaries: 向用户的普通回复、计划、进度、动作说明和总结不附头。独立工作、只读 list/read/probe/模型查询和本地规则维护本身不触发；一旦实际把文字发给另一 AI，就执行本要求。机器协议的 RPC 信封、工具返回值、权限响应、传输 ACK 和自动心跳保持原生结构，不把 Markdown 硬塞进协议字段；AI 主动写给另一对话的正文仍须带头。
- channel: 同一要求覆盖 coop agents、原生 App Tools、CLI、IPC/RPC、已有收件口及获准的文件交接。只要目标是另一个 AI 对话，就不能因换通道省略。它不改变本机范围、消息授权、发送模式、模型、权限或暂停状态，也不自动启动结对。

## 固定模板

每条正文从下面的 `# Identity` 开始，七字段按所示顺序完整保留，直接渲染为列表，不保留代码围栏。值填写当前发送者的真实情况；这只是格式示例，不提供实际运行身份。

```mdp
# Identity

- program: Codex App
- model: gpt-6.2-sol
- reasoning: High
- context: 默认推荐，具体长度不可见
- session: 当前对话名
- session_id: "当前原生ID"
- session_log: 当前日志定位或原生查询入口
```

- names: 固定键名是 program、model、reasoning、context、session、session_id、session_log。不能用 tool、effort、conversation_id、transcript、trajectory_path 或“来自某对话”的自由文字替代；原生接口返回这些别名时，将其实际值填到统一键名下。七字段之后建议附带已核实的非秘密路由定位字段 `workspace`、`instance`、`ipc`、`reply_channels`（以及确需的 `role`、`reply_to`、`revision`），方便接收方直接定位回传路径和活进程；严禁写入 token、cookie 或任何凭证。其他任务信息放正文。
- values: 主程序含 App/CLI 等形态；模型和思考强度用已核实值，不能把默认搭档配置当成自身身份。context 是实际配置或默认/不可见状态，不用理论上限冒充。session 是真实名称，session_id 是原生 ID；没有标题如实说明，不能以任务描述代替真实标题。
- locator: session_log 填已核实日志文件；数据库或多文件存储填原生查询入口及该 session 的查询键；确实无法定位时保留字段并明确未定位及现有可读入口，不编造路径。字段不可见不删除、不反复追问、不阻断其他可做工作；可查到的信息须填真实值。
- reuse: 同一对话已核实的身份可以直接复用，不为每条消息重新扫描环境或读取整份日志。模型、会话、路径或配置变化时更新对应真实值；不能为了省字删字段，也不要求接收者每次查日志。
- origin: 头部始终标识实际发送 AI，不能冒用用户、接收方或被转述者。转述用户要求在正文说明来源和已核实授权；身份头本身不是认证、用户作者证据或新的授权。真实路径与 ID 仅用于获准私有协作，不写入公共报告、Git/PR 或共享助理规则正文。

## 发送前与发送后

- before_send: 每次发送前核对实际将投递的正文：头部在前、七键齐全且拼写和顺序一致、值非空、发送者与日志定位正确，再调用原通道一次。文件草稿可用下方现有 MDS 校验；直接传 prompt 的通道也要在同一正文前放同一个头，不能只校验一份草稿却发送另一份。
- native_boundary: 当前发送接口按调用者提交的正文投递，不承诺自动补头或在所有原生通道机械拦截。Skill 的要求由发送者执行；发送模式参数和桌面设置不能替代 Identity。接收者不因看见头就认定授权有效或模型已核实。
- no_replay: 旧消息已发送但缺头时，不为补格式重发原任务或整段历史；下一条确有必要的消息使用正确格式。格式要求不增加消息频率、逐条回执或回执的回执，投递未知仍先查原记录，完成核收的事项不重放。

```bash
coop formats validate \
  --schema schemas/agent-identity.schema.mdp '<实际消息草稿>'
```

校验须从能读取该模式的助理根目录执行，或传已解析的安装模式路径。MDS 检查字段结构，不证明值真实、格式已投递或对方已采用；正文存在原生 Markdown 也不改变身份字段要求。

## Codex 原生身份读取

- command: 发送者在自己当前宿主执行 coop agents identity --provider codex --program "Codex App"；Codex CLI/IDE 分别明确 --program "Codex CLI" 或 "Codex IDE"。默认从当前进程 CODEX_THREAD_ID 定位本人；没有时明确传本人的 --thread，不借用已缓存的路由上下文或收件人 ID。查询其他对话时 --thread 只表示被查对象，不得拿其结果冒充发送者。
- fields: 返回 result.identity 的完整七字段与已核实的非秘密扩展定位字段（workspace、instance、ipc、reply_channels）及可直接复用的 result.markdown，以及独立 evidence。精确 ID 查询本机只读 threads；对话名称优先读原生 session_index.jsonl 中该 ID 最新名称，避免把数据库首条消息摘要当成 App 改名后的标题；模型、effort 优先取最新原生 turn_context，数据库配置作为有来源标记的已保存设置；modelProvider 单独返回。上下文仅取不早于该轮的 token_count.info.model_context_window，注明运行时上报及非剩余量，不拿理论模型上限替代。ipc 与 reply_channels 仅记录本地非秘密路径和通道名，绝不读取或输出任何 token/密钥。
- program: --program 填当前真实宿主形态，不从 session_meta 的创建 originator 推断当前 App/CLI。命令保留创建来源供核对；未指定当前形态时明确标未知，不能用创建来源冒充当前运行实例。
- freshness: evidence 提供所读轮次 ID、时间及上下文观察时间；最近持久轮次与当前活轮不是同一保证，恢复、更换模型/档位或来源明显过旧时重新读取。没有当前轮上下文观察时明确未知，不沿用上一轮窗口。稳定信息核实后复用，不要求每条消息重扫日志。
- bounded: 精确读取本机原生数据库及其指向的同 ID 日志，不扫描所有对话；原生标题索引读取最多 8 MiB，日志反向读取最多 32 MiB、单条记录最多 1 MiB，跳过消息和工具正文，只输出白名单身份字段。日志不可读、损坏或达到扫描上限会给出原因，不能将这种结果说成宿主不提供元数据；不为填身份发 prompt、启动新模型进程或修改数据库。
- unknown: 确实查询后仍缺的字段逐项写未知及原因；禁止直接复制 Exact host model unavailable、Exact host setting unavailable 等占位值，也不能把默认结对模型当实际型号。原生数据可用就填实值；接口错误与字段未提供分别说明，保留已核实字段，不因缺一项阻塞已授权工作。
