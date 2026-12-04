import { itemById } from './data';
import type { RealDuel, Slot, Stats } from './types';

/* ---------- Estilos de luta e golpes ---------- */

export type StyleId = 'arcano' | 'lamina' | 'furia' | 'sombra' | 'sangue';

export type Move = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  /** Turnos de espera depois de usar (0 = pode usar sempre). */
  cd: number;
  kind: 'hit' | 'guard' | 'evade' | 'heal' | 'buff';
  mult?: number;
  hits?: number;
  acc?: number;
  crit?: number;
  drain?: number;
  stun?: number;
  guard?: number;
  heal?: number;
  buff?: number;
  buffTurns?: number;
};

export const STYLES: Record<StyleId, { name: string; icon: string; moves: Move[] }> = {
  arcano: {
    name: 'Arcano',
    icon: '🔮',
    moves: [
      { id: 'fogo', name: 'Bola de Fogo', icon: '🔥', desc: 'Dano normal', cd: 0, kind: 'hit', mult: 1 },
      { id: 'raio', name: 'Raio Arcano', icon: '⚡', desc: 'Dano alto, pode errar', cd: 2, kind: 'hit', mult: 1.7, acc: 0.85 },
      { id: 'escudo', name: 'Escudo Mágico', icon: '🛡️', desc: 'Bloqueia 60% do dano', cd: 2, kind: 'guard', guard: 0.6 },
      { id: 'meditar', name: 'Meditação', icon: '✨', desc: 'Recupera 25% da vida', cd: 3, kind: 'heal', heal: 0.25 },
    ],
  },
  lamina: {
    name: 'Lâmina',
    icon: '⚔️',
    moves: [
      { id: 'golpe', name: 'Golpe de Espada', icon: '⚔️', desc: 'Dano normal', cd: 0, kind: 'hit', mult: 1.1 },
      { id: 'investida', name: 'Investida', icon: '💥', desc: 'Dano alto', cd: 2, kind: 'hit', mult: 1.7 },
      { id: 'postura', name: 'Postura Defensiva', icon: '🛡️', desc: 'Bloqueia 70% do dano', cd: 2, kind: 'guard', guard: 0.7 },
      { id: 'grito', name: 'Grito de Guerra', icon: '📯', desc: '+50% de ataque por 2 turnos', cd: 4, kind: 'buff', buff: 0.5, buffTurns: 2 },
    ],
  },
  furia: {
    name: 'Fúria',
    icon: '💢',
    moves: [
      { id: 'pancada', name: 'Pancada', icon: '👊', desc: 'Dano normal', cd: 0, kind: 'hit', mult: 1.15, acc: 0.95 },
      { id: 'furia', name: 'Fúria Selvagem', icon: '🌋', desc: 'Dano altíssimo, pode errar', cd: 3, kind: 'hit', mult: 2, acc: 0.8 },
      { id: 'atordoar', name: 'Golpe Atordoante', icon: '💫', desc: '50% de chance de atordoar', cd: 3, kind: 'hit', mult: 0.9, stun: 0.5 },
      { id: 'sede', name: 'Sede de Batalha', icon: '💪', desc: '+50% de ataque por 2 turnos', cd: 4, kind: 'buff', buff: 0.5, buffTurns: 2 },
    ],
  },
  sombra: {
    name: 'Sombra',
    icon: '🌑',
    moves: [
      { id: 'furtivo', name: 'Ataque Furtivo', icon: '🗡️', desc: 'Dano normal, mais críticos', cd: 0, kind: 'hit', mult: 0.9, crit: 0.12 },
      { id: 'rajada', name: 'Rajada Tripla', icon: '🌀', desc: '3 golpes rápidos', cd: 3, kind: 'hit', mult: 0.45, hits: 3 },
      { id: 'fumaca', name: 'Bomba de Fumaça', icon: '💨', desc: 'Desvia de tudo neste turno', cd: 4, kind: 'evade' },
      { id: 'sombras', name: 'Golpe nas Sombras', icon: '🌑', desc: 'Dano alto, crítico frequente', cd: 3, kind: 'hit', mult: 1.4, crit: 0.2 },
    ],
  },
  sangue: {
    name: 'Sangue',
    icon: '🩸',
    moves: [
      { id: 'mordida', name: 'Mordida', icon: '🦷', desc: 'Dano e rouba 20% como vida', cd: 0, kind: 'hit', mult: 0.8, drain: 0.2 },
      { id: 'morcegos', name: 'Enxame de Morcegos', icon: '🦇', desc: 'Dano alto', cd: 2, kind: 'hit', mult: 1.4 },
      { id: 'nevoa', name: 'Forma de Névoa', icon: '🌫️', desc: 'Desvia de tudo neste turno', cd: 4, kind: 'evade' },
      { id: 'drenar', name: 'Drenar Vida', icon: '🩸', desc: 'Dano e rouba 40% como vida', cd: 3, kind: 'hit', mult: 1.1, drain: 0.4 },
    ],
  },
};

