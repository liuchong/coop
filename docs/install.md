# 安装手册

## 准备

- Git 和 Bun 1.4 或更新版本。运行 `git --version` 和 `bun --version` 核对。
- 有权访问本仓库的 GitHub 账号，以及可访问公开 npm 仓库的网络。编译依赖由锁文件固定，MDP SDK 随源码提供。
- 想协作的两个工具已安装。已有会话的运行与登录状态由各工具管理。

构建、安装和隔离回归已在 macOS 开发环境验证。各工具的桌面、CLI 和本机服务能力分别见 [能力表](../skills/agent-control/references/capabilities.md)。需要 macOS 原生窗口、进程或资源检查时，以该能力表为准。

## 从仓库安装

用平常已经配置好的 Git 访问方式克隆。已经用 GitHub CLI 登录的用户也可以用 `gh repo clone liuchong/coop`。

```sh
git clone https://github.com/liuchong/coop.git
cd coop
bun tools/install.mjs
```

安装器默认沿当前检出的 `origin` 克隆维护源码。如果已经拿到一个完整的本机检出，可以显式用它作为来源：

```sh
bun tools/install.mjs --repo "$PWD"
```

后者的更新上游就是本机仓库，保留该检出，或在确需切换上游时核对维护源码的 `origin`。私有仓库报认证错误时，先用同一 Git 入口核实访问权限。安装器沿用 Git 的已有认证。

| 路径 | 用途 |
| --- | --- |
| `~/.coop/source` | 可维护的 Git 源码。改适配、说明和测试在这里做。 |
| `~/.coop/install` | 当前运行包、Skill、文档及 `installation.json`。安装记录保存构建所用提交。 |
| `~/.local/bin/coop` | 稳定命令入口。 |
| `~/.local/state/coop` | 广播、核收及控制状态的默认位置。 |

`COOP_HOME` 可指定不同的源码和安装根，更新和登记时沿用同一设置。广播等状态默认遵循 `XDG_STATE_HOME`，也可用 `COOP_STATE_DIR` 单独指定。各工具自己的原生会话和配置仍在各工具管理的位置。

## 核对命令与 Skill

```sh
~/.local/bin/coop --help
~/.local/bin/coop agents catalog
~/.local/bin/coop agents install
```

如果终端已经把 `~/.local/bin` 加入 PATH，后续可直接用 `coop`。安装器默认登记六个 Skill，覆盖共享 `~/.agents/skills` 以及已存在的客户端配置目录。登记返回每条路径的状态：

- `registered` 表示指向这次安装的 Skill。
- `missing` 表示可以登记。检查后运行 `coop agents install --apply`。
- `conflict` 表示已有同名文件或不同的链接。安装器保留它。可直接指定本次安装中的 `SKILL.md` 路径，或由用户决定以后保留哪个入口。

首次使用可在新对话里显式要求加载目标 Skill。已有对话在适当边界重读。文件存在和客户端实际采用分别核对。只安装命令可运行 `bun tools/install.mjs --no-skills`。

部分桌面能力需要额外登记。例如 OpenCode 的窗口和项目标签控制先用 `coop agents setup-opencode` 看计划，再在获准的情况下用 `--apply`。详见 [桌面接入](../skills/agent-control/references/desktop.md)。

## 更新与重装

进入安装时打印出来的 Source。先看工作区和上游，源码有在做的修改时先保留。

```sh
cd ~/.coop/source
git status --short --branch
bun tools/install.mjs --update
```

`--update` 采用快进拉取。自己已修好并提交改动时运行 `bun tools/install.mjs`，它使用当前本机检出。重装后对照 `git rev-parse HEAD` 与安装记录的 revision，再检查对应 Skill。完整恢复流程见 [自维护手册](maintenance.md)。

## 移除

先确认没有当前任务依赖 coop 的托管进程或待核收广播。用 `coop agents install` 列出登记，再逐个核对命令及 Skill 的链接目标，只移除本次安装拥有的链接。之后可移走 `~/.coop/install`。默认保留源码检出和外置状态，用户仍可读原生对话和广播记录。以后重装可复用原源码。
