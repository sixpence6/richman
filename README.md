# Richman · 财税主题网页游戏

**源码公开，禁止商用和未经授权的二次开发。** 允许非商业学习和本地试用；获授权成员可继续开发原项目。详见[使用许可](LICENSE)。

我们想做一款融入财税知识的网页游戏。具体怎么玩、面向谁、用什么技术，由团队一起决定。

**[新人入门（可直接发到群里）](docs/start.md)** · [项目进度与当前目标](docs/status.md) · [第一次分工演练](docs/rehearsal.md) · [遇到困难，怎么求助](CONTRIBUTING.md#help)

- **参加讨论**：打开[讨论提纲与决策记录](docs/discussion.md)。只想提想法，可以直接[发起讨论单](https://github.com/tongshangguizhi/richman/issues/new?template=proposal.md)，不用安装开发工具。
- **参与协作**：先读[贡献指南](CONTRIBUTING.md)。请 Agent 协助前，让它读 [AGENTS.md](AGENTS.md)。
- **看个例子**：[金币小镇 · 展示原型](demo/README.md) 可以单独试玩，也可以跳过。它不是正式版本，不代表已决定的玩法、画风或技术方案。

## 第一次参与，不知道下一步做什么？

用 Git 克隆后，在 WorkBuddy、豆包工作、Codex 等工具里打开包含 `AGENTS.md` 的 `richman` 文件夹，核对来源后新开会话。三个 Skill 随仓库提供，不需要全局安装。其他 Agent 不一定自动识别，可以按下面的路径手动读取。

在项目里说 **「进入教学模式」** 或手动发 **`$teach`**，不用先学 Git。也可以直接说到哪儿了，例如：

```text
$teach 我只想提一个玩法建议，需要装什么吗？
$teach 我已经改完文档了，怎么让队友检查？
$teach 我看到一个红叉，不知道该点哪里。
$teach 队友请我验收，我不懂代码，应该看什么？
```

[新手向导](.agents/skills/teach/SKILL.md)只看进度，每次教你一步，告诉你怎样算做对了。它不会自动开启，也不会替你改文件或上传。做完后再发 `$teach` 加上结果即可。找不到技能时，直接发「请手动使用 `.agents/skills/teach/SKILL.md`，只教我下一步」。

## 有一个点子，还没想清楚？

说 **「进入反问模式」** 或手动调用 **`$grill-me`**，每轮只聊一个玩家能感受到的问题。不问技术和架构，想不到可以说「给我几个例子」，想停就说「总结」。输出是讨论草稿，不会自动变成开发任务。

```text
$grill-me 我想把财税知识融进游戏，但不想让大家觉得像在考试。
```

没有识别到或出现同名技能时，直接发「请使用本仓库 `.agents/skills/grill-me/SKILL.md` 的玩法反问陪练，每次只问我一个问题」。[查看项目版陪练](.agents/skills/grill-me/SKILL.md)。

## 团队如何分工

从[工单分工指南](docs/issues.md)开始。说 **「进入项目协作模式」** 或尝试 `$richman-team`；未自动发现时，把下面这句直接发给 Agent：

```text
先读 AGENTS.md 和 .agents/skills/richman-team/SKILL.md，按当前阶段工作。
把以下方案按可独立验收的结果拆成工单草稿，列出先后关系和第一批可认领项。
未确认的决定单列，不要发布到 GitHub。
```

同一个[协作入口](.agents/skills/richman-team/SKILL.md)也可用来认领、实现、准备 PR、只读复核和交接。只加载相应阶段，不用每次复制整套手册。

## 交接和日常协作

**代码库是第一来源，聊天记录不是项目规范。** 玩法共识查[决策记录](docs/discussion.md)，实际行为看已合并代码和测试，提交与审查按[贡献指南](CONTRIBUTING.md)和[审查标准](docs/review.md)。

首次开发前，Agent 按[新人指南](docs/start.md)主动检查 Git、Node.js 和本地推送检查。缺什么才问你是否安装，确认后由 Agent 操作并复查。仅参加讨论无需安装。

提交后执行 `node tools/flow.mjs read`，自审后按输出确认，再推送任务分支。PR 由 `repo-check` 检查，采用 AI-first：Agent 先检查并解释证据，项目负责人审查和合并。首次建仓和开启保护见[维护手册](docs/maintenance.md)，更换负责人按[交接清单](docs/handover.md)验收。

参与开发前，请项目负责人确认协作授权，阅读[贡献指南](CONTRIBUTING.md)和[许可条款](LICENSE)。请只提交有权分享的内容，注明第三方素材的来源和授权，勿上传真实票据、个人信息或密钥。
