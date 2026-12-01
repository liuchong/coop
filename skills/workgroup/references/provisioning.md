# 组建、角色装配、校验与恢复

## 确定范围与成员

- authorization: 核用户是在定义、准备还是要求实际组建并推进。只定义就创建适用资料，不 discover/create/send 或启动 Goal；实际组建仅在本任务授权内完成必要动作，不因成员池列出候选就全部启动。
- records: 复用当前项目的获准私有工作位置和唯一进度入口。按 group、participant、role-binding 模板填写真实任务；组内 ID 在本组稳定唯一，原生会话是实际绑定对象。正式产物进项目，临时状态和辅助文件按 ai-storage，不在 本仓存业务记录。
- names: 创建成员前按 [共同命名规范](../../pair-programming/references/session-naming.md) 确定 Group.name，默认沿用第一个对话名字；所有成员使用该名称，角色后缀可选。人类明确改名时沿原 ID 更新标题并读回，不改模型或重建会话；不支持改名时保留真实标题与未同步说明，不反复卡工。
- select: 从成员池选择准确 Profile，每个参与者可有多个角色。初始常见三方示例是 Codex 承接用户/最终验收、Antigravity 组织工程、OpenCode 做独立任务；它不是强制分工。两个 OpenCode Flash 通常选择当前可用一个；同工具同配置多次出现须有不同会话和实际分工收益。
- methods: 加载当前任务需要的角色和方法；测试、审核、攻坚等称呼不新增权限或改变业务实现/集成验收/保护性单测顺序。既有 ROLE 定义仅按当前明确选择复用职责，不自动启用其旧执行配置。

## 从创建到开工连续推进

- create_first: 已授权加入成员且该工具支持不发首条的空对话创建时，只核必要的本机实例、项目归属、名称和原 ID 去重，随即创建并登记。空创建不启动模型，不能拿完整模型目录、额度、全部参数观察或另一成员的接入研究作其前置；接口若创建即提交首条，则在首次提交前完成必要的授权和指定配置确认。
- one_owner: 指定一个当次创建者，沿已确定原生 ID 续接。能用现有入口完成的创建由当前创建者直接做，不为了省自己的 token 把简单动作转成另一成员的长接入调查；确需别人创建时同步唯一归属，不双方同时创建或反复列出同一结果。
- first_work: 在必要发现/创建时就准备首批真实任务、当前允许阶段、实际执行目录、资料定位、产出与核收者。会话创建及必要配置确认后，同一组建过程立即提交这批任务，不把“空对话已创建”当组建完成，不等待额外的欢迎、接单、模型自报、模板全部填满或用户再催开工。工作内容按当前授权，先讨论设计就派设计讨论，不擅自提前业务写入。
- first_delivery: 先核 create 的 initialDelivery。已提交首条就核原结果，不再 send；未提交则沿同一会话提交一次。首条正常业务结果同时提供采用和运行证据，不另发“验证你能否工作”的空任务或要求其只做接入检查。提交不明先查原消息，不能重发或重建。
- bounded_setup: 只用已支持的目标入口及已有配置证据做必要核对；遇 unsupported 或字段未暴露，记录一次准确缺口和可行下一动作，停止重复相同命令、全盘日志/数据库扫描或临时反向工程。接入实现缺功能是单独的维护事项，不把它混成无期限的业务开工准备，也不派另一成员重复同样的能力普查。
- real_blocker: 模型真实运行信息尚未产生、无关可选字段或形式化状态未填齐，不阻挡已确认配置下的首批任务；配置可见但为 default/auto 不能充当明确指定型号。当前明确要求的模型/High/窗口确实无法选择或确认时，保留同一空会话，一次说明尚缺哪项、现有接口为何不支持、可用的原生设置或必要维护方案；不伪造匹配、不偷换模型、不用未获准模型付费试跑。仅该成员受阻，其他成员继续可独立推进的已授权部分，保留用户明确要求的讨论/验收依赖，不越过它们。

## 发现和绑定活会话

- discover: 读取 Agent Control 及目标接入参考，沿 discover/list/probe 精确核桌面实例、实际控制进程与会话。确认 tool/surface、PID 和出生身份、有效 ref、原生 ID/标题、项目目录；元数据读取不发送测试任务。
- setup: 按上节先完成可用的空创建/登记，兼容且同任务的活会话则直接复用；已有会话离线先恢复原 ID。只有创建即推理的接口才把必要模型选择放在创建前。缺接口不静默换 CLI、headless、模型或权限；重启保留全部受影响会话，沿既有重启规范。
- profiles: 先核对目标会话的原生目录、实际生效模型与配置。保留用户已经确定的参数，遇到跨度较大的替代按授权和任务需求调整。
- proof: bound 需同一个实际收件器和原 session，目标参数已确认，无明确 mismatch；观察不到精确上下文或尚无运行消息分别记未知，不为补齐 observed 付费试跑。active 还需正常获准工作产生的采用/执行证据。
- entries: 核同一原生会话存在于正确项目持久列表；OpenCode 桌面沿 desktop-open/register 与原 ID 读回，关闭标签后仍有查找/续接路径。不能把 CLI 输出、某个 endpoint 或后台记录当桌面已登记。

