import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

function sandbox(t) {
  const root = mkdtempSync(join(tmpdir(), 'richman-flow-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cwd = join(root, 'local');
  const path = (name) => join(cwd, name);
  const event = join(root, 'event.json');
  const env = {
    ...process.env,
    GIT_CONFIG_GLOBAL: join(root, 'empty-config'),
    GIT_CONFIG_NOSYSTEM: '1',
    GITHUB_EVENT_PATH: event,
    GITHUB_STEP_SUMMARY: join(root, 'summary'),
    GITHUB_OUTPUT: join(root, 'outputs'),
  };
  for (const file of [
    'tools/flow.mjs',
    'AGENTS.md',
    'README.md',
    'LICENSE',
    'CONTRIBUTING.md',
    'CLAUDE.md',
    'docs/discussion.md',
    'docs/review.md',
    'docs/maintenance.md',
    'docs/status.md',
    'docs/start.md',
    'docs/rehearsal.md',
    'docs/content.md',
    '.github/ISSUE_TEMPLATE/task.md',
    '.github/ISSUE_TEMPLATE/question.md',
    'docs/issues.md',
    '.agents/skills/grill-me/SKILL.md',
    '.agents/skills/grill-me/references/scenes.md',
    '.agents/skills/teach/SKILL.md',
    '.agents/skills/richman-team/SKILL.md',
    '.agents/skills/richman-team/references/work.md',
    '.agents/skills/richman-team/references/plan.md',
    '.agents/skills/richman-team/references/publish.md',
    'docs/handover.md',
    'demo/README.md',
    '.github/pull_request_template.md',
    '.github/copilot-instructions.md',
  ]) {
    mkdirSync(dirname(path(file)), { recursive: true });
    if (file === 'tools/flow.mjs' || file === '.github/pull_request_template.md') {
      copyFileSync(file, path(file));
    } else {
      writeFileSync(path(file), `# ${file}\n`);
    }
  }
  const run = (file, args) => {
    const out = spawnSync(file, args, { cwd, env, encoding: 'utf8' });
    if (out.status !== 0) throw Error(`${out.stdout}\n${out.stderr}`);
    return out.stdout;
  };
  const git = (...args) => run('git', args);
  const flow = (...args) => run(process.execPath, ['tools/flow.mjs', ...args]);
  const version = () => flow('read').match(/^规范版本：([a-f0-9]{12})$/m)[1];
  const pr = (body) => {
    writeFileSync(event, JSON.stringify({ pull_request: { body } }));
    return flow('pr');
  };
  git('init', '-b', 'task');
  git('config', 'user.name', 'Workflow test');
  git('config', 'user.email', 'test@example.invalid');
  git('add', '.');
  git('commit', '-m', 'fixture');
  const outputs = () => readFileSync(env.GITHUB_OUTPUT, 'utf8');
  const diagnose = (options = {}) =>
    spawnSync(process.execPath, ['tools/flow.mjs', 'doctor'], {
      cwd,
      env: { ...env, ...options },
      encoding: 'utf8',
    });
  return { path, git, flow, version, pr, outputs, diagnose };
}

test('doctor 对新克隆只给建议，不安装、不确认、不改配置；安装后可通过', (t) => {
  const { path, git, flow, diagnose } = sandbox(t);
  git('remote', 'add', 'origin', 'https://github.com/tongshangguizhi/richman.git');
  const config = readFileSync(path('.git/config'), 'utf8');
  const first = diagnose();
  assert.equal(first.status, 1);
  assert.match(first.stdout, /尚未安装推送检查/);
  assert.equal(existsSync(path('.git/hooks/pre-push')), false);
  flow('install');
  const after = diagnose();
  assert.equal(after.status, 0, after.stdout + after.stderr);
  assert.match(after.stdout, /未验证：GitHub/);
  assert.doesNotMatch(after.stdout, /test@example.invalid|Workflow test/);
  for (const file of ['richman-read', 'richman-confirmed'])
    assert.equal(existsSync(path(`.git/${file}`)), false);
  assert.equal(readFileSync(path('.git/config'), 'utf8'), config);
  assert.equal(git('status', '--porcelain'), '');
});

test('doctor 核对推送目标、身份、技能与自定义钩子，不输出账号地址', (t) => {
  const { path, git, flow, diagnose } = sandbox(t);
  git('remote', 'add', 'origin', 'git@github.com:tongshangguizhi/richman.git');
  flow('install');
  assert.equal(diagnose().status, 0);
  git('remote', 'set-url', 'origin', 'https://github.com/sixpence6/richman.git');
  const former = diagnose();
  assert.equal(former.status, 1);
  assert.match(former.stdout, /待处理：origin/);
  git('remote', 'set-url', 'origin', 'git@github.com:tongshangguizhi/richman.git');
  git('remote', 'set-url', '--push', 'origin', 'https://private-example.invalid/alternate.git');
  git('config', 'user.email', '');
  git('config', 'core.hooksPath', 'external-hooks');
  writeFileSync(path('.agents/skills/grill-me/SKILL.md'), '  ');
  const result = diagnose();
  assert.equal(result.status, 1);
  for (const issue of ['origin', '姓名和邮箱', '不要覆盖', 'grill-me 技能入口文件'])
    assert.ok(
      result.stdout.split('\n').some((line) => line.startsWith('待处理：') && line.includes(issue)),
      result.stdout,
    );
  assert.doesNotMatch(result.stdout, /private-example|external-hooks|本地检查通过/);
});

test('doctor 在没有 Git 时仍可提示下一步，在非仓库内不会误报成功', (t) => {
  const { path, diagnose } = sandbox(t);
  const missing = diagnose({ PATH: path('no-git') });
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /未找到可用的 Git/);
  const outside = diagnose({ GIT_DIR: path('not-a-repo') });
  assert.equal(outside.status, 1);
  assert.match(outside.stdout, /不要使用 ZIP/);
  assert.doesNotMatch(outside.stdout, /本地检查通过/);
});

test('实际向临时仓库推送：未读、未确认、推送主线和新增提交后都要拦截', (t) => {
  const { git, flow, version, path } = sandbox(t);
  git('init', '--bare', '../remote.git');
  const push = (ref = 'HEAD:refs/heads/task') => git('push', '../remote.git', ref);
  flow('install');
  flow('install');
  assert.throws(() => push(), /flow.mjs read/);
  const id = version();
  assert.throws(() => push(), /flow.mjs read/);
  assert.throws(() => flow('confirm', 'old'), /版本不符/);
  flow('confirm', id);
  assert.throws(() => push('HEAD:refs/heads/main'), /main/);
  push();
  assert.match(git('ls-remote', '../remote.git'), /refs\/heads\/task/);
  appendFileSync(path('README.md'), '\n新任务\n');
  git('commit', '-am', 'next');
  assert.throws(() => push(), /flow.mjs read/);
  assert.throws(() => flow('confirm', id), /flow.mjs read/);
  flow('confirm', version());
  push();
});

test('保护已有推送钩子和自定义路径', (t) => {
  const { git, flow, path } = sandbox(t);
  const hook = path('.git/hooks/pre-push');
  writeFileSync(hook, 'local hook');
  assert.throws(() => flow('install'), /已有其他/);
  assert.equal(readFileSync(hook, 'utf8'), 'local hook');
  git('config', 'core.hooksPath', 'my-hooks');
  assert.throws(() => flow('install'), /hooksPath/);
});

test('PR 必填项、已勾选自审与当前规范版本缺一不可', (t) => {
  const { path, version, pr, flow } = sandbox(t);
  const body = `规范版本：${version()}\n任务：Closes #12\n改动与边界：仅调整文档\n验证结果：已验证链接\n队友验收：打开首页，点进度链接，应能看到阶段目标\n风险与回退：有误则回退 PR\n- [x] 已对照仓库规范自审全部差异`;
  assert.match(pr(body), /独立人工审查/);
  const missing = body.replace(/^队友验收：.*$/m, '');
  assert.throws(() => pr(missing), /队友验收/);
  assert.throws(() => pr(missing + '\n队友验收：<!-- 已填写 -->'), /队友验收/);
  assert.match(pr(missing + '\n队友验收：不涉及界面，查看流程测试结果'), /独立人工审查/);
  assert.throws(() => pr(null), /版本/);
  assert.throws(() => pr(body.replace('已验证链接', '<!-- 未验证 -->')), /验证结果/);
  assert.throws(() => pr(body.replace('[x]', '[ ]')), /自审/);
  appendFileSync(path('docs/review.md'), '\n新增约定\n');
  assert.throws(() => pr(body), /版本/);
  assert.throws(() => flow('confirm', version()), /未提交修改/);
});

test('文档断链和模板漂移会报错', (t) => {
  const { path, flow } = sandbox(t);
  flow('check');
  appendFileSync(path('docs/rehearsal.md'), '\n[断链](missing-guide.md)');
  assert.throws(() => flow('check'), /missing-guide/);
  writeFileSync(path('docs/rehearsal.md'), '# 演练');
  const form = path('.github/pull_request_template.md');
  writeFileSync(form, readFileSync(form, 'utf8').replace('风险与回退：', '风险：'));
  assert.throws(() => flow('check'), /风险与回退/);
  appendFileSync(path('README.md'), '\n[失效](missing.md)');
  assert.throws(() => flow('check'), /链接失效/);
});

test('审查清单按差异提示，纯文档改动不触发演示构建，移出文件也算演示改动', (t) => {
  const { path, git, flow, outputs } = sandbox(t);
  const base = git('rev-parse', 'HEAD').trim();
  appendFileSync(path('docs/discussion.md'), '\n会议记录\n');
  git('commit', '-am', 'notes');
  const report = flow('review', base);
  assert.match(report, /决策记录/);
  assert.doesNotMatch(report, /展示原型/);
  assert.equal(outputs(), 'demo=false\n');
  git('mv', 'demo/README.md', 'old.md');
  git('commit', '-m', 'move');
  assert.match(flow('review', base), /展示原型/);
  assert.equal(outputs(), 'demo=false\ndemo=true\n');
  assert.throws(() => flow('review', 'invalid'), /SHA/);
});

test('协作演练和内容变更生成不同的审查重点，不要求运行展示原型', (t) => {
  const { path, git, flow, outputs } = sandbox(t);
  const base = git('rev-parse', 'HEAD').trim();
  appendFileSync(path('docs/rehearsal.md'), '\n增加练习\n');
  git('commit', '-am', 'exercise');
  const rehearsal = flow('review', base);
  assert.match(rehearsal, /协作流程/);
  assert.doesNotMatch(rehearsal, /财税内容/);
  const next = git('rev-parse', 'HEAD').trim();
  appendFileSync(path('docs/content.md'), '\n复核记录\n');
  git('commit', '-am', 'content');
  assert.match(flow('review', next), /财税内容/);
  assert.equal(outputs(), 'demo=false\ndemo=false\n');
});

test('工单草稿识别并行项，不让后续任务等整批完成', () => {
  const result = planTasks({ D: ['B', 'C'], C: ['A'], A: [], B: [] });
  assert.deepEqual(result.unblocked, ['A', 'B']);
  const order = result.publishOrder;
  for (const [before, after] of [
    ['A', 'C'],
    ['B', 'D'],
    ['C', 'D'],
  ]) {
    assert.ok(order.indexOf(before) < order.indexOf(after));
  }
  assert.deepEqual(planTasks({ B: [], C: [], D: ['B', 'C'] }).unblocked, ['B', 'C']);
});

test('工单草稿拒绝循环等待、自依赖和缺失前置', () => {
  assert.throws(() => planTasks({ A: ['B'], B: ['C'], C: ['A'] }), /A 等待 B 等待 C 等待 A/);
  assert.throws(() => planTasks({ A: ['A'] }), /循环等待/);
  assert.throws(() => planTasks({ A: ['Z'] }), /前置 Z 不存在/);
});

function planTasks(graph) {
  const tasks = Object.entries(graph).map(([id, blockedBy]) => ({ id, blockedBy }));
  const run = spawnSync(process.execPath, ['.agents/skills/richman-team/scripts/plan.mjs'], {
    encoding: 'utf8',
    input: JSON.stringify(tasks),
  });
  if (run.status !== 0) throw Error(run.stderr);
  return JSON.parse(run.stdout);
}

test('标签定义不重名且可直接用于创建标签', () => {
  const labels = JSON.parse(readFileSync('.github/labels.json', 'utf8'));
  assert.equal(new Set(labels.map((item) => item.name.trim().toLowerCase())).size, labels.length);
  for (const { name, color, description } of labels) {
    assert.ok(name.trim() && description.trim());
    assert.match(color, /^[a-f0-9]{6}$/i);
  }
});
