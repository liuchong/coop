# coop

让本机不同 AI 编程工具里的独立对话互相通信、交接和协作。用真实会话 ID 定位对方，按各工具的实际能力选择发送方式，并读回同一会话的结果。

项目只操作本机客户端和本机控制接口。客户端在处理消息时仍会按自身配置调用模型。

## 安装

准备 Git、Bun 1.4 或更新版本。进入此仓库的检出目录，执行：

```sh
bun tools/install.mjs
```

安装器在 `~/.coop/source` 克隆一份可维护的 Git 源码，在 `~/.coop/install` 放编译产物，将命令链接到 `~/.local/bin/coop`。从其他来源安装时，可传 `--repo URL_OR_PATH`。可用 `COOP_HOME` 选择安装根目录。广播和控制状态按默认放在 `~/.local/state/coop`，可用 `COOP_STATE_DIR` 指定独立位置。

安装器在共享 Skill 目录及已有的工具配置目录建立链接。遇到已安装的同名 Skill 保留原入口，并报告冲突。只安装命令请加 `--no-skills`。命令未在 PATH 时用 `~/.local/bin/coop`。

## 开始使用

```sh
coop agents catalog
coop agents discover
coop agents list --provider codex
coop agents probe --ref '<确认过的原生 ref>'
```

查看 [按工具划分的能力](skills/agent-control/references/capabilities.md)、[发送模式](skills/agent-control/references/delivery-modes.md)和[身份头](skills/agent-control/references/identity.md)。确定同一会话、消息内容和授权后再发送。保存原会话 ref，收到响应后仍须读回真实回复。工具版本变化时，从只读探测开始。

[Skill 索引](AGENTS.md)包含定向通信、广播、结对编程、工作组、省额度模式和自维护。可以直接对已经安装 Skill 的工具说“把这项工作交给另一个已有对话”“和另一个工具结对审查”或“广播这份更新，暂停的对话恢复后补读”。

## 更新与修复

进入安装输出的 Source 目录。拉取上游并重装用 `bun tools/install.mjs --update`；安装当前本地已提交修复用 `bun tools/install.mjs`。先确认工作区干净。用户现有配置、会话和广播状态继续沿原位置使用。

已知适配失效时，先用当前工具的原生帮助、文档及受支持的本机方式完成当前协作，再把有效修法写回源码、测试并重装。参见 [自维护 Skill](skills/coop-maintenance/SKILL.md) 和 [贡献指南](CONTRIBUTING.md)。
