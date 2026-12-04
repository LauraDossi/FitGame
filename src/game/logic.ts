import { CHALLENGE_TYPES, DEFAULT_CHALLENGE_EXERCISE, itemById, MISSION_TYPES, NPC_DETAILS, WORKOUT_MISSION } from './data';
import type {
  ActiveWorkout,
  Challenge,
  ChallengeTerms,
  CustomMission,
  Duel,
  HairStyle,
  MissionType,
  Npc,
  Profile,
  RealChallenge,
  RealDuel,
  Slot,
  Stats,
  WorkoutLog,
} from './types';

export const XP_PER_LEVEL = 1000;

export const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR');

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function dateKey(t: number | Date = Date.now()) {
  const d = new Date(t);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const startOfDay = (t: number = Date.now()) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export function levelInfo(xp: number) {
  return {
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    current: xp % XP_PER_LEVEL,
    needed: XP_PER_LEVEL,
  };
}

export const todaySteps = (p: Profile) => p.steps[dateKey()] ?? 0;
export const totalSteps = (p: Profile) => Object.values(p.steps).reduce((a, n) => a + n, 0);

const isToday = (t: number) => t >= startOfDay();

export const todayLogs = (p: Profile) => p.history.filter((h) => isToday(h.finishedAt));
export const todayVolume = (p: Profile) => todayLogs(p).reduce((a, h) => a + h.volume, 0);

/** Atributos crescem com o que você realmente faz: carga levantada, treinos e passos. */
export function heroStats(p: Profile): { total: Stats; today: Stats } {
  const derive = (logs: WorkoutLog[], steps: number): Stats => ({
    str: Math.floor(logs.reduce((a, h) => a + h.volume, 0) / 2000),
    end: logs.length * 2 + Math.floor(steps / 5000),
    agi: Math.floor(steps / 3000),
  });
  const all = derive(p.history, totalSteps(p));
  return {
    total: { str: p.baseStats.str + all.str, end: p.baseStats.end + all.end, agi: p.baseStats.agi + all.agi },
    today: derive(todayLogs(p), todaySteps(p)),
  };
}

export const equippedItems = (p: Profile) =>
  Object.values(p.eq)
    .filter((id): id is string => !!id)
    .map(itemById)
    .filter((i) => !!i);

/** Poder = nível + atributos + itens equipados. Mesma conta para o jogador e para os outros atletas. */
export function powerOf(level: number, stats: Stats, eq: Record<Slot, string | null>) {
  const items = Object.values(eq).reduce((a, id) => a + ((id && itemById(id)?.power) || 0), 0);
  return level * 60 + (stats.str + stats.end + stats.agi) * 4 + items;
}

// Duelos somam ou tiram pontos, mas o poder nunca cai abaixo de 100.
const MIN_POWER = 100;

export const heroPower = (p: Profile) =>
  Math.max(MIN_POWER, powerOf(levelInfo(p.xp).level, heroStats(p).total, p.eq) + (p.powerBonus ?? 0));

export function npcPower(npc: Npc) {
  const d = NPC_DETAILS[npc.id];
  return d ? Math.max(MIN_POWER, powerOf(npc.lvl, d.stats, d.eq) + (npc.powerBonus ?? 0)) : 0;
}

export function calories(p: Profile) {
  const minutes = todayLogs(p).reduce((a, h) => a + h.durationMin, 0);
  return Math.round(todaySteps(p) * 0.04 + minutes * 7);
}

export function workoutTotals(w: ActiveWorkout) {
  let volume = 0;
  let done = 0;
  let total = 0;
  for (const e of w.exs)
    for (const s of e.sets) {
      total++;
      if (s.ok) {
        done++;
        volume += s.w * s.r;
      }
    }
  return { volume, done, total };
}

/* ---------- Anti-trapaça ---------- */

// Ritmo mais rápido que ainda é realista: ~3 s por repetição e 30 s de descanso entre séries.
const SECONDS_PER_REP = 3;
const MIN_REST_SECONDS = 30;
const MAX_REPS_PER_SET = 100;
const MAX_KG = 1000;

/** Menor tempo (em segundos) em que as séries marcadas como feitas poderiam ter sido executadas. */
function minWorkoutSeconds(w: ActiveWorkout) {
  let sets = 0;
  let reps = 0;
  for (const e of w.exs)
    for (const s of e.sets)
      if (s.ok) {
        sets++;
        reps += s.r;
      }
  return sets ? reps * SECONDS_PER_REP + (sets - 1) * MIN_REST_SECONDS : 0;
}

/** Motivo para recusar o treino como suspeito, ou null se ele é plausível. */
export function suspiciousWorkout(w: ActiveWorkout, now = Date.now()): string | null {
  for (const e of w.exs)
    for (const s of e.sets) {
      if (!s.ok) continue;
      if (s.r > MAX_REPS_PER_SET) return `Treino suspeito: ${s.r} repetições numa série de ${e.name} não é realista.`;
      if (s.w > MAX_KG) return `Treino suspeito: ${fmt(s.w)} kg em ${e.name} não é uma carga realista.`;
    }
  const elapsed = (now - w.startedAt) / 1000;
  return elapsed >= minWorkoutSeconds(w) ? null : 'Treino suspeito. Tempo muito curto para muitas séries.';
}

export const workoutXp = (doneSets: number) => 100 + doneSets * 20;

/* ---------- Missões diárias ---------- */

export type MissionId = 'workout' | MissionType;
export type DailyMission = { id: MissionId; icon: string; title: string; desc: string; goal: number; xp: number; coins: number; custom: boolean };

/** Recompensa proporcional à meta, entre 20 e 300 XP (em passos de 5). */
export function missionXp(type: MissionType, goal: number) {
  const t = MISSION_TYPES[type];
  const xp = (t.refXp * goal) / t.refGoal;
  return Math.round(Math.min(300, Math.max(20, xp)) / 5) * 5;
}

export const missionDesc = (m: CustomMission) => {
  const t = MISSION_TYPES[m.type];
  return `${t.verb} ${fmt(m.goal)} ${t.unit} hoje`;
};

/** Missões de hoje: a fixa de treinar e as que o jogador criou. */
export function dailyMissions(p: Profile): DailyMission[] {
  return [
    { ...WORKOUT_MISSION, desc: 'Concluir 1 treino hoje', custom: false },
    ...(p.missions ?? []).map((m) => ({
      id: m.type,
      icon: MISSION_TYPES[m.type].icon,
      title: MISSION_TYPES[m.type].title,
      desc: missionDesc(m),
      goal: m.goal,
      xp: missionXp(m.type, m.goal),
      coins: 0,
      custom: true,
    })),
  ];
}

export function missionProgress(p: Profile, id: MissionId) {
  const logs = todayLogs(p);
  switch (id) {
    case 'volume':
      return todayVolume(p);
    case 'steps':
      return todaySteps(p);
    case 'sets':
      return logs.reduce((a, h) => a + h.exs.reduce((b, e) => b + e.sets.length, 0), 0);
    case 'minutes':
      return logs.reduce((a, h) => a + h.durationMin, 0);
    case 'workout':
      return logs.length;
  }
}

export const missionClaimed = (p: Profile, id: MissionId) => (p.claimed[dateKey()] ?? []).includes(id);

export const claimableMissions = (p: Profile) =>
  dailyMissions(p).filter((m) => !missionClaimed(p, m.id) && missionProgress(p, m.id) >= m.goal).length;

/* ---------- Desafios PvP ---------- */

/** Meta do desafio, sempre dentro dos limites do tipo (desafios antigos usam a padrão). */
export function challengeGoal(c: ChallengeTerms) {
  const t = CHALLENGE_TYPES[c.type];
  const goal = Number.isFinite(c.goal) ? Math.round(c.goal!) : t.goal;
  return Math.min(t.max, Math.max(t.min, goal));
}

/** Exercício em que vale a carga (só no desafio de carga). */
export const challengeExercise = (c: ChallengeTerms) => c.exercise?.trim() || DEFAULT_CHALLENGE_EXERCISE;

/** Descrição completa: "Corrida de 15.000 passos", "120 kg em Agachamento livre", "5 dias de treino seguidos". */
export function challengeLabel(c: ChallengeTerms) {
  const goal = fmt(challengeGoal(c));
  switch (c.type) {
    case 'steps':
      return `Corrida de ${goal} passos`;
    case 'bench':
      return `Carga de ${goal} kg em ${challengeExercise(c)}`;
    case 'streak':
      return `${goal} dias de treino seguidos`;
  }
}

/** Nome curto: "Passos", "Agachamento livre", "Treinos seguidos". */
export const challengeShort = (c: ChallengeTerms) => (c.type === 'bench' ? challengeExercise(c) : CHALLENGE_TYPES[c.type].short);

/** Valida as condições escolhidas; devolve a mensagem de erro ou null. */
export function challengeTermsError(c: ChallengeTerms): string | null {
  const t = CHALLENGE_TYPES[c.type];
  if (!t) return 'Escolha um tipo de desafio.';
  if (!Number.isFinite(c.goal) || c.goal! < t.min || c.goal! > t.max) return `A meta deve ficar entre ${fmt(t.min)} e ${fmt(t.max)} ${t.unit}.`;
  if (c.type === 'bench' && !c.exercise?.trim()) return 'Escolha o exercício do desafio.';
  if ((c.exercise?.length ?? 0) > 40) return 'Nome do exercício muito longo.';
  return null;
}

/** Só as condições que valem para o tipo (sem `exercise` fora do desafio de carga). */
export const normalizeTerms = (c: ChallengeTerms): ChallengeTerms =>
  c.type === 'bench' ? { type: c.type, goal: challengeGoal(c), exercise: challengeExercise(c) } : { type: c.type, goal: challengeGoal(c) };

function stepsSince(p: Profile, startedAt: number, baseline: number) {
  const startKey = dateKey(startedAt);
  let sum = 0;
  for (const [k, n] of Object.entries(p.steps)) if (k >= startKey) sum += n;
  return Math.max(0, sum - baseline);
}

/** Maior carga registrada, desde `since`, em exercícios cujo nome contém `exercise` (sem diferenciar maiúsculas). */
function benchSince(p: Profile, since: number, exercise: string) {
  const name = exercise.toLowerCase();
  let max = 0;
  for (const h of p.history) {
    if (h.finishedAt < since) continue;
    for (const e of h.exs) if (e.name.toLowerCase().includes(name)) for (const s of e.sets) max = Math.max(max, s.w);
  }
  return max;
}

function challengeMine(p: Profile, c: ChallengeTerms, startedAt: number, baseline: number) {
  if (c.type === 'steps') return stepsSince(p, startedAt, baseline);
  if (c.type === 'bench') return benchSince(p, startedAt, challengeExercise(c));
  return streakSince(p, startedAt);
}

function streakSince(p: Profile, since: number) {
  const days = new Set(p.history.filter((h) => h.finishedAt >= since).map((h) => dateKey(h.finishedAt)));
  const day = 24 * 3600e3;
  let t = Date.now();
  if (!days.has(dateKey(t))) t -= day;
  let n = 0;
  while (days.has(dateKey(t))) {
    n++;
    t -= day;
  }
  return n;
}

export function challengeProgress(p: Profile, c: Challenge, now = Date.now()) {
  const type = CHALLENGE_TYPES[c.type];
  const goal = challengeGoal(c);
  if (c.status === 'pending') return { mine: 0, theirs: 0, goal };
  const mine = challengeMine(p, c, c.startedAt, c.baselineSteps);
  // O bot leva mais tempo em metas maiores: o prazo do tipo vale para a meta sugerida.
  // Na carga, a diferença é na força, não no tempo.
  const hours = c.type === 'bench' ? type.hours : type.hours * (goal / type.goal);
  const elapsed = Math.max(0, now - c.startedAt) / (hours * 3600e3);
  const theirs = goal * Math.min(1, c.oppHeadStart + elapsed * c.oppSpeed);
  return { mine: Math.min(goal, mine), theirs: c.type === 'steps' ? theirs : Math.floor(theirs), goal };
}

/** Quanto tempo o oponente simulado leva para aceitar um convite. */
export const ACCEPT_DELAY_MS = 4000;

/** Aparência do jogador no formato do avatar; opções "padrão" (null) ficam de fora. */
export function heroLook(p: Profile) {
  const a = p.appearance;
  const look: { hair?: string; skin?: string; eyes?: string; hairStyle?: HairStyle } = {};
  if (a?.hair) look.hair = a.hair;
  if (a?.skin) look.skin = a.skin;
  if (a?.eyes) look.eyes = a.eyes;
  if (a?.hairStyle) look.hairStyle = a.hairStyle;
  return look;
}

/* ---------- Duelos ---------- */

/** Prazo para os dois confirmarem depois do horário combinado. */
export const DUEL_READY_WINDOW_MS = 30 * 60e3;

export type DuelStage = 'pending' | 'waiting' | 'readyCheck' | 'fight' | 'finished' | 'expired';

/** Em que etapa o duelo está agora. */
export function duelStage(d: Duel, now = Date.now()): DuelStage {
  if (d.status === 'finished' || d.status === 'expired' || d.status === 'pending') return d.status;
  if (now < d.startAt) return 'waiting';
  return d.meReady && now >= d.oppReadyAt ? 'fight' : 'readyCheck';
}

/* ---------- Desafios e duelos entre jogadores reais ---------- */

/** Meu progresso num desafio contra outro jogador (cada um calcula o seu e grava no desafio). */
export function realChallengeMine(p: Profile, c: RealChallenge, me: string) {
  if (!c.startedAt) return 0;
  return Math.min(challengeGoal(c), challengeMine(p, c, c.startedAt, c.baseline?.[me] ?? 0));
}

export type RealDuelStage = 'invite' | 'sent' | 'waiting' | 'readyCheck' | 'fight' | 'finished' | 'declined' | 'cancelled' | 'expired';

/** Em que etapa está um duelo contra jogador real, do ponto de vista de `me`. */
export function realDuelStage(d: RealDuel, me: string, now = Date.now()): RealDuelStage {
  switch (d.status) {
    case 'pending':
      return d.to === me ? 'invite' : 'sent';
    case 'scheduled':
      return now < d.startAt ? 'waiting' : 'readyCheck';
    case 'fighting':
      return 'fight';
    default:
      return d.status;
  }
}

/** Nome do outro jogador num desafio/duelo real. */
export const otherOf = (x: { from: string; to: string; fromName: string; toName: string }, me: string) =>
  x.from === me ? { uid: x.to, name: x.toName } : { uid: x.from, name: x.fromName };
