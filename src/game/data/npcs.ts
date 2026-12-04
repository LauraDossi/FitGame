import type { HairStyle, Slot, Stats, WorkoutLog } from '../types';

/* Atletas bot: aparência, atributos e histórico de treinos. */

type WorkoutTemplate = {
  title: string;
  daysAgo: number;
  hour: number;
  durationMin: number;
  exs: [name: string, kg: number, reps: number, sets: number][];
};

export type NpcDetails = {
  eq: Record<Slot, string | null>;
  look: { skin?: string; outfit?: string; pants?: string; hair?: string; eyes?: string; hairStyle?: HairStyle };
  stats: Stats;
  followers: number;
  workouts: WorkoutTemplate[];
};

const PUSH = (kg: number): WorkoutTemplate['exs'] => [
  ['Supino reto com barra', kg, 8, 4],
  ['Desenvolvimento com halteres', Math.round(kg / 4), 10, 3],
  ['Tríceps corda no pulley', Math.round(kg / 3), 12, 3],
];
const PULL = (kg: number): WorkoutTemplate['exs'] => [
  ['Puxada na frente', kg, 10, 4],
  ['Remada curvada', kg, 10, 3],
  ['Rosca direta', Math.round(kg / 2.5), 12, 3],
];
const LEGS = (kg: number): WorkoutTemplate['exs'] => [
  ['Agachamento livre', kg, 8, 4],
  ['Leg press', kg * 2, 10, 4],
  ['Cadeira extensora', Math.round(kg / 2), 12, 3],
];

export const NPC_DETAILS: Record<string, NpcDetails> = {
  lucas: {
    eq: { weapon: 'machado', armor: 'aco', skin: 'guerreiro', acc: null },
    look: { hair: '#3b2414', outfit: '#7c2d12' },
    stats: { str: 74, end: 58, agi: 40 },
    followers: 312,
    workouts: [
      { title: 'Pernas pesadas', daysAgo: 0, hour: 7, durationMin: 62, exs: LEGS(120) },
      { title: 'Push · Peito e ombro', daysAgo: 1, hour: 19, durationMin: 55, exs: PUSH(100) },
      { title: 'Pull · Costas', daysAgo: 3, hour: 19, durationMin: 50, exs: PULL(80) },
    ],
  },
  elena: {
    eq: { weapon: 'espada', armor: 'aco', skin: 'guerreiro', acc: 'coroa' },
    look: { hair: '#e8c15a', hairStyle: 'longo', outfit: '#1c7ed6', pants: '#364fc7' },
    stats: { str: 66, end: 82, agi: 54 },
    followers: 540,
    workouts: [
      { title: 'Push · Supino', daysAgo: 1, hour: 6, durationMin: 58, exs: PUSH(85) },
      { title: 'Pernas', daysAgo: 2, hour: 6, durationMin: 64, exs: LEGS(100) },
      { title: 'Pull · Costas e bíceps', daysAgo: 4, hour: 6, durationMin: 52, exs: PULL(65) },
      { title: 'Push · Ombro', daysAgo: 6, hour: 7, durationMin: 47, exs: PUSH(80) },
    ],
  },
  carlos: {
    eq: { weapon: null, armor: null, skin: 'ninja', acc: null },
    look: {},
    stats: { str: 30, end: 28, agi: 36 },
    followers: 47,
    workouts: [{ title: 'Treino livre', daysAgo: 2, hour: 20, durationMin: 35, exs: PUSH(50) }],
  },
  rafaela: {
    eq: { weapon: 'arco', armor: 'manto', skin: 'guerreiro', acc: 'oculos' },
    look: { hair: '#b4432c', hairStyle: 'longo', outfit: '#2f9e44', pants: '#2b8a3e' },
    stats: { str: 38, end: 56, agi: 72 },
    followers: 205,
    workouts: [
      { title: 'Pernas e glúteos', daysAgo: 0, hour: 9, durationMin: 50, exs: LEGS(70) },
      { title: 'Full body', daysAgo: 2, hour: 9, durationMin: 45, exs: PULL(45) },
    ],
  },
  bruno: {
    eq: { weapon: 'espada', armor: 'aco', skin: 'guerreiro', acc: null },
    look: { hair: '#212529', skin: '#a86b45', outfit: '#495057' },
    stats: { str: 48, end: 40, agi: 26 },
    followers: 88,
    workouts: [
      { title: 'Push', daysAgo: 1, hour: 18, durationMin: 48, exs: PUSH(70) },
      { title: 'Pull', daysAgo: 3, hour: 18, durationMin: 44, exs: PULL(55) },
    ],
  },
  julia: {
    eq: { weapon: 'arco', armor: 'manto', skin: 'vampiro', acc: null },
    look: { hairStyle: 'longo', skin: '#f2d4c0' },
    stats: { str: 22, end: 26, agi: 40 },
    followers: 63,
    workouts: [{ title: 'Pernas', daysAgo: 1, hour: 12, durationMin: 40, exs: LEGS(40) }],
  },
};

/** Histórico de um atleta, com datas relativas a hoje. */
export function npcHistory(id: string, now = Date.now()): WorkoutLog[] {
  return (NPC_DETAILS[id]?.workouts ?? []).map((w, i) => {
    const d = new Date(now - w.daysAgo * 864e5);
    d.setHours(w.hour, 15, 0, 0);
    const sets = w.exs.reduce((a, [, , , n]) => a + n, 0);
    return {
      id: `${id}-${i}`,
      title: w.title,
      finishedAt: Math.min(d.getTime(), now),
      durationMin: w.durationMin,
      volume: w.exs.reduce((a, [, kg, reps, n]) => a + kg * reps * n, 0),
      xp: 100 + sets * 20,
      exs: w.exs.map(([name, kg, reps, n]) => ({ name, sets: Array.from({ length: n }, () => ({ w: kg, r: reps })) })),
    };
  });
}
