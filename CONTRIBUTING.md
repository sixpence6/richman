# 贡献指南

**只想讨论或反馈？不需要安装工具。** 在 GitHub 提 Issue。现在仍是讨论阶段，[金币小镇](demo/README.md)仅供展示。共识通过 PR 写进[决策记录](docs/discussion.md)后，才成为后续开发依据。

## 1. 每台电脑首次准备

第一次用 Agent？先看[新人指南](docs/start.md)。Agent 先检查 Git 和 Node.js 26，工具齐全后才运行 `node tools/flow.mjs doctor`。它不会登录、安装或推送；已有其他检查时先联系项目负责人。

开发前阅读[使用许可](LICENSE)。请项目负责人通过仓库协作邀请或在工单中明确授权你为原项目贡献，保留授权记录。不要把公开可读、Fork 或 `ready` 当成授权。提交原创贡献表示同意按该许可供原项目及后续团队维护。

以下为手动备选。安装 Git 和 Node.js 26（只用于协作工具，不决定正式游戏技术栈）。已有克隆可跳过前两行。先核对来源，阅读 `tools/flow.mjs` 后再安装。以下命令都在仓库根目录执行。

```sh
git clone https://github.com/tongshangguizhi/richman.git
cd richman
node tools/flow.mjs doctor
```

只在确认缺少本项目推送检查且同意安装时继续：

```sh
node tools/flow.mjs install
node tools/flow.mjs doctor
```

`install` 只在这份克隆的 Git 目录安装推送前检查，不需要管理员权限或 npm 依赖。重新克隆要再安装。已有钩子或自定义路径时不要覆盖，联系项目负责人。已获协作授权但没有写权限的贡献者将上面的克隆地址换成自己的 Fork 地址，先同步上游，向原仓库 `main` 提 PR。

## 2. 一次只做一件事

拆分方案、判断前置与认领前，按[工单分工指南](docs/issues.md)核对；先搜已开的 Issue 和 PR。没有重复再建单，写下「我来做，改哪些文件，不改什么，怎样算完成」。同文件有多人改动，约好先后顺序。改依赖、公共接口、计分或架构要先讨论。下面的 `12` 是示例编号。

```sh
git status -sb
git switch main
git pull --ff-only
git switch -c docs/12-meeting-notes
```

第一行有不认识的改动就停下询问。不要让多个 Agent 同时写一个工作目录。分支用 `类型/编号-英文短名`，类型可用 `docs`、`feat`、`fix`、`content`、`test`、`chore`。

**给 Agent 的任务模板：**

```text
先读 AGENTS.md 和 .agents/skills/richman-team/SKILL.md，按任务选择材料。
任务 #12：仅在 docs/discussion.md 整理本次会议已确认的决定。
验收：写清日期和依据，分开列出未决问题，不动 demo，不实施方案。
先告诉我根据哪些文件、打算怎么验证。结果给我看，不自行提交或推送。
```

<a id="help"></a>

### 卡住了怎么求助

遇到别人的改动、权限不足、前置未完成或需求冲突，先停下相关操作，不要强推、清空文件或猜测规则。普通故障先找一条能验证的线索，同一问题两次尝试仍无进展就停；不必为了凑次数再试。远端操作超时先查结果，不能直接重发。

可以发 `$teach 我卡住了，请帮我整理一段求助信息`。把下面几行发给项目负责人。公开留言前去掉隐私和密钥，敏感问题私下联系。

```text
我在做哪张单、希望看到什么：
实际看到什么（只贴关键报错或脱敏截图）：
试过什么、结果如何、哪些还不确定：
需要谁确认哪一件事：
哪些能继续、哪些先暂停：
```

收到新证据或明确答复后，从暂停处继续。其他问题记下来另谈，不扩大本单。

## 3. 自审、提交、上传

先看 `git status --short` 和 `git diff`，按[审查标准](docs/review.md)验证。确认后逐个添加本任务文件，再核对暂存区。以下示例仅用于已获授权的提交和推送。

```sh
node tools/flow.mjs check
git add docs/discussion.md
git diff --cached
git commit -m "docs: 记录会议结论和待讨论问题"
git diff main...HEAD
node tools/flow.mjs read
```

读完输出，核对完整差异和验证证据，**再执行末尾打印的 `confirm` 命令**。复制确认结果中的「规范版本」整行，稍后填 PR。每次产生新提交都要重新阅读和确认，不能沿用上一提交的确认。

```sh
git push -u origin HEAD
```

推送被拦时按提示处理。不要强推或跳过钩子。网页编辑器、某些 Agent 和未安装钩子的克隆不会运行本地检查；同样要阅读规范，使用有终端的可信克隆检出对应提交并完成检查，再填写 PR。

## 4. 请项目负责人审查

在 GitHub 点 **Compare & pull request**，目标 `main`。保留模板字段，内容写在各自冒号后面。例如：任务写 `Closes #12`，验证结果写实际命令、结果和没测的范围，风险与回退写出如何恢复。「队友验收」写一句[不用读代码也能照做的步骤](docs/review.md#acceptance)，写的是如何验证，不是宣布通过。项目负责人会结合 Agent 的审查结果和实际证据决定是否合并。

`repo-check` 失败时点 Details 看哪一步出错。信息不全就编辑 PR 正文；版本不一致先同步 `main`，重新核对、阅读和确认，更新正文。代码有问题就在原分支追加修正提交。请根据项目负责人的意见补充修改，只有项目负责人按[合并条件](docs/review.md)确认后才能合并。