/** Classe → estilo de luta. Classes do jogador vêm da skin; as dos atletas, do perfil deles. */
const CLASS_STYLE: Record<string, StyleId> = {
  Aprendiz: 'furia',
  Mago: 'arcano',
  Guerreiro: 'lamina',
  Cavaleiro: 'lamina',
  Paladina: 'lamina',
  Bárbaro: 'furia',
  Lutador: 'furia',
  Ninja: 'sombra',
  Ladina: 'sombra',
  Arqueira: 'sombra',
  Vampiro: 'sangue',
};
export const styleOf = (cls: string): StyleId => CLASS_STYLE[cls] ?? 'lamina';

const CLASS_BY_SKIN: Record<string, string> = { mago: 'Mago', guerreiro: 'Guerreiro', ninja: 'Ninja', vampiro: 'Vampiro' };
/** A skin equipada define a classe do jogador (sem skin = Aprendiz, roupa simples). */
export const classForSkin = (skin: string | null) => (skin && CLASS_BY_SKIN[skin]) || 'Aprendiz';

/* ---------- Lutadores ---------- */

export type Fighter = {
  name: string;
  cls: string;
  style: StyleId;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  agi: number;
  cooldowns: Record<string, number>;
  buff: { mult: number; turns: number } | null;
  guard: number;
  evade: boolean;
  stunned: boolean;
};

/** Converte poder, atributos e itens em números de combate. */
export function makeFighter(o: { name: string; cls: string; stats: Stats; power: number; eq: Record<Slot, string | null> }): Fighter {
  const pw = (id: string | null) => (id && itemById(id)?.power) || 0;
  const weapon = pw(o.eq.weapon);
  const armor = pw(o.eq.armor) + pw(o.eq.acc);
  // Bases altas suavizam as diferenças: o mais forte é favorito, mas o mais fraco ainda tem chance.
  const maxHp = Math.round(250 + o.stats.end * 0.8 + o.power * 0.01 + armor * 0.2);
  return {
    name: o.name,
    cls: o.cls,
    style: styleOf(o.cls),
    maxHp,
    hp: maxHp,
    atk: 30 + o.stats.str * 0.2 + weapon * 0.05 + o.power * 0.0015,
    def: armor * 0.03 + o.stats.end * 0.05,
    agi: o.stats.agi,
    cooldowns: {},
    buff: null,
    guard: 0,
    evade: false,
    stunned: false,
  };
}

/* ---------- Turnos ---------- */

export type Side = 'me' | 'opp';
export type Battle = { me: Fighter; opp: Fighter; round: number; winner: Side | null };
export type BattleEvent = {
  actor: Side;
  kind: 'hit' | 'miss' | 'heal' | 'guard' | 'evade' | 'buff' | 'stun' | 'stunned';
  moveId: string;
  move: string;
  icon: string;
  amount?: number;
  crit?: boolean;
  text: string;
  hp: Record<Side, number>;
};

const MAX_ROUNDS = 30;
const other = (s: Side): Side => (s === 'me' ? 'opp' : 'me');
const moveById = (f: Fighter, id: string) => STYLES[f.style].moves.find((m) => m.id === id) ?? STYLES[f.style].moves[0];
export const availableMoves = (f: Fighter) => STYLES[f.style].moves.filter((m) => !f.cooldowns[m.id]);

