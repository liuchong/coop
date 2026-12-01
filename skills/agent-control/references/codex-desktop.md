# Codex 桌面任务：创建、归属和持续交互

- default: 未特别指定时，所有工具优先桌面；显式 CLI/Web/headless 和已有精确 ref 优先于默认。provider=codex 默认 scope=desktop；共享 SQLite/旧 owner IPC 必须显式 --scope history。
- object: 当前本机 Codex App 的编程任务。普通 ChatGPT Chat、Dot、Cloud Agent 和远程 host 不属于此接口。
- operations: 已有任务默认 probe/read/send/wait 直接用 App 原生 owner/follower IPC，不需要转发。projects/list/create/register 使用 App Tools；这两类接口的调用条件不同，不因创建路径受限把已有任务收发也强制送入转发。

## 已有任务直接使用原生 owner IPC

- routing: 默认 --provider codex 的 probe/read/send/wait 先核对 `ipc.sock` 是否确实存在且归属当前 App PID：若归属成立则优先连接原生 owner IPC（写出前失败才会切换）；若 `ipc.sock` 缺失、已死或非当前 App 持有（如新版 ChatGPT App 改用 `临时目录下的 codex-app-tools 套接字`），直接转走多通道控制链（bridge broker -> 原生 App Tools 管道）。`--codex-transport owner` 保持严格仅走 owner IPC。
- send: idle 默认走 start（owner 走 thread-follower-start-turn，App Tools 走 send_message_to_thread）；active 可明确 `--mode steer`。两类通道在已有对话 follow-up 时均保留原线程模型与思考档位；`unknown` 投递先核原目标，不盲目跨通道重发。
- unavailable: 当某条通道未启动或无权限时，自动顺次尝试剩余可核验的本机通道（broker -> raw native），仍全部失败时一次列出各通道检查结果；`endpoints=[]` 不证明无法控制。`--scope history` 的 probe/send 若未强制 `--socket` 且 `ipc.sock` 已失效，也自动改走活桌面控制链，并继续保留 `--expect-title`/`--directory`/`--mode steer` 核对。
- admission: 防突发状态在外置 agent-control/send-admission/ 中，每个 Codex 数据根与原生 ID 只保留一个当前时间/投递状态小记录和私密锁，不记录正文、凭据或历史，不是发送账本。scope/transport/发送者共用该目标限制，不设置全局跨项目队列或常驻服务。明确未发送/被原生拒绝时释放本次时间预留；结果未知时保留，先核原投递。该限制保护封装调用，不能限制绕过封装的原生 App Tools，也不能证明消除了客户端内部死锁。
- read: 原生快照包含已加载的 canonical turnHistory；输出仅用户/assistant 文本、状态及原生模型，省略推理/工具负载。--before 是已加载 turn ID，hasMore/historyComplete 区分窗口与全历史；缺失分页不自动加载完整大历史。
- unloaded: 默认 Desktop send 在原 owner 未加载时，仅对当前同用户、同进程代次的既有 App，发送按 PID 定向的原生 GetURL 事件加载原 ID，然后在本次 timeout 内确认准确 owner/快照，再投递一次正文。此事件只含 codex://threads/原ID，不含正文或模型参数；macOS 用有硬截止的短时系统 ObjC 绑定，只接收 PID、ID 和期限，不启动 App 或新的 AI CLI/模型进程，不模拟 UI，不请求权限弹窗。请求成功不等于 owner 已加载，更不等于消息已送达。probe/read 不因查询而自动加载；TCC 拒绝或加载超时明确 not-sent。暂停/任务授权仍由调用方遵守，加载能力不产生新授权。
- unavailable: 原生加载失败就报告当前具体缺口；可在尚未提交正文且原授权允许时显式选择 --codex-transport app-tools，但不将 unknown 当成可换通道重发的许可。endpoints=[] 仅描述管理转发，不能证明原生 owner 路径不可用；history 旧通道不会加载未打开的桌面对话。
- target: 由调用 AI 根据当前原意选择目标，接口不猜负责人、不匹配相似名称、不新增用户确认。实际显示标题、工具形态、项目/目录与原生 ID 一起核对；有旧名称映射时先查新事实，不能把相似标题视为同一个。显式 --expect-title 做精确字面核对，--directory 核对实际目录；不一致在正文写入前返回 not-sent。history 也执行已传入的这些核对，不能静默忽略；缺少核对依据时报 target-unverified，不用首条消息摘要冒充显示标题。
- history_names: history list 的 title 来自该原生 ID 的最新 session_index.thread_name，titleSource 标明依据；无该记录时 title 为空，savedTitle 仅为原生数据库保存的历史摘要。目录和 ID 仍独立返回。列表中的历史条目不是活 owner，不能据此声称已加载或可执行。
- history_ref: 历史 ref 保持原 history 范围，不因出现在列表就成为桌面加载入口。需要向未加载的原桌面对话发送时，使用 --provider codex --scope desktop --thread 原ID，以及实际需要的明确核对参数；不要继续沿 history ref、含糊改 scope 或写 codex queue 来冒充加载与送达。
- target_parameters: owner 路径支持现有 --expect-title 与 --directory 的字面/目录核对，不支持观测项目 ID；显式传入 --project-id 时写入前拒绝，不静默忽略。需要按项目 ID 核对时使用确已支持该观测的 App Tools；不为普通发送新增项目治理或确认步骤。
- result: owner 查找、目标核对或加载失败而正文未写出时为 not-sent；正文可能写出后失去回执才是 unknown，先查原目标，不自动重发。accepted 是原生接收确认，后续实际读取/执行单独核实。codex queue 的队列写入、退出 0、恢复请求或 could not resume 都不是原生接收与执行证据，不能用它替代本桌面加载接线。
- management: projects/list/create/register 仍走 App Tools，是否需要获准宿主转发须独立核验；普通 Chat/Dot/Cloud 不在此范围。原生 UI 像素和侧边栏可见仍须单独证据，owner 快照本身不冒充侧边栏列表。

