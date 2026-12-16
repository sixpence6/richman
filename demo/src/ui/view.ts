import { board } from '../content/board.ts';
import { active, finished, rounds, type Game } from '../game/rules.ts';

export const plain = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const icon = (name: string) =>
  `<svg aria-hidden="true" class="icon ${plain(name)}"><use href="./icons.svg#${plain(name)}" /></svg>`;
export const avatar = (id: number) => icon(id === 0 ? 'cat' : 'rabbit');
export const signed = (amount: number) => `${amount > 0 ? '+' : ''}${amount}`;
export const format = (amount: number) => amount.toLocaleString('en-US');
export const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;

export function setupBoard() {
  const grid = get('.board');
  const cells = board.map((tile, i) => {
    const cell = document.createElement('div');
    const col = i < 8 ? i + 1 : i < 12 ? 8 : i < 19 ? 19 - i : 1;
    const row = i < 8 ? 1 : i < 12 ? i - 6 : i < 19 ? 5 : 23 - i;
    const style = tile.kind === 'money' ? (tile.amount > 0 ? 'gain' : 'cost') : tile.kind;
    cell.style.gridArea = `${row} / ${col}`;
    cell.className = `tile ${style}`;
    cell.innerHTML = `${icon(tile.icon)}<span>${plain(tile.name)}</span>${tile.kind === 'money' ? `<strong>${signed(tile.amount)}</strong>` : ''}<div class="pieces"></div>`;
    grid.append(cell);
    return cell.querySelector('.pieces')!;
  });
  return (game: Game) => {
    cells.forEach((cell) => cell.replaceChildren());
    game.players.forEach(({ name, position }, id) => {
      cells[position].insertAdjacentHTML(
        'beforeend',
        `<span role="img" aria-label="${plain(name)}" class="piece p${id}">${avatar(id)}</span>`,
      );
    });
  };
}

export function updateSidebar(game: Game) {
  get('.counter').innerHTML =
    `第 <b>${Math.min(rounds, Math.floor(game.turn / game.players.length) + 1)}</b> / ${rounds} 回合`;
  get('#players').innerHTML = game.players
    .map(({ name, balance }, id) => {
      const current = !finished(game) && id === active(game);
      return `<div class="player p${id} ${current ? 'current' : ''}">
      <div class="avatar">${avatar(id)}</div>
      <div><div class="name">${plain(name)}${current ? '<small>行动中</small>' : ''}</div>
      <div class="balance">${icon('coin')}${format(balance)}</div></div>
    </div>`;
    })
    .join('');
  const list = get('ol');
  list.innerHTML = game.log
    .map(
      ({ player, text, amount }) =>
        `<li><i class="p${player}"></i><span>${plain(text)}</span>${amount ? `<b class="${amount > 0 ? 'plus' : 'minus'}">${signed(amount)}</b>` : ''}</li>`,
    )
    .join('');
  list.scrollTop = 0;
}

export function diceFace(value: number) {
  const positions = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const dots = positions[value - 1]
    .map((i) => `<circle cx="${16 + (i % 3) * 16}" cy="${16 + Math.floor(i / 3) * 16}" r="5.3"/>`)
    .join('');
  return `<svg class="face" viewBox="0 0 64 64" fill="currentColor"><rect x="2" y="2" width="60" height="60" rx="12" fill="#fff9e5" stroke="currentColor" stroke-width="3.5"/>${dots}</svg>`;
}
