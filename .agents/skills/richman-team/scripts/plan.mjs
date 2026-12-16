import { readFileSync } from 'node:fs';

function plan(tasks) {
  if (!Array.isArray(tasks) || !tasks.length) throw Error('请输入非空工单数组');
  const graph = new Map();
  const valid = (id) => typeof id === 'string' && id.trim() === id && id.length > 0;
  for (const task of tasks) {
    if (!valid(task?.id) || !Array.isArray(task.blockedBy) || !task.blockedBy.every(valid)) {
      throw Error('每项需要字符串 id 和字符串数组 blockedBy');
    }
    if (graph.has(task.id)) throw Error(`编号重复：${task.id}`);
    graph.set(task.id, task.blockedBy);
  }
  const order = new Set();
  const stack = [];
  function visit(id) {
    if (order.has(id)) return;
    if (!graph.has(id)) throw Error(`${stack.at(-1)} 的前置 ${id} 不存在`);
    const index = stack.indexOf(id);
    if (index !== -1) throw Error(`循环等待：${[...stack.slice(index), id].join(' 等待 ')}`);
    stack.push(id);
    graph.get(id).forEach(visit);
    stack.pop();
    order.add(id);
  }
  for (const id of graph.keys()) visit(id);
  return {
    unblocked: [...graph.keys()].filter((id) => !graph.get(id).length),
    publishOrder: [...order],
  };
}

try {
  const source = readFileSync(process.argv[2] || 0, 'utf8').replace(/^\uFEFF/, '');
  console.log(JSON.stringify(plan(JSON.parse(source)), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
