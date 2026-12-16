import assert from 'node:assert/strict';
import test from 'node:test';
import { board, events } from '../src/content/board.ts';
import { questions } from '../src/content/questions.ts';
import {
  active,
  answer,
  currentQuestion,
  finished,
  initialBalance,
  lapBonus,
  newGame,
  quizBonus,
  result,
  roll,
  rounds,
} from '../src/game/rules.ts';

test('初始状态独立，行动只影响当前玩家，下一位接棒', () => {
  const game = newGame();
  const next = roll(game, 1, 0);
  assert.deepEqual(game, newGame());
  assert.equal(next.players[0].balance, initialBalance + 500);
  assert.equal(next.players[0].position, 1);
  assert.deepEqual(next.players[1], game.players[1]);
  assert.equal(active(next), 1);
  assert.equal(roll(next, 3, 0).players[1].balance, initialBalance - 300);
});

test('经过或刚好停在起点只结算一次奖励，落点另算', () => {
  const game = newGame();
  game.players[0].position = board.length - 1;
  const exact = roll(game, 1, 0);
  assert.equal(exact.players[0].position, 0);
  assert.equal(exact.players[0].balance, initialBalance + lapBonus);
  const past = roll(game, 2, 0);
  assert.equal(past.players[0].position, 1);
  assert.equal(past.players[0].balance, initialBalance + lapBonus + 500);
});

test('机会卡可重现，金额记到对应玩家', () => {
  events.forEach((event, i) => {
    const game = roll(newGame(), 4, i);
    assert.equal(game.players[0].balance, initialBalance + event.amount);
    assert.equal(game.log[0].amount, event.amount);
    assert.ok(game.log[0].text.includes(event.name));
  });
});

test('待答期间不能再掷骰，答对只奖励一次，答错不扣款', () => {
  const pending = roll(newGame(), 2, 0);
  assert.equal(pending.pending, true);
  assert.equal(active(pending), 0);
  assert.equal(roll(pending, 3, 0), pending);
  const correct = currentQuestion(pending).answer;
  const next = answer(pending, correct);
  assert.equal(next.players[0].balance, initialBalance + quizBonus);
  assert.equal(answer(next, correct), next);
  assert.equal(active(next), 1);
  assert.equal(next.quizCount, 1);
  const wrong = answer(pending, (correct + 1) % 3);
  assert.equal(wrong.players[0].balance, initialBalance);
  assert.equal(active(wrong), 1);
});

test('最后一题答完才结算，结束后不能再行动', () => {
  const last = newGame();
  last.turn = rounds * last.players.length - 1;
  const pending = roll(last, 2, 0);
  assert.equal(finished(pending), false);
  const game = answer(pending, currentQuestion(pending).answer);
  assert.ok(finished(game));
  assert.equal(result(game), '小白 获胜！');
  assert.equal(roll(game, 5, 0), game);
});

test('双方行动次数相同，整局可以平局结束', () => {
  let game = newGame();
  for (let i = 0; i < rounds * 2; i++) {
    assert.equal(finished(game), false);
    game = roll(game, 1, 0);
    if (game.pending) game = answer(game, currentQuestion(game).answer);
  }
  assert.ok(finished(game));
  assert.equal(result(game), '平局！');
});

test('拒绝无效骰子、事件和答题选项', () => {
  for (const steps of [0, 7, 1.5, NaN]) assert.throws(() => roll(newGame(), steps, 0), RangeError);
  assert.throws(() => roll(newGame(), 4, -1), RangeError);
  assert.throws(() => answer(roll(newGame(), 2, 0), 3), RangeError);
});

test('棋盘符合 8×5 外圈布局，题库可循环且每题三个不同选项', () => {
  assert.equal(board.length, 22);
  assert.equal(board[0].kind, 'start');
  const game = newGame();
  assert.ok(questions.length > 0);
  const prompts = new Set<string>();
  for (const q of questions) {
    assert.equal(q.choices.length, 3);
    assert.ok(q.choices.every((option) => option.trim()));
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices[q.answer].trim());
    assert.ok(q.prompt.trim() && q.reason.trim());
    assert.ok(!prompts.has(q.prompt));
    prompts.add(q.prompt);
    assert.deepEqual(currentQuestion(game), q);
    game.quizCount++;
  }
  assert.deepEqual(currentQuestion(game), questions[0]);
});
