# 开发与维护

需要 Git、Bun 1.4 或更新版本，以及可访问公开 npm 仓库的网络。Eliscript 通过 Bun 锁文件安装。MDP SDK 随本仓提供，构建按散列核对编译器与 SDK。桌面功能沿本机各工具的实际运行条件。

```sh
bun install --frozen-lockfile --ignore-scripts
bun run build --out build/candidate
COOP_TEST_ARTIFACT="$PWD/build/candidate" bun run test
build/candidate/bin/coop agents catalog
```

构建输出目录每次使用新目录。运行环境只需要 Bun 和对应的原生工具；源码、已安装产物、原生状态与广播记录分别保存。源码修复提交后，从安装器保存的检出目录再次运行 `bun tools/install.mjs`。

如一个适配失效，只核查当前操作需要的那部分。先恢复协作，再将已验证的通用修正写回。通常涉及 `src/coop/agents`、`src/remote`、`resources/agent-cli.json`、`skills/agent-control/references` 与 `tests/agents` 中的对应文件。投递问题至少验证原生 ID、投递结果、对方回复；选不到目标时明确报错。模拟测试覆盖协议和失败语义，另外记录获准进行的实机验收。

提交应包含可复现的最小改动及测试。上游 PR 说明工具形态和版本、最小复现、预期行为、修复、测试以及实机验证范围。使用合成标识和脱敏样例。测试完成后清理本次编译及临时验收产物。
