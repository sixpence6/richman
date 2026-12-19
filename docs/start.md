# Richman 新人入门

**只想讨论玩法？** 先看[项目进度](status.md)，把一个想法发到群里就行，不必安装开发工具。准备参与开发的同学按下面三步走。

## 1. 加入团队

[注册 GitHub](https://github.com/signup)，把**用户名**发给负责人，确认邀请来自组织 `tongshangguizhi` 或其仓库 `tongshangguizhi/richman` 再接受。自己完成登录，密码、验证码和令牌不要发给任何人或 Agent。能下载不等于能上传。请先确认[原项目协作授权](../LICENSE)。

## 2. 拉取项目后，Agent 主动检查

**迁移前已下载？** 不用重新克隆。请 Agent 核对原仓库与新地址指向同一项目；确认不是 Fork、没有单独的推送目标后，经你同意，将 HTTPS 克隆切换到新地址（`git remote set-url origin https://github.com/tongshangguizhi/richman.git`）。SSH 用户保留 SSH。复核读取与推送地址，保留本地改动。

还没下载？把下面这句话发给能操作本机的 Agent：

> 请用 Git 把 https://github.com/tongshangguizhi/richman 克隆到我指定的空目录，已有项目不要覆盖。缺 Git 先问我。拉完直接读取根目录 AGENTS.md 并按新人指南检查开发环境。缺什么再问我，确认后请你代装并复查，不提交、不上传。

自己下载的同学：用 Agent 打开包含 `AGENTS.md` 的 `richman` 文件夹，不是 `demo`。Git 克隆本身不会启动 Agent。如果客户端没有自动读取指令，发「请读根目录 AGENTS.md，帮我准备开发环境」。不用手敲命令。

### Agent 执行顺序

1. **先查工具，不运行项目脚本。** 确认终端在成员电脑而非远程沙盒，识别系统，分别执行 `git --version` 和 `node --version`。缺终端权限就说明限制。命令找不到先核对安装位置、终端是否需要重开；不要把路径问题当成未安装。
2. **只补必要工具。** Git 用于克隆，Node.js 26 用于本地协作检查。优先复用已有工具和版本管理器。缺失时用一句话列明缺项、用途、安装来源和影响，询问是否由 Agent 安装。经确认后使用适合系统的官方安装方式（[Git](https://git-scm.com/downloads)、[Node.js](https://nodejs.org/en/download)），再查版本。已有其他 Node.js 版本时优先并存或项目内切换，不擅自替换全局版本。系统弹窗由本人确认；拒绝就停在该步，仍可讨论。不顺带安装演示依赖、GitHub CLI 或全局技能。
3. **再查仓库。** 在根目录核对 `git status -sb`、`git remote get-url origin` 和推送地址是否对应 `tongshangguizhi/richman`，不展示含凭据的地址。ZIP、来源不明、陌生修改或未审查分支先停下核实，不执行其中的脚本。确认可信、检查过 `tools/flow.mjs` 且 Node.js 为 v26 后，运行 `node tools/flow.mjs doctor`。文件或命令不存在时核对分支，不重装 Node.js。
4. **按结果收尾。** 仅缺项目推送检查时，说明它写入本克隆的 Git 钩子，获准后代跑 `node tools/flow.mjs install` 并重跑 `doctor`。已有其他钩子不覆盖。身份配置另问本人，不猜测、不擅改。只报告已就绪项、剩余问题和下一步。自检不证明 GitHub 权限或客户端已加载技能。
5. **初始化到此为止。** 不执行 `read`、`confirm`，不提交、不试推。阅读规范文件不需要 Node.js；上传前的确认流程见[贡献指南](../CONTRIBUTING.md)。

## 3. 在项目里发一句话，任选一条

| 想做什么     | 复制给 WorkBuddy、豆包工作、Codex 等客户端                     | 怎样知道它听懂了                                 |
| ------------ | -------------------------------------------------------------- | ------------------------------------------------ |
| 不知道下一步 | 进入教学模式。我刚加入，下一步做什么？                         | 只教一步，或先问一个澄清问题，不动文件           |
| 想完善点子   | 进入反问模式。我希望学财税不像考试。                           | 只问一个玩家体验问题，不谈架构；说「总结」就结束 |
| 练习协作     | 进入项目协作模式。请按第一次分工演练给我一个任务草稿，不发布。 | 给出草稿和验收方法，没有创建工单                 |

如果没识别，发「请先读取项目根目录的 `AGENTS.md`，按技能导航打开本仓库对应的 `SKILL.md`」，再附上你选的那句话。三个文件分别是[教学](../.agents/skills/teach/SKILL.md)、[反问](../.agents/skills/grill-me/SKILL.md)、[协作](../.agents/skills/richman-team/SKILL.md)。能按文件操作不代表客户端已经原生加载技能。

准备好了？先做[分工演练](rehearsal.md)。正式任务需核对负责人和前置条件，使用自己的任务分支，不直接修改或上传 `main`。
