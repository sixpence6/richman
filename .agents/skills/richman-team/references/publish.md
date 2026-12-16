# 从草稿发布到 GitHub

先按 [分工方法](../../../../docs/issues.md) 核对拆分和验收。命令中的 `OWNER/REPO`、编号和文件名是占位示例，运行前换成实际值。核实目标仓库，特别注意 Fork 与仓库移交。默认只预览；用户已明确授权具体动作和范围时，不重复追问。

## 仅在需要标签时

读取 [标签清单](../../../../.github/labels.json)，并用以下只读命令取得现有标签。按名称忽略大小写求差，展示缺失项、同名差异和目标仓库。未授权时到此停止。

```sh
gh label list --repo OWNER/REPO --limit 1000 --json name,color,description
```

经明确授权后，只为确认缺失的项逐个执行 `gh label create NAME --repo OWNER/REPO --color HEX --description DESCRIPTION`，用清单中的原值，不加 `--force`，不删改已有项。重新读取核对结果。标签不存在不应阻止整理草稿。

## 仅在发布工单时

1. 搜索同一方案的全部开放与已关闭 Issue、PR，按目标和验收去重，不只匹配标题。发布前给出目标仓库、创建/复用清单、依赖及准备指派的人。若用户只授权发布，保留未指派状态。
2. 父单已有就复用。确需新建时先建父单，再按依赖顺序发布子单。保存「草稿 ID → 实际编号与 URL」，使用真实编号建关系。下面只展示一条有前置的子单；无前置就省去 `--blocked-by`，无父单就省去 `--parent`。先核实 `gh issue create --help` 支持这些参数。

```sh
gh issue create --repo OWNER/REPO --title '已确认的标题' --body-file task.md --parent 10 --blocked-by 11,12 --label enhancement
```

3. 用 `gh issue view NUMBER --repo OWNER/REPO --json url,parent,blockedBy,assignees,labels` 核对。客户端不支持原生关系时改用网页；只能写正文时注明「仅文字关联，未建立原生依赖」。只有得到指派授权且核实账号后才添加 Assignee。
4. 部分成功或超时就停，先查远端实际结果；列出成功链接、未建关系、未发布项和原因。恢复时只补缺项，不能整批重跑。没有权限时输出可复制的正文，不改用其他账号。
