import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  accessSync,
  constants,
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';

const policy = ['AGENTS.md', 'CONTRIBUTING.md', 'docs/review.md', 'docs/discussion.md'];
const template = '.github/pull_request_template.md';
const hook = '#!/bin/sh\nexec node tools/flow.mjs pre-push\n';
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const text = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const gitPath = (name) => git('rev-parse', '--git-path', name);
const digest = (value) => createHash('sha256').update(value).digest('hex').slice(0, 12);
const fields = ['任务', '改动与边界', '验证结果', '队友验收', '风险与回退'];

function rules() {
  return policy.map((path) => `===== ${path} =====\n${text(path)}`).join('\n');
}

function install() {
  const path = gitPath('hooks/pre-push');
  const custom = spawnSync('git', ['config', '--get', 'core.hooksPath']);
  if (custom.status !== 1)
    throw Error('已有自定义 hooksPath 或无法确认配置，请项目负责人手动整合，不覆盖。');
  if (existsSync(path)) {
    if (text(path) !== hook) throw Error('已有其他 pre-push，请保留并联系维护者整合。');
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, hook, { flag: 'wx', mode: 0o755 });
  }
  console.log('本地推送检查已安装。下一步：node tools/flow.mjs doctor');
}

function receipt(head, version) {
  return `${head}:${version}`;
}

function read() {
  const body = rules();
  const version = digest(body);
  console.log(body);
  console.log(`规范版本：${version}`);
  let head;
  try {
    head = git('rev-parse', '--verify', 'HEAD');
  } catch {
    console.log('尚无本地提交，未生成推送确认记录。');
    return;
  }
  writeFileSync(gitPath('richman-read'), receipt(head, version));
  console.log(`逐项自审完成后再执行：node tools/flow.mjs confirm ${version}`);
}

function requireReceipt(file, expected) {
  const path = gitPath(file);
  if (!existsSync(path) || text(path) !== expected) {
    throw Error(
      '当前提交尚未阅读或确认规范。请运行 node tools/flow.mjs read，逐项自审后按提示确认。',
    );
  }
}

function confirm(version) {
  if (version !== digest(rules()))
    throw Error('规范版本不符。请重新运行 node tools/flow.mjs read。');
  const head = git('rev-parse', '--verify', 'HEAD');
  const stamp = receipt(head, version);
  requireReceipt('richman-read', stamp);
  if (git('status', '--porcelain', '--', ...policy))
    throw Error('规范文件有未提交修改。请先核对提交范围，再重新阅读。');
  check();
  writeFileSync(gitPath('richman-confirmed'), stamp);
  console.log(`已确认提交 ${head.slice(0, 8)}。请将下一行填入 PR：\n规范版本：${version}`);
}

function prePush() {
  const head = git('rev-parse', '--verify', 'HEAD');
  const updates = readFileSync(0, 'utf8').trim().split('\n').filter(Boolean);
  for (const update of updates) {
    const [, sha, remote] = update.split(/\s+/);
    if (remote === 'refs/heads/main') throw Error('禁止直接推送或删除 main，请通过 PR 合并。');
    if (/^0+$/.test(sha)) continue;
    if (git('rev-parse', '--verify', `${sha}^{commit}`) !== head)
      throw Error('只推送当前已审查的提交，请切换到对应分支后再试。');
    if (git('status', '--porcelain', '--', ...policy))
      throw Error('本地规范有未提交修改，请先核对。');
    requireReceipt('richman-confirmed', receipt(head, digest(rules())));
  }
}

