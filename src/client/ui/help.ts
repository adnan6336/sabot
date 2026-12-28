import { h, icon, Kid } from './dom';
import type { Battle } from '../game/battle';
import { ACT_NAME, Act } from '../game/input';
import { MODES, Mode } from '../../shared/sim';
import { SPECIAL } from '../../shared/tanks';
import { KN, TECH } from '../../shared/tech';
import { TINT_HEX } from '../render/tech';

/** "What does what?": every part of the screen with its name, the crates, the rules of this game, the keys */
export type HelpPage = 'screen' | 'crates' | 'game' | 'keys';
export const MODE_ICON: Record<Mode, string> = { conquest: 'flag', horde: 'robot', core: 'core', arms: 'steps', ball: 'ball', tdm: 'users', ffa: 'skull', last: 'heart', range: 'overwatch' };
/** how a game is won, in three lines */
export const RULES: Record<Mode, string[]> = {
  conquest: ['Drive into a ring and stay inside until the zone is yours. Two tanks take it faster than one.', 'The side with more zones takes points from the other one.', 'The side that has no points left loses. After eight minutes the one with more points wins.'],
  horde: ['Destroy all robots of a wave. A few seconds later the next wave comes, stronger than the last.', 'You share your lives; the number is at the top. When a wave is beaten, everybody comes back and is repaired.', 'Every third wave and the last one bring a giant. It carries sci-fi weapons too.'],
  core: ['Drive into the glowing core in the enemy base to take it.', 'Carry it into your own base. Everybody can see you while you carry it.', 'If they stole yours, destroy the carrier and touch the core: it flies home. Three cores win.'],
  arms: ['Everybody plays alone. Your weapon loads by itself.', 'Every kill, also with the gun, gives you the next weapon. There are eight steps.', 'The last step is the gun alone. Whoever lands on your head throws you one step back.'],
  ball: ['Drive into the ball to push it. A shell kicks it harder, rockets and black holes move it too.', 'Shoot it into the goal with the red frame.', 'Five goals win. A destroyed tank is back after three seconds.'],
  tdm: ['Every enemy tank you destroy is a point for your side.', 'Blue names are friends, red names are enemies.', 'The first side with 32 points wins, or the one ahead after seven minutes.'],
  ffa: ['Everybody else is an enemy.', 'Every tank you destroy is a point for you.', 'The first one with 12 points wins.'],
  last: ['Everybody has one life.', 'The red circle on the map gets smaller. Outside of it artillery hits you.', 'The last tank wins.'],
  range: ['Nobody shoots at you here.', 'The targets stand still and behave like tanks in battle.', 'On the page "Crates" you can try every weapon and gadget.'],
};
const SCORE: Record<Mode, string> = { conquest: 'Points of your side (left) and theirs, the time, and the zones A, B and C.', horde: 'The wave, how many robots are left, and the lives you share.', core: 'Cores you brought home (left) and theirs, and the time.', arms: 'Your step (left), your place (right), and the time.', ball: 'Goals of your side (left) and theirs, and the time.', tdm: 'Tanks destroyed by your side (left) and by theirs, and the time.', ffa: 'Your kills (left), your place (right), and the time.', last: 'Tanks that are left, your kills, and the time.', range: 'No score here.' };
const STRIP: Partial<Record<Mode, string>> = { core: 'Where both cores are: at home, stolen, or lying around.', arms: 'The eight weapons. The bright one is yours now.' };

