# Cursor Desktop 原生控制

- entry: coop agents --provider cursor 默认使用运行中桌面的原生会话服务；macOS，显式 --allow-inspector。不是 CLI 的 agent ls/acp，不依赖外部路由服务。只支持本机 local Agent，不操作 cloud Agent。
- version: 按本机安装包提取当前入口类，核对运行中 App 版本及原生对象结构；跟踪官方最新版，更新后重新核验，不硬编码旧版压缩变量名或保留旧版回退。[官方下载](https://cursor.com/download)与[更新记录](https://cursor.com/changelog)用于核对当前发行；官方未提供稳定 Desktop 会话管理协议，这属于私有原生接口适配。
- discovery: discover.cursorNative 返回主进程 PID、出生时间和可执行文件。list 返回各真实 webContents.windowId 的本地持久会话、项目目录、workspaceId、原生 ID 和无凭证 ref。Agents 窗口能管理多个项目，窗口不是项目；每条会话自身的 workspaceIdentifier 才是归属证据。list --directory 可限制到精确已知项目，limit/total/complete 与 after/nextAfter/hasMore 标明分页边界；多页间目录可变化，按原生 ID 去重，不冒充原子快照。
- inspector: 校验同用户进程出生身份和 SIGUSR1 handler，确认 9229 没被其他进程占用后临时开启主进程 Inspector，仅连接 127.0.0.1；运行结束关闭自己开启的 Inspector，读回 listener 已回收；cleanupFailure 需先处理，不能忽略。已经由用户开启的 Inspector 保持原状。Renderer 仅通过 Electron debugger 的 Runtime 接口调用固定会话服务方法，不读写 DOM、不点击、不模拟键盘，不修改 App 包。
- restart: 正常请求不要求重启或启用实验 Bridge。磁盘安装包与运行时不匹配时，按 desktop.md 的持续授权、状态保存和原会话续接规则处理正常重启；不能每次发送都重启。

## 查找与创建

```bash
coop agents discover
coop agents list --provider cursor --allow-inspector --pid '<PID>' --limit 100
coop agents create --provider cursor --allow-inspector \
  --pid '<PID>' --window-id '<windowId>' --directory '<列表中的精确项目目录>' \
  --title '<任务名称>' --thread '<本次创建的固定 UUID>'
```

- project: 创建必须指定 PID、窗口和目录，目录须能从该窗口原生会话目录解析到唯一 local workspaceIdentifier。复用其原生环境，不切换用户工作区，不猜目录对应的 ID，不自动创建 Git 仓库。尚未登记的新项目、多根工作区与远程工作区目前明确拒绝，不用 CLI 替代。
- create: 调用 localRepo.createAgent，skipInitialSubmit=true，持久化原生标题并读回同一 ID、标题与 workspace。create 仅创建空对话，initialDelivery=not-submitted，随后显式 send 首条。没有自动推理、自动选模型或重复首条。
- start_work: 用户已授权加入 Cursor 时，按必要 PID/窗口/项目及原 ID 去重信息先创建这份空会话；模型目录/High/窗口的全面调查不能挡住空创建，也不用先启动或修复 Cursor CLI。创建与首批真实任务交接连续推进，任务资料和执行目录在创建时准备好，不停在“已创建”再等催促。首次推理仍须满足当前明确配置；核对沿已有原生选择/配置证据，缺运行观察不做空试跑。
- configuration_gap: 当前适配 create/send 不暴露 model/variant 设置，models --provider cursor 也不是已支持入口。指定参数缺证据时一次说明缺项和准确可行的设置/适配维护方案，保留同一 ID；default/auto 不是 Grok 4.7/High/500K 的证明，不能偷偷使用别的模型。此缺口不授权在业务任务里扫描全部 Cursor 数据、写原生数据库、反复执行不支持命令或把同样调查转包给另一成员；不得把全部协作停在接入普查上。
- continuity: 显式固定 UUID 便于不确定结果后核对；已存在且名称/项目一致时复用。partial 或 delivery=unknown 保留原 ID，先 probe/read/list，不生成替代 UUID。desktopRegistered/projectListed 对应原生仓库登记和 workspace 归属，不是像素验收或关闭重启证明。

## 持续发送与读取

```bash
coop agents probe --ref '<原生 ref>' --allow-inspector
coop agents send --ref '<原生 ref>' --allow-inspector --message-file ./instruction.txt
coop agents read --ref '<原生 ref>' --allow-inspector --after 0 --limit 50
```

- identity: instruction.txt 每条实际跨 AI 消息带统一七字段 Identity，查询及创建空对话不加身份头。
- input: 保留该对话原生模型、思考与权限，当前不映射 --model/--variant/--mode。忙碌返回 not-sendable，不取消、不中断、不用 force 模拟 steer；长任务的及时插入能力仍有缺口。submitted 只证明原生发送回调；unknown 保留 messageId，先核对原消息，不自动重试。
- read: after 是原生消息头索引，从 0 开始；按 nextAfter 分页，hasMore 表示还有消息头。只返回 user/assistant 正文；缺失或未物化的 bubble 会令 historyComplete=false，不能冒充完整历史。每次输出最多 4 MiB，历史头最多 100000，原生会话目录最多 20000。
- rediscovery: ref 绑定 PID 与出生时间，重启后旧 ref 失效。重新 discover/list 按原项目和 ID 找回，不把新进程或同名对话当原目标。

## 实验 Bridge

- explicit_bridge: 仍可显式 --manifest 使用原生实验 Desktop Bridge 的 list/probe/send，见 [桌面说明](desktop.md#cursor-desktop-bridge)。它有不同能力与范围，不提供 create/read，也不是原生服务路径失败后的自动回退。普通 agent ls 的 CLI 历史同样不能代替桌面列表。
