import './style.css';
import { board, events } from './content/board.ts';
import {
  active,
  answer,
  currentQuestion,
  finished,
  lapBonus,
  newGame,
  quizBonus,
  result,
  roll,
  rounds,
} from './game/rules.ts';
import {
  avatar,
  diceFace,
  format,
  get,
  icon,
  plain,
  setupBoard,
  updateSidebar,
} from './ui/view.ts';

let game = newGame();
let busy = false;
let audio: AudioContext | undefined;
let sound = false;
const movePieces = setupBoard();
const die = get('.die');
const rollButton = get<HTMLButtonElement>('#roll');
const dialog = get<HTMLDialogElement>('dialog');
const volume = get('#volume');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const random = (size: number) => Math.floor(Math.random() * size);
const pause = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, reduced.matches ? 0 : ms));

function beep(hz: number) {
  if (!sound || !audio) return;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.08, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.14);
  tone.frequency.value = hz;
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.15);
}

function render() {
  movePieces(game);
  updateSidebar(game);
  rollButton.innerHTML = finished(game)
    ? '查看结果'
    : `${avatar(active(game))}${game.players[active(game)].name}掷骰子`;
  rollButton.disabled = busy || game.pending;
  get<HTMLButtonElement>('#reset').disabled = busy;
  get<HTMLButtonElement>('#how').disabled = busy;
}

function modal(title: string, body: string, dismissible: boolean) {
  dialog.innerHTML = `<h2 id="dialog-title">${title}</h2>${body}`;
  dialog.oncancel = (e) => {
    if (!dismissible) e.preventDefault();
  };
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('button')?.focus();
}

function restart() {
  dialog.close();
  game = newGame();
  rollButton.focus();
  die.innerHTML = '';
  render();
}

function showResult() {
  const scores = game.players
    .map((p, id) => `<p class="score">${avatar(id)} ${p.name} · ${format(p.balance)} 金币</p>`)
    .join('');
  modal(
    result(game),
    `${scores}<button class="primary">再玩一局</button><button class="back">回看棋盘</button>`,
    true,
  );
  get('dialog .primary').onclick = restart;
  get('.back').onclick = () => dialog.close();
}

function showQuiz() {
  const q = currentQuestion(game);
  const choices = q.choices.map((option) => `<button>${plain(option)}</button>`).join('');
  modal(
    `${game.players[active(game)].name}的财税问答`,
    `<p>${plain(q.prompt)}</p>${choices}`,
    false,
  );
  dialog.querySelectorAll('button').forEach((button, choice) => {
    button.onclick = () => {
      game = answer(game, choice);
      const correct = choice === q.answer;
      beep(correct ? 850 : 260);
      render();
      modal(
        correct ? `答对了！+${quizBonus} 金币` : '答错了，不扣金币',
        `<p>正确答案：<b>${plain(q.choices[q.answer])}</b></p><p>${plain(q.reason)}</p><button class="primary">${finished(game) ? '查看结果' : '继续游戏'}</button>`,
        false,
      );
      get('dialog button').onclick = () => {
        dialog.close();
        if (finished(game)) showResult();
        else rollButton.focus();
      };
    };
  });
}

rollButton.onclick = async () => {
  if (busy || game.pending) return;
  if (finished(game)) return showResult();
  busy = true;
  const steps = random(6) + 1;
  const next = roll(game, steps, random(events.length));
  const moving = structuredClone(game);
  const player = moving.players[active(game)];
  render();
  rollButton.textContent = '掷骰中…';
  die.classList.add('rolling');
  beep(400);
  await pause(450);
  die.classList.remove('rolling');
  die.innerHTML = diceFace(steps);
  rollButton.textContent = `${player.name}前进 ${steps} 步`;
  for (let i = 0; i < steps; i++) {
    player.position = (player.position + 1) % board.length;
    movePieces(moving);
    beep(480 + i * 55);
    await pause(160);
  }
  game = next;
  busy = false;
  render();
  if (game.pending) showQuiz();
  else if (finished(game)) showResult();
  else rollButton.focus({ preventScroll: true });
};

get('#how').insertAdjacentHTML('afterbegin', icon('book'));
get('#how').onclick = () => {
  modal(
    '游戏规则',
    `<p>双人共用一台设备，小橘先手。每人每回合掷一次骰子，顺时针前进 1～6 格。</p>
  <p>绿格收入，红格支出，紫格随机抽取机会事件。经过或停在起点，额外获得 ${lapBonus} 金币。</p>
  <p>停在黄色问答格时，答对获得 ${quizBonus} 金币，答错不扣钱。读完解析后交给下一位。</p>
  <p>${rounds} 回合后金币多者胜出，金币相同则平局。余额可为负。刷新页面会重开本局。</p><button class="primary">知道了</button>`,
    true,
  );
  get('dialog button').onclick = () => dialog.close();
};
get('#reset').innerHTML = icon('restart');
get('#reset').onclick = () => {
  modal(
    '重新开始？',
    '<p>本局进度不会保留。</p><button class="back">继续本局</button><button class="primary">重新开始</button>',
    true,
  );
  get('.back').onclick = () => dialog.close();
  get('dialog .primary').onclick = restart;
};
volume.innerHTML = icon('mute');
volume.onclick = () => {
  audio ??= new AudioContext();
  void audio.resume();
  sound = !sound;
  volume.innerHTML = icon(sound ? 'sound' : 'mute');
  volume.ariaLabel = sound ? '关闭音效' : '开启音效';
  beep(640);
};
get('#status').insertAdjacentHTML('afterbegin', icon('people'));
get('#history').insertAdjacentHTML('afterbegin', icon('clock'));
render();