interface Part { q: string; n: string; t: string; k?: Act }
export function helpView(b: Battle, page: HelpPage, go: (p: HelpPage) => void, close: () => void, take: (k: number) => void): Kid[] {
  const s = b.session, mode = s.info!.mode, touch = b.input.mode === 'touch', key = (a: Act) => b.hud.bind(b, a), range = mode === 'range', me = s.mine, sp = me ? SPECIAL[me.d.special] : null, solo = s.link.solo;
  const P: Kid[] = [[['screen', 'This screen'], ['crates', 'Crates'], ['game', range ? 'Proving ground' : MODES[mode].name], ['keys', 'Keys']].map(([k, n]) => h('button' + (k === page ? '.on' : ''), { onclick: () => go(k as HelpPage) }, n))]; const marks: HTMLElement[] = []; let body: Kid = null;
  if (page === 'screen') {
    const L: Part[] = [{ q: '.top', n: 'Score', t: SCORE[mode] }]; if (STRIP[mode]) L.push({ q: '.strip', n: mode === 'arms' ? 'Steps' : 'Cores', t: STRIP[mode]! });
    L.push({ q: '.bl .hp', n: 'Hull', t: 'How much you can still take. At zero the tank is lost.' }, { q: '.bl .mods', n: 'Parts and crew', t: 'Yellow is damaged, red is broken: engine, crew, gun, turret, tracks.' }, { q: '.ammo', n: 'Ammunition', t: 'AP is for thick plates. HEAT goes deeper, but reactive bricks stop it. HE is for light tanks.', k: 'ammo2' }, { q: '.tk', n: mode === 'arms' ? 'Your weapon' : 'Item from a crate', t: mode === 'arms' ? 'The weapon of this step. It loads by itself.' : 'What the last crate gave you. Empty until you drive over one.', k: 'tech' },
      { q: '.abil .ab:nth-child(1)', n: sp?.name ?? 'Special ability', t: sp?.desc ?? '', k: 'special' }, { q: '.abil .ab:nth-child(2)', n: 'Smoke', t: 'Hides you and breaks their aim.', k: 'smoke' }, { q: '.abil .ab:nth-child(3)', n: 'Repair', t: 'Fixes all broken parts and puts out a fire.', k: 'repair' }, { q: '.abil .ab:nth-child(4)', n: 'Artillery', t: 'Fills up while you do well. When it is full, shells rain where you look.', k: 'support' },
      { q: '.br canvas', n: 'Map', t: 'Yellow arrow: you. Blue: friends. Red: enemies that somebody sees. Squares: crates. Orange lines: walls that break.', k: 'map' });
    const rows: HTMLElement[] = [h('div.hi.cross', h('span.hx'), h('div', h('b', 'Crosshair'), h('p', 'The ring shows where shells land. Stand still and it shrinks. Green words: the shot goes through. Red words: it does not.')))]; let n = 0;
    for (const q of L) { const e = b.hud.el.querySelector(q.q) as HTMLElement | null, r = e?.getBoundingClientRect(); if (!e || !r || r.width < 4 || r.height < 4 || !q.t) continue; n++; const m = h('div.hm', { style: { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' } }, h('span', String(n))); marks.push(m); const k = q.k && !touch ? key(q.k) : ''; const row = h('div.hi' + (q.k === 'map' ? '.wide' : ''), h('span.hn', String(n)), h('div', h('b', q.n, k ? h('kbd', q.k === 'ammo2' ? '1 2 3' : k) : null), h('p', q.t))); const lit = (on: boolean) => () => { m.classList.toggle('hot', on); row.classList.toggle('hot', on); }; for (const x of [row, m]) { x.addEventListener('pointerenter', lit(true)); x.addEventListener('pointerleave', lit(false)); } rows.push(row); }
    body = h('div.his', rows);
  } else if (page === 'crates') {
    const box = (gad: boolean) => h('div.hcs', Array.from({ length: KN - 1 }, (_, i) => i + 1).filter(k => TECH[k].gadget === gad).map(k => { const T = TECH[k]; return h('div.hcr', { style: { '--c': TINT_HEX[k] } }, h('span.gi', icon(T.id, 26)), h('div', h('b', T.name, T.n > 1 ? h('em', `×${T.n}`) : null), h('p', T.does), h('p.gt', T.tip), range ? h('button.sec.sm', { onclick: () => take(k) }, 'Try it') : null)); }));
    body = [h('p.hl', range ? 'Choose one and try it on the targets.' : s.info!.sci === false ? 'This battle is played without crates. Here is what they hold in the others.' : mode === 'arms' ? 'In this game every kill gives you the next weapon.' : 'Drive over a glowing crate to get what is in it.', touch ? ' Tap the big slot at the bottom to use it.' : [' ', h('kbd', key('tech')), ' uses it.'], ' You carry one at a time.'), h('h3', 'Weapons'), box(false), h('h3', 'Gadgets'), box(true)];
  } else if (page === 'game') body = [h('p.hl', range ? 'Learn the controls and test any tank.' : MODES[mode].desc), h('ol.hr', RULES[mode].map((t, i) => h('li', h('span.hn', String(i + 1)), t))), s.world?.jumps.length ? h('p.hl', 'On this battlefield, round plates with yellow arrows throw your tank over the walls. Drive onto one.') : null];
  else body = touch ? h('ol.hr', ['The left side of the screen drives the tank.', 'The right side turns the view, and the turret follows.', 'The big round button fires. Keep a finger on it to aim while firing.', 'Every other button is explained on the page "This screen".'].map(t => h('li', icon('check', 18), t))) : [h('div.keys', (Object.keys(ACT_NAME) as Act[]).map(a => h('div', h('span', ACT_NAME[a]), h('kbd', key(a) || '—')))), h('p.note', b.input.mode === 'pad' ? 'Press the left stick to look closer.' : 'The mouse wheel goes closer, up to the gunner sight. A gamepad works too. Keys can be changed in the settings.')];
  return [...marks, h('div.help' + (page === 'screen' ? '.scr' : ''), { role: 'dialog', 'aria-label': 'What does what?' }, h('div.hh', h('h2', 'What does what?'), h('span.note', solo ? 'The battle is standing still.' : 'The battle goes on without you.'), h('button.pri', { onclick: close }, 'Back to battle')), h('div.seg.tabs', P), h('div.hb', body))];
}