function doctor() {
  const pending = [];
  const report = (ok, label, fix) => {
    console.log(ok ? `通过：${label}` : `待处理：${label}。${fix}`);
    if (!ok) pending.push(fix);
  };
  const probe = (...args) => {
    try {
      return git(...args);
    } catch {
      return null;
    }
  };
  console.log('Richman 本地环境自检（只读，不联网）');
  report(
    process.versions.node.startsWith('26.'),
    `Node.js ${process.version}`,
    '请切换到 Node.js 26。',
  );
  const version = probe('--version');
  report(version, version || '未找到可用的 Git', '检查 Git 安装并重新打开终端。');
  if (version) {
    const root = probe('rev-parse', '--show-prefix');
    report(root === '', 'Git 工作区根目录', '打开用 Git 克隆的 richman 根目录，不要使用 ZIP。');
    if (root === '') {
      const official =
        /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)tongshangguizhi\/richman(?:\.git)?\/?$/i;
      const urls = [
        probe('remote', 'get-url', '--all', 'origin'),
        probe('remote', 'get-url', '--push', '--all', 'origin'),
      ];
      report(
        urls.every((url) => url && official.test(url)),
        'origin 读取和推送地址指向原仓库',
        '请与负责人核对 origin；使用 Fork 或自定义地址时不要直接改配置。',
      );
      const identity = ['user.name', 'user.email'].every((key) => probe('config', '--get', key));
      report(
        identity,
        'Git 提交姓名和邮箱已填写',
        '请确认自己的 Git 提交姓名和公开用邮箱，不能借用队友身份。',
      );
      const custom = spawnSync('git', ['config', '--get', 'core.hooksPath']);
      const path = probe('rev-parse', '--git-path', 'hooks/pre-push');
      if (custom.status !== 1 || !path) {
        report(false, '自定义或无法确认的钩子路径', '请项目负责人核对现有检查，不要覆盖。');
      } else if (!existsSync(path)) {
        report(false, '尚未安装推送检查', '确认来源并阅读脚本后运行 node tools/flow.mjs install。');
      } else {
        let ready = false;
        try {
          accessSync(path, constants.X_OK);
          ready = text(path) === hook;
        } catch {
          ready = false;
        }
        report(ready, '项目推送检查内容和执行权限', '请项目负责人核对现有检查，不要覆盖。');
      }
    }
  }
  for (const name of ['teach', 'grill-me', 'richman-team']) {
    let found = false;
    try {
      found = Boolean(text(`.agents/skills/${name}/SKILL.md`).trim());
    } catch {
      found = false;
    }
    report(found, `${name} 技能入口文件`, '请检查是否打开完整的项目目录。');
  }
  try {
    validateDocs();
    report(true, '仓库文档、链接与模板');
  } catch (error) {
    report(
      false,
      '仓库文档、链接或模板异常',
      error.code ? '检查项目文件是否齐全且可读。' : error.message,
    );
  }
  console.log('未验证：GitHub 登录与写入权限、客户端是否实际加载技能。');
  if (pending.length) {
    console.log(`仍可参与讨论。下一步：${pending[0]}`);
    process.exitCode = 1;
  } else {
    console.log('本地检查通过。下一步：按 docs/start.md 试用教学模式或参加分工演练。');
  }
}

function validateDocs() {
  const docs = [
    ...policy,
    'README.md',
    'LICENSE',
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
    'CLAUDE.md',
    '.github/copilot-instructions.md',
    template,
  ];
  for (const path of docs) {
    const body = text(path);
    if (!body.trim()) throw Error(`${path} 为空`);
    for (const [, link] of body.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(link)) continue;
      if (!existsSync(resolve(dirname(path), link.split('#')[0])))
        throw Error(`${path} 链接失效：${link}`);
    }
  }
  const form = text(template);
  if (!form.includes('- [ ] 已对照仓库规范自审全部差异')) throw Error('PR 模板缺少自审项');
  for (const key of ['规范版本', ...fields]) {
    if (!form.includes(`${key}：`)) throw Error(`PR 模板缺少字段：${key}`);
  }
}

function check() {
  validateDocs();
  console.log(`仓库文档与模板检查通过。规范版本：${digest(rules())}`);
}