## App Tools 的调用来源限制

- native_tools: 宿主已提供 codex_app 的 list_projects/create_thread/list_threads/read_thread/send_message_to_thread/set_thread_title/move_thread_to_project 时，优先直接使用这些原生工具。create 选 target.type=project、已保存的本机 projectId、environment.type=local；保留准确 ID 做持续交互。
- discovery: 脚本用 ps 找当前用户 com.openai.codex 主进程，用 lsof 找它的 codex-app-tools socket；检查用户、权限、inode、PID 和启动身份。随机地址不写死；重启后重新发现原 ID，取新 ref，不重放消息。
- runtime: 跨宿主调用使用由现有 Codex 宿主启动的同用户鉴权本地接口，CLI 自动发现对应 App 代次的 endpoint。它只机械转发有限 App Tools 操作，不运行 AI、不预建会话。原生执行使用签名 Node 与原厂 App Server 的 command/exec；辅助 App Server 不调用 thread/start 或 turn/start，不承接审核任务。
- authorization: App 同时检查签名与进程来源。由 Codex 启动的独立 Python 子进程仍属于 Codex 来源，不能作为真正跨宿主证明；真实 Cursor 首轮已得到 untrusted-process-ancestry。跨宿主须连接上面的显式本地接口，不能伪造父进程、改签名或关闭鉴权。外部 Cursor 的实际 create/read/send 记录才是该方向的验收。
- invocation: 本节仅指 App Tools 管理路径。当前 Codex 宿主已有原生工具时优先直接使用。其他工具显式选 App Tools 的统一 CLI，自动选择唯一的活 endpoint；选定后断连/超时不再换通道重发。缺少 endpoint 时只能尝试原生允许的宿主路径，不能启动新的 CLI 工作代理或用控制台代建替代用户指定发送方。
- requests: 请求限同用户私有 socket/registry、随机 token、PID 启动身份和 App generation；最多两个并发，有界帧和超时。消息不进入 argv。辅助执行负载为 0600 文件、0700 目录，结束清理；写入后结果未知不重放。
- context: App Tools 还要求已有原生 Codex ID 作为路由上下文。对于 `create_thread`，Codex Desktop 会依据传入 `threadId`（`sourceThreadId`）的**实时内存加载状态与内置 `:` 权限档案**决定新会话权限：若传入当前已加载（非 `notLoaded`）且匹配用户配置（例如 `~/.codex/config.toml` `sandbox_mode = "danger-full-access"` 对应 `:danger-full-access` + `approval_policy: "never"`）的会话，新会话会跨项目继承完全访问且不弹出审批；若传入未加载（`notLoaded`）的旧会话，桌面端会将新会话静默降级为 `:workspace` + `on-request` 导致反复弹窗。因此 `create` 必须动态选择当前已加载的匹配会话作为路由上下文并更新私有 context，任何本地转发接口在执行 `tools/call` 时也必须保留调用方传入的有效 `threadId`，禁止用陈旧启动上下文覆盖。context 不是授权，也不是消息默认收件人。
- private_state: context 为同用户 0600，位于 COOP_CONTROL_STATE 相邻的 codex-desktop 目录；ref 不含 token，绑定 App 进程代次和目标 ID。入口来源检查与路由上下文是两个独立条件。
- framing: uint32 little-endian JSON-RPC、8 MiB 上限、有界超时、无自动重试；仅允许本地任务所需的有限工具，不暴露任意 App RPC。