## 装配角色提示词

- compose: 发起方按固定顺序合并当前原始意图与授权、项目有效规则/施工/阶段、参与者定位与已选角色、明确责任及写权、组内必要通信目录、交回与核收目标、进度汇总档位。无固定分工且选用修复与复核轮换时，在首批真实任务写清谁确认问题谁修、可写范围与修后的复核人。直接使用角色绑定中的真实 Instructions 与 Methods，不把池里的概述交给对方自由猜范围。
- payload: 每条跨对话消息先放统一 Identity，正文说明本次组、接收参与者和工作项；提供必要原需求及可读资料定位、输入基线、产物和完成条件。只传当前成员获准读取的内容，不把整组日志/凭证广播出去。
- no_eval: MDP 字段是数据，methods 是 Skill 引用；不 shell eval 拼接字段，不把提示词当脚本。未知值和占位符在准备状态保留，实际派工必须补齐具体规格；反复提醒已授权边界不等于要用户再次批准每个内部任务。
- dispatch: 精确调用 Agent Control 原生发送一次；本轮相关协调用支持的及时模式，投递未知核原消息，保留实际返回。首条正常任务回复或原生动作可证明采用，接口 accepted 单独不能。没有主动回信入口时约定由发起方读原生结果，不假装双向发送已可用。

## MDS 与激活前语义核对

- schemas: MDS 只检查字段、类型、枚举及表格形状；不会核进程、授权、文件存在性、跨文件关联或语义真实性。当前没有新的 workgroups CLI 命令，以下使用已存在的 formats validate；不把结构验证称为活态验收。
- root: 仓库验证从 本仓源码根运行；实际项目中把 --schema 改为稳定安装中的同名模式路径，最后参数改为真实私有记录路径。不得将占位路径直接交 shell 执行。

```sh
coop formats validate --schema schemas/workgroup-pool.schema.mdp skills/workgroup/resources/member-pool.mdp
coop formats validate --schema schemas/workgroup-role-pool.schema.mdp skills/workgroup/resources/role-pool.mdp
coop formats validate --schema schemas/workgroup.schema.mdp skills/workgroup/templates/group.mdp
coop formats validate --schema schemas/workgroup-participant.schema.mdp skills/workgroup/templates/participant.mdp
coop formats validate --schema schemas/agent-identity.schema.mdp skills/workgroup/templates/participant.mdp
coop formats validate --schema schemas/workgroup-role-binding.schema.mdp skills/workgroup/templates/role-binding.mdp
```

## 激活和每次重绑定的必要检查

| 检查 | 必须满足 |
| --- | --- |
| 组内关联 | Group/Members 中 ID 唯一，Profile 存在，binding 与角色文件的 group_id/participant_id 一致；角色 ID 存在且不重复，Parameters 的 provider/model/reasoning/context 各一条；职责指向组内成员，Goal 所有者与实际目标一致 |
| 对话独立性 | 两个参与者不得用别名重复绑定同一原生会话；相同进程下的不同原生会话可以分别参与 |
| 运行定位 | 精确 tool/surface、PID/出生身份或等价原生实例证据和活收件器对应同一会话；prepared/未创建/example=true 不得标 active |
| 参数 | provider/model/High 符合所选配置，显式窗口正整数且有支持依据，默认窗口不臆造；确认与实际观察分别记录，mismatch 不隐藏 |
| 角色装配 | 职责、范围、阶段、写权、产物、验收及回信目标足够明确；所有引用可读，待填写标记全部替换后才派工 |
| 持久入口 | 原 ID、标题、目录/项目与支持的桌面列表读回一致；无法核查的层次准确记缺口 |
| 责任闭环 | 工程负责人、最终验收者和用户汇总人明确；工作项拥有者、核收者和下一责任人存在；独立验收要求由真正另一对话满足 |
| 真实状态 | 接受/采用/实施/核收分开，保留仍未完成、在途、失联和阻塞，不以模板或配置文件作完成证据 |

## 恢复与有限接替

- resume: 读当前组/绑定/进度，再核变更的 Runtime 和在途消息；目录/模型未变复用已有证据，不全员重复创建或重读全部上下文。
- continuation: 用户明确要求“先完成维护/排障，再回来继续”时，原负责人收到完成结果后沿原任务、会话与授权续接，不再等用户重新催开工。AI 自己因等待维护而记的暂停不等于用户主动暂停；用户确实暂停、取消或改范围时仍严格遵守，不能借本条恢复。
- fallback: Flash 的一个 provider 确实不可用时按已有明确替用规则保持同会话切另一个，先排除未知投递；更新配置依据、实际元数据和必要协作对象。用户另有 provider 锁时遵守；其他模型/成员的接替必须明确交接当前未完项、上下文、写权和 Goal，不把新对话伪装成原会话。
- maintenance: 日后新增配置、角色或方法先维护唯一数据源及模式/引用，集中验证后签名交付并安装；实际在用成员只在自然边界按授权采纳，不因磁盘定义改变而静默换模型或重启任务。