/** Escolha do oponente controlado pelo jogo. */
export function aiMove(f: Fighter, foe: Fighter, rng = Math.random): string {
  const ready = availableMoves(f);
  const find = (kind: Move['kind']) => ready.find((m) => m.kind === kind);
  const heal = find('heal');
  if (heal && f.hp / f.maxHp < 0.35 && rng() < 0.8) return heal.id;
  const buff = find('buff');
  if (buff && !f.buff && rng() < 0.35) return buff.id;
  const defense = find('guard') ?? find('evade');
  if (defense && foe.buff && rng() < 0.5) return defense.id;
  if (defense && rng() < 0.15) return defense.id;
  const hits = ready.filter((m) => m.kind === 'hit');
  if (!hits.length) return ready[0].id;
  if (rng() < 0.3) return hits[Math.floor(rng() * hits.length)].id;
  const value = (m: Move) => (m.mult ?? 1) * (m.hits ?? 1) * (m.acc ?? 1);
  return hits.reduce((best, m) => (value(m) > value(best) ? m : best)).id;
}

/**
 * Resolve um turno. Contra bot, o oponente escolhe sozinho; entre jogadores reais, `oppMove` traz o golpe dele.
 * `viewer` diz de qual lado é quem está vendo (para os textos dizerem "Você"). Não altera `b`.
 */
export function playRound(
  b: Battle,
  myMove: string,
  rng: () => number = Math.random,
  oppMove?: string,
  viewer: Side = 'me',
): { battle: Battle; events: BattleEvent[] } {
  const battle: Battle = JSON.parse(JSON.stringify(b));
  const events: BattleEvent[] = [];
  const f = (s: Side) => battle[s];
  const push = (e: Omit<BattleEvent, 'hp'>) => events.push({ ...e, hp: { me: battle.me.hp, opp: battle.opp.hp } });
  const label = (s: Side) => (s === viewer ? 'Você' : battle[s].name);

  const chosen: Record<Side, Move> = {
    me: moveById(battle.me, myMove),
    opp: moveById(battle.opp, oppMove ?? aiMove(battle.opp, battle.me, rng)),
  };
  // Defesas agem primeiro; depois quem tem mais agilidade.
  const first: Side = battle.me.agi === battle.opp.agi ? (rng() < 0.5 ? 'me' : 'opp') : battle.me.agi > battle.opp.agi ? 'me' : 'opp';
  const order = [first, other(first)].sort((a, c) => Number(isDefense(chosen[c])) - Number(isDefense(chosen[a])));

  for (const side of order) {
    if (battle.winner) break;
    const actor = f(side);
    const target = f(other(side));
    const move = chosen[side];
    if (actor.stunned) {
      actor.stunned = false;
      push({ actor: side, kind: 'stunned', moveId: move.id, move: move.name, icon: '💫', text: `${label(side)} está atordoado e perdeu a vez!` });
      continue;
    }
    if (move.cd) actor.cooldowns[move.id] = move.cd + 1;

    switch (move.kind) {
      case 'guard':
        actor.guard = move.guard ?? 0.5;
        push({ actor: side, kind: 'guard', moveId: move.id, move: move.name, icon: move.icon, text: `${label(side)} usou ${move.name}.` });
        break;
      case 'evade':
        actor.evade = true;
        push({ actor: side, kind: 'evade', moveId: move.id, move: move.name, icon: move.icon, text: `${label(side)} usou ${move.name}.` });
        break;
      case 'heal': {
        const amount = Math.min(actor.maxHp - actor.hp, Math.round(actor.maxHp * (move.heal ?? 0.2)));
        actor.hp += amount;
        push({ actor: side, kind: 'heal', moveId: move.id, move: move.name, icon: move.icon, amount, text: `${label(side)} usou ${move.name} e recuperou ${amount} de vida.` });
        break;
      }
      case 'buff':
        actor.buff = { mult: 1 + (move.buff ?? 0.3), turns: (move.buffTurns ?? 2) + 1 };
        push({ actor: side, kind: 'buff', moveId: move.id, move: move.name, icon: move.icon, text: `${label(side)} usou ${move.name}: ataque aumentado!` });
        break;
      case 'hit':
        for (let i = 0; i < (move.hits ?? 1) && !battle.winner; i++) {
          if (target.evade) {
            push({ actor: side, kind: 'miss', moveId: move.id, move: move.name, icon: move.icon, text: `${label(other(side))} desviou de ${move.name}!` });
            break;
          }
          const dodge = Math.min(0.2, target.agi * 0.003);
          if (rng() > (move.acc ?? 1) * (1 - dodge)) {
            push({ actor: side, kind: 'miss', moveId: move.id, move: move.name, icon: move.icon, text: `${label(side)} usou ${move.name}, mas errou!` });
            continue;
          }
          const crit = rng() < Math.min(0.45, actor.agi * 0.003 + (move.crit ?? 0));
          const raw = actor.atk * (move.mult ?? 1) * (actor.buff?.mult ?? 1) * (0.75 + rng() * 0.5) * (crit ? 1.5 : 1);
          const amount = Math.max(1, Math.round(raw * (60 / (60 + target.def)) * (1 - target.guard)));
          target.hp = Math.max(0, target.hp - amount);
          if (move.drain) actor.hp = Math.min(actor.maxHp, actor.hp + Math.round(amount * move.drain));
          if (target.hp === 0) battle.winner = side;
          push({
            actor: side,
            kind: 'hit',
            moveId: move.id,
            move: move.name,
            icon: move.icon,
            amount,
            crit,
            text: `${label(side)} usou ${move.name}: ${amount} de dano${crit ? ' (crítico!)' : ''}${move.drain ? ' e roubou vida' : ''}.`,
          });
          if (move.stun && !battle.winner && rng() < move.stun) {
            target.stunned = true;
            push({ actor: side, kind: 'stun', moveId: move.id, move: move.name, icon: '💫', text: `${label(other(side))} ficou atordoado!` });
          }
        }
        break;
    }
  }

  // Fim do turno: defesas acabam, bônus e esperas diminuem.
  for (const side of ['me', 'opp'] as const) {
    const ft = f(side);
    ft.guard = 0;
    ft.evade = false;
    if (ft.buff && --ft.buff.turns <= 0) ft.buff = null;
    for (const k of Object.keys(ft.cooldowns)) if (--ft.cooldowns[k] <= 0) delete ft.cooldowns[k];
  }
  battle.round++;
  if (!battle.winner && battle.round > MAX_ROUNDS) battle.winner = battle.me.hp / battle.me.maxHp >= battle.opp.hp / battle.opp.maxHp ? 'me' : 'opp';
  return { battle, events };
}

