# 排查、安装和维护

## 常见结果

| 现象 | 判断/下一步 |
|---|---|
| discover有进程，没有receiver | 只证实App存活。检查该产品是否发布manifest、inbox或server；不要拿history替代 |
| Cursor无manifest | bridge未开/实验flag无效/升级改变路径。必要 setup/restart 沿用 Skill 的本机持续授权；先保存受影响对话状态，重启后回复原对话并核实续接 |
| Cursor标题在agent ls里不一致 | CLI命名空间与Desktop不同，使用Desktop Bridge listThreads |
| Codex history有ID，probe无owner | 历史存在但Desktop未持有/未加载；不能发给另一个同名会话 |
| OpenCode历史会话桌面找不到 | 共用后端不等于桌面Tabs。列desktop-open并核对window/server/session |
| 401 | 鉴权缺失或旧了，重新从可信来源发现；不输出密码、不降级绕过 |
| HTTP204，没回复 | 只表明prompt接受。读取后端消息/模型错误/额度；不能重复发送做“重试验证” |
| Claude list空 | 无兼容活inbox、CLI版本/账号/初始化问题，或只有消费聊天；不代表历史被删除 |
| Claude写入但不执行 | receiver可能hold/refuse/排队/权限/额度；transport-written不是processed |
| Inspector9229被占用 | 不抢、不关别人的debugger；先查当前归属，待释放后再操作 |
| Inspector启用后连接失败 | 状态不确定，检查目标debugger监听是否残留，不连续发SIGUSR1 |
| renderer context changed | 私有结构版本不兼容，停止写操作。核对当前bundle/SDK，补测试再适配 |
| managed卡住 | read看events，pending看权限/问答，确认原生认证；不自动approve |
| rpc-returned但仍有输出 | ACK不是模型完成。继续读native turn/completion或Pi settled |
| socket路径过长 | 设置短的私人持久COOP_CONTROL_STATE，不能转为公开共享目录 |
| native Skill没显示 | 检查链接、禁用状态、客户端缓存；刷新技能或新开会话，不为此重启所有App |

## 依赖与平台

普通CLI使用已编译的Eliscript/Bun发行，POSIX Unix sockets；发现用ps/lsof，Codex管理链使用所选App内置Node。运行不需要Python、C编译器或现场构建。macOS原生信号检查已包含在发行内，`inspector-build`只读核对能力；受控Inspector仍需当前明确授权、精确进程身份和空闲端口。缺能力报具体接口不可用，不擅自安装；其他宿主原生分支未验证时不冒充可用。

本Skill不提供Windows named pipe、不自动跨SSH/WSL/容器发现、不扫网络，不假装这些边界已经验证。OpenCode GUI连远程server时desktop Tabs可以显示远程endpoint，但本Skill HTTP请求只允许loopback；需另行设计受信任远端适配，不自动发到外网。

## 安装与可发现性

canonical来源是共享助理仓库skills/agent-control。`agentctl install --apply`先预检所有目标，任何不同文件/目录/链接冲突都拒绝；正常创建相同canonical的symlink，多次幂等：

```text
~/.agents/skills/agent-control
~/.codex/skills/agent-control
~/.claude/skills/agent-control
~/.cursor/skills/agent-control
~/.config/opencode/skills/agent-control
~/.pi/agent/skills/agent-control
~/.kimi/skills/agent-control
~/.kimi-code/skills/agent-control
~/.gemini/skills/agent-control
~/.qwen/skills/agent-control
~/.gemini/config/skills/agent-control
~/.gemini/antigravity-cli/skills/agent-control
```

共享助理标准installer也会维护它已有的共享链接范围；Skill安装器补其它native roots。上述是文件入口，**不等价每个运行中模型已加载**。Gemini/Qwen等支持skills，可能有enable/refresh机制；其它工具不支持原生Skill时，直接读取`~/.agents/skills/agent-control/SKILL.md`。不为“所有agent”擅自改每个产品的MCP、hooks、全局工具权限或项目配置。

[Gemini skill discovery](https://geminicli.com/docs/cli/skills/)与[Qwen personal skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/)可用于核对其原生入口。其它根路径随版本变化时先查安装版文档，不创建不确定的配置文件。

## 维护与验收

Antigravity 的 model-required、现有 CDP 缺失、CLI namespace 镜像与原生 TUI CSRF 边界，见 [专项说明](antigravity.md)。这两种产品的原生 skills 位置不同于 Gemini CLI 的 `.gemini/skills`。

分层运行与逐例计时入口（不隐式启动真实产品 E2E）：

按 [本项目构建与验收](../../../CONTRIBUTING.md) 从 Git 源码重装并核对安装记录。实际客户端验收按当前授权；模拟结果与真实采用分别记录。