## 直接交接给 Codex

- choose: 已明确本机 Codex 接收对话时按原生 ID 直接发送。用户让 Codex 接手而未指定现成对话时，当前调用方可直接创建一个独立 Codex 桌面对话，使用已保存项目根和真实首条交接正文；无需先把任务交给控制台代建。若工作实际位于项目子目录，在正文写确切工作目录。
- route: 当前宿主有原生 App Tools 时，必要时查一次项目，再直接调用 create_thread。Antigravity、Cursor 等外部工具先检查一次 agents codex-bridge status；已有该 App 代次的活入口，直接用下节 agents create --provider codex；只有项目根确实未知才调用 projects。若该管理入口不可用，明确说明缺口；在已有授权的原生 Codex 宿主只开机械转发即可，再由原发送方创建。只有独立对话本身无需创建且已有准确、获准的接收者时才直发给该对话。无需扫描其他工具、全量历史、账户额度或反复刷新目录。
- content: 复用已知的七字段 Identity，正文只写任务要求、工作目录、当前进度及不可遗漏的约束或决定；已有的 session_log 就是原上下文入口，不复制整段日志或重列身份。无必要不为交接再作设计、清理尚需的预览或整理文件。
- verify: 返回原生 ID 后按同一 ID 读回一次首条或执行轮次；分别说明已受理、已运行和项目归属。首次结果不明时只按原操作或同一项目与准确标题定点核对，不开第二个对话、不换渠道重发。明确写入前失败后才按现有授权选另一可用入口。

## 创建和正确项目归属

```bash
coop agents projects --provider codex
coop agents create --provider codex \
  --directory ~/projects/example --title '本阶段结对审核' \
  --message-file ./handoff.txt
```

- inputs: 目录必须已存在，并等于 projects 返回的某个本机已保存项目根目录。示例需要替换为实际项目根。title 和首条授权 prompt 必填；--model/--thinking 仅在创建按授权选择，不启用 Fast。
- selection: 根据目录选择最深包含项目，真实同深度歧义才给 --project-id。原生 create_thread 只接受 projectId，不能指定任意子目录 cwd；请求的目录不是已保存根时在写入前拒绝，明确返回 desktop-project-root-required。可以选择已保存根并在交接正文明确工作子目录；不能静默改 cwd，不能为方便修改用户项目配置。
- create: 一次原生 create_thread 同时创建桌面任务、关联项目并提交首条 prompt。然后在同一 ID 上 set_thread_title 保证准确名称；只读轮询列表核标题/projectId/cwd，等待异步侧边栏登记。不使用 metadata-only thread/start 冒充桌面创建，也不再额外 send 首条消息。创建后立即读回新会话首轮 `turn_context`（`permissionProfile` / `approvalPolicy` / `permissionDowngraded`），确认未因陈旧 `caller_thread` 或桥接覆盖发生静默降级；如 `permissionDowngraded=true`，不得继续向该降级会话投递需反复审批的后续任务（仅防静默降级，不越过用户自身配置）。
- visibility: desktopVisible=true 只在原生 App 列表读回该 ID 后设置；单纯 read_thread 可读不构成侧边栏可见。notLoaded 是可见任务的一种状态，不代表丢失。没有进行 renderer 像素验证。
- partial: 创建返回 ID 后的命名/读回失败返回 partial、原 ID/ref 和 submitted-by-native-create；首条消息可能正在执行，禁止再次发送或再次创建。没有返回 ID 的未知结果先按准确标题、项目和时间检查 App 列表；不能自动重试。
- title_cli: 显式 managed Codex create --title 也调用 thread/name/set，失败保留原 ID。managed 的 desktopRegistered=null/unverified，不能硬编码 false 后推导“桌面永远看不到”。