const isDefense = (m: Move) => m.kind === 'guard' || m.kind === 'evade';

/** Pontos de poder em jogo: vencer alguém mais forte vale mais. O perdedor perde o mesmo valor. */
export function duelPoints(winnerPower: number, loserPower: number) {
  return Math.round(25 * Math.min(2, Math.max(0.5, loserPower / winnerPower)));
}

/* ---------- Duelos entre jogadores reais ---------- */

/** Gerador de números "aleatórios" a partir de uma semente: mesma semente, mesma sequência nos dois celulares. */
export function seededRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sorte do turno `round` de um duelo. */
export const roundRng = (seed: number, round: number) => seededRng(seed + round * 7919);

/** Troca os lados: quem foi desafiado se vê sempre à esquerda ("me"). */
export const flipBattle = (b: Battle): Battle => ({
  me: b.opp,
  opp: b.me,
  round: b.round,
  winner: b.winner && (b.winner === 'me' ? 'opp' : 'me'),
});

export const flipEvent = (e: BattleEvent): BattleEvent => ({
  ...e,
  actor: e.actor === 'me' ? 'opp' : 'me',
  hp: { me: e.hp.opp, opp: e.hp.me },
});

/** Monta a luta a partir dos lutadores gravados no duelo. Lado "me" = quem desafiou. */
export function startRealBattle(d: RealDuel): Battle | null {
  const a = d.fighters?.[d.from];
  const b = d.fighters?.[d.to];
  return a && b ? { me: makeFighter(a), opp: makeFighter(b), round: 1, winner: null } : null;
}

/** Refaz todos os turnos em que os dois já escolheram o golpe. */
export function replayRealDuel(d: RealDuel): Battle | null {
  let battle = startRealBattle(d);
  while (battle && !battle.winner) {
    const moves = d.moves?.[`r${battle.round}`];
    if (!moves?.[d.from] || !moves?.[d.to]) break;
    battle = playRound(battle, moves[d.from], roundRng(d.seed, battle.round), moves[d.to]).battle;
  }
  return battle;
}
