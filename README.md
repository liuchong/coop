<p align="center">
  <img src="docs/assets/coop.png" width="176" height="176" alt="三只通过电路互联的电子小鸡">
</p>

<h1 align="center">coop</h1>
<p align="center">Connect the coding-agent sessions you already use.</p>

**coop 让本机不同 AI 编程工具里的独立对话一起工作。** 你可以把任务交给已经打开的对话，让另一个工具审查改动，或者让多个会话按分工完成一项工作。每个参与者继续使用自己的原生会话、模型和项目工作区。

## 能做什么

- **定向通信与交接。** 按工具、项目和原生会话 ID 找到接收方。发送后可以读回同一会话，确认对方实际怎么处理。
- **结对、工作组和广播。** 两方可以轮换开发与复核。多人协作可以先约定写入范围、验收责任及回传时机。暂停的对话恢复后可补读广播。
- **按现场能力操作。** 查询工具支持的模型、思考档和额度。选择发送方式时区分立即接续、插话、排队和只读历史。
- **随客户端升级继续维护。** 安装时保留一份源码。适配出问题时，先用当前可用的原生路径完成协作，再修、测、重装。可复用的修复可以走 PR。

## 安装

需要 Git 和 Bun 1.4 或更新版本。当前构建及测试已在 macOS 验证，各桌面适配的支持范围见 [工具能力表](skills/agent-control/references/capabilities.md)。

```sh
git clone https://github.com/liuchong/coop.git
cd coop
bun tools/install.mjs
```

安装器会把源码和运行包分别放在 `~/.coop/source` 与 `~/.coop/install`，将命令链接到 `~/.local/bin/coop`，并在共享入口及已存在的工具配置目录登记 Skill。私有仓库访问、PATH、冲突、升级与卸载见 [安装手册](docs/install.md)。

## 第一次交接

在已登记 Skill 的工具里，可以直接说：

> 把这个项目的当前改动交给另一个已经打开的 Codex 对话做只读审查。先确认是正确的项目，把审查范围和当前提交发过去。对方报告实际结果后再汇总。

也可以从命令行先核对目标：

```sh
coop agents catalog
coop agents discover
coop agents list --provider codex --scope desktop
coop agents probe --ref "$target_ref"
```

`$target_ref` 是从列表中选中并核过项目的那条原生引用。发送正文、统一身份头、读回和超时处理见 [使用手册](docs/usage.md)。

## 文档

| 我想做什么 | 去哪里 |
| --- | --- |
| 安装到新机器、检查 Skill 能否加载、更新或卸载 | [安装手册](docs/install.md) |
| 找对话、发消息、读结果、广播或恢复协作 | [使用手册](docs/usage.md) |
| 看跨工具真实交接、结对互审、多人分工和断点恢复怎么用 | [使用案例](docs/examples.md) |
| 查客户端升级后的适配问题、从源码修好并重装 | [自维护手册](docs/maintenance.md) |
| 找到所有 Skill 与启动条件 | [Skill 索引](AGENTS.md) |
| 构建、测试和贡献修复 | [贡献指南](CONTRIBUTING.md) |

coop 连接本机客户端与本机接口。各客户端按自己的账户、权限和模型配置处理输入。支持能力以目标工具和版本为准，历史可读、投递被受理和收到真实回复是三种不同的证据。案例中标明了实机记录、自动化验证和根据实际工作提炼的用法。

## 名字由来

名字取自 `co-op`（合作）和 `coop`（鸡舍）的双关。

## 许可证

coop 的软件及相关文档采用 [1 号公共许可证（1PL）1.0](LICENSE)，官方版本见 [license.pub](https://license.pub/1pl/)。安装包附带许可证全文，随包分发的第三方组件附带各自的许可证。