## 持续结对、读取和断开续接

以下已有任务命令默认走原生 owner IPC，无需 codex-bridge。需要原 App Tools 历史读取时显式添加 --codex-transport app-tools；不会自动降级重发。

```bash
coop agents list --provider codex
coop agents probe --ref '<同一 ref>'
coop agents read --ref '<同一 ref>' --limit 3
coop agents send --ref '<同一 ref>' --message-file ./followup.txt
coop agents wait --ref '<同一 ref>'
```

- ownership: 每次脚本退出不会结束 App 的模型任务；后续沿同一 ID/ref 继续，不创建新伙伴，不在单轮 review 后提前停止结对。保持线程、项目、模型和权限到阶段验收收口。
- settings: follow-up 拒绝 --model/--thinking；原生 owner 允许显式 start/steer，App Tools 路径拒绝 --mode，避免静默改变固定结对设置。明确需要变更时另按授权走原生设置流程。
- app_tools_read: 显式 App Tools 输出有界原生 turns、用户/assistant 文本及安全错误类别，省略思考与工具负载。原生跨任务 prompt 可能存为 functionCallOutput，因此 includeOutputs=false 时不显示交接正文；不能据此断言未发送。page.nextCursor 用 --before 翻页，--after 事件序号不适用。
- wait: 默认 wait 是单次 native-owner-snapshot，含最新回合与实际回复。显式 App Tools pipe 的 wait_threads 曾返回 RPC 错误，该路径使用单次 native-read-snapshot 封装，返回最新 turn 状态、terminal、回复和分页 cursor，不宣称原生长轮询。使用者按同一 ID 有界读取，不循环刷无变化状态。
- completion: submitted 只是接口已提交，completed 加实际回复才证明模型完成；failed/interrupted、权限等待、capacity/quota 不能算成功，也不自动换模型或重发。
- limits: 原生列表最多 50 个最近非置顶任务加全部置顶。未列出只能说当前有界列表没有，不能宣称全历史不存在。read 可读但不在列表时 desktopVisible=unverified。

## 给已有任务修名称或归属

```bash
coop agents register --provider codex \
  --thread '<已有准确 ID>' --directory ~/projects/example \
  --title '项目结对审核' --project-id '<准确本机项目 ID>'
```

- metadata_only: register 针对同一 ID，不发送、不新建、不改 cwd 或模型；项目已正确则不重复移动。名称修改后项目失败可能已部分生效，先读原 ID。
- restriction: App 的 move_thread_to_project 要求任务已在侧边栏且来源项目可安全确定。空元数据线程、部分旧 managed 线程会被拒绝；读取到历史或 fork 成功都不能证明可移动。当前没有把这类未归属线程强制登记的通用路径，不直接写 App SQLite/全局状态，不复制会话来掩盖失败。

## 实际验证与来源