function checkPR() {
  const body = JSON.parse(text(process.env.GITHUB_EVENT_PATH)).pull_request.body ?? '';
  const lines = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\r?\n/)
    .map((s) => s.trim());
  const version = digest(rules());
  if (!lines.includes(`规范版本：${version}`))
    throw Error('规范版本缺失或已变化。同步最新 main，重新阅读并更新 PR 描述。');
  for (const key of fields) {
    const value = lines
      .find((line) => line.startsWith(`${key}：`))
      ?.slice(key.length + 1)
      .trim();
    if (!value || /^(待填|待补充|todo|tbd|无|[-.]+)$/i.test(value)) {
      if (key === '队友验收')
        throw Error(
          '请在 PR 正文的「队友验收：」同一行写入口、操作和预期结果；内部改动写原因和检查位置。只需编辑正文。',
        );
      throw Error(`请在 PR 描述的「${key}：」同一行填写具体内容。`);
    }
  }
  if (!lines.some((line) => line.toLowerCase() === '- [x] 已对照仓库规范自审全部差异'))
    throw Error('请先核对全部差异，再勾选 PR 自审项。');
  console.log('PR 信息齐全，仍需项目负责人独立人工审查。');
}

function reviewPlan(base) {
  const full = !base || /^0+$/.test(base);
  if (!full && !/^[a-f0-9]{40,64}$/.test(base)) throw Error('需要完整的基准提交 SHA。');
  const paths = (
    full ? git('ls-files', '-z') : git('diff', '--no-renames', '--name-only', '-z', base, 'HEAD')
  )
    .split('\0')
    .filter(Boolean);
  const changed = (pattern) => paths.some((path) => pattern.test(path));
  const demo = changed(/^demo\//);
  const items = ['对照任务和已合并决策检查全部差异；按目标分支 docs/review.md 核对验收证据与审批要求。'];
  if (
    changed(
      /^(tools\/|\.github\/|\.agents\/|AGENTS\.md|CLAUDE\.md|CONTRIBUTING\.md|docs\/(review|maintenance|handover|issues|status|rehearsal)\.md)/,
    )
  ) {
    items.push(
      '协作流程：对照目标分支规范，检查权限、失败路径和交接说明，不能用本次提案给自己放行。',
    );
  }
  if (changed(/^docs\/discussion\.md$/))
    items.push('决策记录：核实会议或讨论依据，区分共识与提案。');
  if (demo) items.push('展示原型：核对演示测试与构建，避免将演示当成正式需求。');
  if (changed(/(^|\/)(content|questions|tax)(\/|\.)/))
    items.push('财税内容：按 docs/content.md 区分虚构、简化和真实政策，独立核对依据与计算。');
  if (changed(/(^|\/)(ui|public)\/|\.(html|css|tsx|vue)$/))
    items.push('界面：检查手机、桌面截图及键盘操作；对照「队友验收」确认实际体验反馈。');
  if (changed(/(^|\/)(package(-lock)?\.json|.*\.lock)$/))
    items.push('依赖：核实新增原因、来源、许可和锁文件。');
  if (changed(/\.(ts|js|mjs|tsx|jsx|py|gd)$/))
    items.push('代码：验证一个正常例子、一个边界例子以及回归测试。');
  const report = `## ${full ? '全仓核对' : '本次改动审查重点'}（按文件路径提示，不代表已审核）\n\n${items.map((item) => '- ' + item).join('\n')}\n`;
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `demo=${demo}\n`);
}

try {
  const [, , action, value] = process.argv;
  switch (action) {
    case 'doctor':
      doctor();
      break;
    case 'install':
      install();
      break;
    case 'read':
      read();
      break;
    case 'confirm':
      confirm(value);
      break;
    case 'pre-push':
      prePush();
      break;
    case 'check':
      check();
      break;
    case 'pr':
      checkPR();
      break;
    case 'review':
      reviewPlan(value);
      break;
    default:
      throw Error(
        '用法：node tools/flow.mjs doctor | install | read | confirm <版本> | check | pr | review [基准提交]',
      );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
