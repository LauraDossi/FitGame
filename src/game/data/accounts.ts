import type { Npc, Profile, WorkoutLog } from '../types';
import { DEFAULT_ROUTINES } from './workouts';

/* Perfis iniciais: conta nova, conta de teste e lista de bots. */

/** Atletas bot. Na conta nova ninguém segue ninguém; na conta de teste já existem conexões. */
const seedNpcs = (demo: boolean): Npc[] => [
  { id: 'lucas', name: 'Lucas_Titan', cls: 'Bárbaro', lvl: 18, av: '🧔‍♂️', following: demo, followsMe: demo },
  { id: 'elena', name: 'Elena_Valkyrie', cls: 'Paladina', lvl: 22, av: '👩‍🎤', following: demo, followsMe: demo },
  { id: 'carlos', name: 'Carlos_Flex', cls: 'Lutador', lvl: 9, av: '🥷', following: false, followsMe: demo },
  { id: 'rafaela', name: 'Rafaela_Runner', cls: 'Arqueira', lvl: 15, av: '🧝‍♀️', following: false, followsMe: false },
  { id: 'bruno', name: 'Bruno_Ironman', cls: 'Cavaleiro', lvl: 11, av: '🤴', following: false, followsMe: false },
  { id: 'julia', name: 'Julia_Sprint', cls: 'Ladina', lvl: 7, av: '🧚‍♀️', following: false, followsMe: demo },
];

export const DEMO_USER = { user: 'GuerreiroFit', email: 'guerreiro@fitgame.app', pass: '123456' };

/** Conta nova: começa do zero, só com o avatar de roupa simples. */
export function newProfile(user: string, email: string): Profile {
  return {
    user,
    email,
    cls: 'Aprendiz',
    coins: 0,
    xp: 0,
    baseStats: { str: 0, end: 0, agi: 0 },
    owned: [],
    eq: { weapon: null, armor: null, skin: null, acc: null },
    // Sem rotinas e só com a missão fixa: o jogador cria as dele.
    routines: [],
    missions: [],
    npcs: seedNpcs(false),
    invites: [],
    challenges: [],
    record: { wins: 0, losses: 0 },
    history: [],
    workout: null,
    steps: {},
    claimed: {},
  };
}

/** Conta de teste com os mesmos dados que o protótipo mostrava. */
export function demoProfile(now = Date.now()): Profile {
  const day = 24 * 3600e3;
  const yesterday = new Date(now - day);
  yesterday.setHours(18, 30, 0, 0);
  const older = new Date(now - 11 * day);
  older.setHours(9, 15, 0, 0);
  const history: WorkoutLog[] = [
    {
      id: 'h1',
      title: 'Treino B - Costas e Bíceps',
      finishedAt: yesterday.getTime(),
      durationMin: 48,
      volume: 4250,
      xp: 220,
      exs: [
        { name: 'Puxada na frente', sets: [{ w: 50, r: 10 }, { w: 55, r: 10 }, { w: 60, r: 8 }] },
        { name: 'Remada curvada', sets: [{ w: 50, r: 10 }, { w: 50, r: 10 }, { w: 55, r: 8 }] },
        { name: 'Rosca direta', sets: [{ w: 25, r: 12 }, { w: 25, r: 12 }, { w: 30, r: 10 }] },
      ],
    },
    {
      id: 'h2',
      title: 'Treino A - Peito e Tríceps',
      finishedAt: older.getTime(),
      durationMin: 55,
      volume: 5100,
      xp: 250,
      exs: [
        { name: 'Supino reto com barra', sets: [{ w: 80, r: 10 }, { w: 85, r: 8 }, { w: 90, r: 6 }] },
        { name: 'Tríceps corda no pulley', sets: [{ w: 35, r: 12 }, { w: 40, r: 10 }] },
      ],
    },
  ];
  return {
    ...newProfile(DEMO_USER.user, DEMO_USER.email),
    cls: 'Mago',
    coins: 1250,
    // A conta de teste continua de mago, com o cajado e o manto iniciais.
    owned: ['mago', 'cajado', 'manto'],
    eq: { weapon: 'cajado', armor: 'manto', skin: 'mago', acc: null },
    xp: 11650,
    baseStats: { str: 42, end: 55, agi: 36 },
    npcs: seedNpcs(true),
    routines: DEFAULT_ROUTINES,
    missions: [
      { type: 'volume', goal: 2000 },
      { type: 'steps', goal: 8000 },
    ],
    invites: [{ id: 'inv-elena', from: 'Elena_Valkyrie', type: 'bench', stake: 100 }],
    challenges: [
      {
        id: 'ch-lucas',
        opp: 'Lucas_Titan',
        type: 'steps',
        stake: 100,
        reward: 200,
        status: 'active',
        startedAt: now,
        baselineSteps: 0,
        oppSpeed: 0.8,
        oppHeadStart: 0.61,
      },
    ],
    history,
  };
}