- verified_loading: 2026-11-17，本机调用复用既有零消息专用测试会话，发送前原生状态明确 notLoaded，未人工点击；按 PID 的原生加载后得到 owner、正文 accepted，原 ID 随后只回复唯一诊断标记。错误标题对真实原生历史记录返回 title-mismatch/not-sent。协议替身另外覆盖单次加载/发送、目录/标题核对、加载拒绝和超时；这些不替代 OpenCode 等真实跨宿主发起的验收，部署与采用另行核实。
- verified_owner: 2026-10-28 已关闭本轮全部额外管理转发，原 Cursor 对话自行重读新版参考、执行默认 probe/send/read；原 ID、原模型与档位保持，原生 owner ACK 与精确校验回复、completed 状态交叉核验。另一个原 Cursor 也自行使用默认 read 取得既有审核结果。此链路没有创建新对话、启动转发或替代模型进程；仅在控制台内运行 Python 不算跨宿主验收。
- verified_management: 原生宿主内创建、标题/项目读回、两个原 Cursor 通过转发自行创建/续接已有证据。此前独立 Python 仍是宿主后代，真实 Cursor 直连 App Tools 被来源检查拒绝；这是管理接口的条件，不能推广成已有 owner 续发也需要转发。其后目录迁移曾造成转发进程仍活着、安装路径却无 socket，失败已保留。新增缺失/搬迁诊断、路径/inode 丢失退出及不删除替代文件的组合验证。接口恢复不等于项目验收或 renderer 像素通过。
- source: [官方 App Server](https://learn.chatgpt.com/docs/app-server)说明持久历史和 thread/name/set；App Tools pipe 来自当前安装资源，是版本敏感的本地入口，升级后需重新核 schema、签名来源和实际调用。原始会话、项目 ID、路径和响应只存本机忽略目录，不提交。

## 控制方向与恢复验收

- direction: 当前控制台→Cursor 是给原任务下达恢复指令，使用 Cursor 自带 Desktop Bridge 收件 API；Cursor→Codex 是由 Cursor 调用本 Skill 的 Codex 接口创建/控制搭档。前者不是后者的运行前提，两个入口不能混为一谈。
- native_cursor_api: Desktop Bridge 是 cursor desktop 列举/发送桌面对话使用的原生本地 socket，不是另起一个 AI。关闭时不能向 Cursor 原对话直接投递；启用/重启仍须当前授权。不把 CLI 的独立会话或 UI 输入当桌面对话恢复。
- acceptance: 用户指定从 Cursor 发起时，原 Cursor 对话必须自行读取新版 Skill、选择准确本机项目、调用 create、记录其获得的原生 ID/ref，再调用 read/send 形成持续交互；控制台只读核结果。不由控制台预建正式搭档，也不以独立脚本测试代替 Cursor 的执行证据。

## 仅为 App Tools 管理启动和维护本地接口

在已有 Codex 桌面对话的命令工具中显式启动，保持受控前台会话：

```bash
coop agents codex-bridge serve --ttl 28800
# 其他工具自行调用，不需要把 token 放到参数或 ref：
coop agents codex-bridge status
coop agents projects --provider codex
# 只有需要停止这一个接口时才用其准确 registry：
coop agents codex-bridge stop --registry '<registry>'
```

- bootstrap: serve 先实际连接原生工具目录，确认该宿主获准后才公布 ready；不会创建任何会话。当前 Codex 宿主可保存自己的既有线程 ID 作为私有路由上下文；不是向该线程发送消息，也不是授权凭证。不能从 Cursor 启动新的模型 worker 假装获得桌面控制。
- lifecycle: 服务始终由 controlled-run 保护，输出就绪 registry，保持原工具会话和监控；默认一小时，--ttl 最长一天。现有 App 退出或 PID 身份改变会关闭接口；App 重启后重新发现并从获准宿主启动新接口。不安装登录项、不脱离前台、不承诺自动跨 App 重启续存。
- binding: 客户端每次核 endpoint PID/出生身份、App generation、0600 文件/socket 和 token；ref 不含 token。App 代次变化不能沿同名目标静默替换。多个活 endpoint 返回歧义，不能默认选第一个。
- stop: 停止接口只关闭控制通道，不删除原生任务、不停止已提交的桌面模型推理。当前用户要求持续交互时保留监控和归属，结束阶段或到期再处理本接口生命周期。

## 安装迁移与接口健康

- goal_refresh: 若原Goal已有active证据，但客户端仍显示暂停，可按下节尝试一次原生打开原对话以刷新状态；这不是Goal恢复API，navigated=true本身也不是恢复证明。
- goal_boundary: 当前已有owner IPC的read/probe/send/wait不提供原生Goal恢复操作，格式化后的回复也不是Goal状态证明。使用Goal原生API前必须核验真正持有该对话的服务及已安装协议；另起临时app-server共享同一数据库，可能与活写入者冲突或只影响持久化视图，不能冒充原客户端已恢复。普通消息、另一个服务返回active及编译继续均不证明原客户端目标驱动已恢复。保留同一目标/预算/用量，不直接写数据库、伪造owner事件或关闭鉴权；未有原生控制路径就如实报告缺口，UI例外需当前用户明确允许。资源恢复的临时阻碍及两层确认见 controlled-run 的 references/pressure-recovery.md。

- migration: 不能把登记 JSON 的复制当作活服务迁移。移动包含监听 socket 的目录会改变路径绑定，原进程可能仍活着；status 的 endpoints 为空时检查 rejected，endpoint-socket-missing/endpoint-moved 必须从原获准宿主按精确身份停止旧实例，在稳定安装目录重新启动。禁止把安装目录链接回源码来掩盖问题。
- upgrade: 正常发布只更新安装内的受管理文件，保留私有状态；源码搬迁不应移动稳定安装根。确需搬动运行状态时先收口对应服务，复制保留材料，安装完成后重新启动并核验。新的管理服务会检查 socket inode/路径丢失并退出，不承诺透明迁移活 socket。
- distinction: 本次目录迁移破坏的是额外管理转发的监听路径。已有 owner 原生路径仍在 App 自身状态目录，因此已有任务收发不应依赖这类安装内转发。

## Goal 已 active、客户端显示滞后时的原生刷新

- scope: 本节只针对Codex Desktop及当前已核对的原生接口，不是所有Agent通用API。其他工具可能没有同样的Goal状态或加载机制，目前不额外验证，也不将本方法推定为已支持。
- condition: 已确认精确原对话及同一Goal，已有active证据与客户端暂停显示不一致；没有较新的用户暂停/取消、预算或权限边界。先区分状态未刷新与Goal真的仍为paused/blocked，不能把所有暂停都归为显示问题。
- action: 当前宿主确实提供原生 navigate_to_codex_page 时，在用户要求核对/恢复该对话的范围内，调用一次 navigate_to_codex_page({threadId: 原对话ID})；它打开已有对话，不发送输入、不创建新Goal、不换模型。当前原生工具全名为 mcp__codex_app__navigate_to_codex_page；其他宿主先查实际工具目录，缺失就如实记录，不杜撰agentctl子命令、另起服务或转用UI自动化。
- mechanism: 已核对的客户端加载/恢复路径会调用 thread/goal/get，再经 beginThreadGoalHydration 更新会话的threadGoal；原生 thread/goal/updated 事件也能更新该状态。因此打开原对话可以作为刷新尝试，不保证每次导航都触发重新加载，也不把导航当作将paused改为active的操作。
- verification: navigated=true只证明导航成功。随后核对同一Goal的原拥有者状态/事件与工作接续；用户明确确认客户端已恢复也可作为客户端层证据，与原生状态及进展交叉核对。无法读取时保留goal_resume_pending，不声称已看到卡片；一次刷新后仍不一致就保留实际缺口，不循环切换对话或重启客户端。
- evidence: 实际案例中执行过原生打开对话，未成功执行UI操作，之后用户确认恢复；加载路径有上述代码证据，但没有完整追踪证明这一次恢复唯一由导航造成。复用的是有边界的刷新方法，不把这一观察写成必然恢复结论。

## 长历史快照失败后的轻量通知

- symptom: 默认 desktop probe/read 的 owner/follower 快照受帧上限约束；frame-size 是读取快照失败，不证明目标没有 owner，也不证明发送过本次正文。
- path: 当前任务只通知已有精确 ID，尚未发送本次消息且默认只读探测因大快照失败时，使用既有 --provider codex --scope history 的 probe 读取 owner；已知目标在运行且要插入时再 send --mode steer。该显式 scope 的 probe/send 是轻量原生 IPC，不走管理桥接，也不加载全会话快照；不要混淆为 SQLite 写入、历史导入或新建模型进程。
- example: `coop agents probe --provider codex --scope history --thread <原ID>`；原状态及授权允许后，`coop agents send --provider codex --scope history --thread <原ID> --mode steer --message <原通知>`。命令入口为 coop，正文可用 stdin/message-file；不用 shell eval 或失败后自动改成 start。
- limit: 本节只适用尚未 send 的只读失败。history start 被拒绝，不能绕过忙碌检查；已有可靠运行状态且需在本轮接收实质交接时可 history steer，不限紧急情况，不为等 idle 无限搁置。send 已调用且 unknown 时先查原记录，不换接口重发；轻量 probe 只确认 owner，不证明 idle/active、桌面列表、完整历史或模型已采用。用户明确无需回复的通知不索要采用回执。
