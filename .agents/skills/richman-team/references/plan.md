# 多张工单时的可选校验

将本轮尚未验收的工单（包括外部前置占位）作为 JSON 传给 [依赖检查器](../scripts/plan.mjs)。例如 A、B 独立，C 只等 A：

```powershell
'[{"id":"A","blockedBy":[]},{"id":"B","blockedBy":[]},{"id":"C","blockedBy":["A"]}]' | node .agents/skills/richman-team/scripts/plan.mjs
```

上例为 PowerShell；也可直接运行 `node .agents/skills/richman-team/scripts/plan.mjs 计划.json`。`unblocked` 仅指依赖已清空，不代表已确认需求、无人认领或可以自动发布。`publishOrder` 是一种建单顺序，不是强制串行开发。报循环或缺项时先纠正草稿，不操作 GitHub。
