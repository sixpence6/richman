import { board, events } from '../content/board.ts';
import { questions } from '../content/questions.ts';

export const rounds = 10;
export const lapBonus = 500;
export const quizBonus = 300;
export const initialBalance = 5000;

export type Game = {
  players: { name: string; balance: number; position: number }[];
  turn: number;
  quizCount: number;
  pending: boolean;
  log: { text: string; player?: number; amount?: number }[];
};

export function newGame(): Game {
  return {
    players: ['小橘', '小白'].map((name) => ({ name, balance: initialBalance, position: 0 })),
    turn: 0,
    quizCount: 0,
    pending: false,
    log: [{ text: `游戏开始，每人获得 ${initialBalance.toLocaleString('en-US')} 金币` }],
  };
}

export const active = (game: Game) => game.turn % game.players.length;
export const finished = (game: Game) => game.turn >= rounds * game.players.length;
export const currentQuestion = (game: Game) => questions[game.quizCount % questions.length];

export function roll(game: Game, steps: number, eventIndex: number): Game {
  if (game.pending || finished(game)) return game;
  if (!Number.isInteger(steps) || steps < 1 || steps > 6 || !events[eventIndex]) {
    throw new RangeError('无效的骰子点数或事件编号');
  }
  const next = structuredClone(game);
  const id = active(game);
  const player = next.players[id];
  const destination = player.position + steps;
  player.position = destination % board.length;
  const tile = board[player.position];
  const detail = tile.kind === 'chance' ? events[eventIndex] : tile;
  const amount = 'amount' in detail ? detail.amount : 0;
  const bonus = destination >= board.length ? lapBonus : 0;
  player.balance += amount + bonus;
  next.log.unshift({ player: id, text: `${player.name} 掷出 ${steps} 点，${detail.name}`, amount });
  if (bonus) next.log.unshift({ player: id, text: `${player.name} 获得起点奖励`, amount: bonus });
  next.pending = tile.kind === 'quiz';
  if (!next.pending) next.turn++;
  return next;
}

export function answer(game: Game, choice: number): Game {
  if (!game.pending) return game;
  const question = currentQuestion(game);
  if (!question.choices[choice]) throw new RangeError('无效的选项');
  const next = structuredClone(game);
  const id = active(game);
  const player = next.players[id];
  const correct = question.answer === choice;
  const amount = correct ? quizBonus : 0;
  player.balance += amount;
  next.log.unshift({
    player: id,
    text: `${player.name} ${correct ? '回答正确' : '回答有误'}`,
    amount,
  });
  next.pending = false;
  next.quizCount++;
  next.turn++;
  return next;
}

export function result(game: Game) {
  const [a, b] = game.players;
  if (a.balance === b.balance) return '平局！';
  return `${a.balance > b.balance ? a.name : b.name} 获胜！`;
}
