export type Slot = 'weapon' | 'armor' | 'skin' | 'acc';

export type SetEntry = { w: number; r: number; ok: boolean };
export type Exercise = { name: string; sets: SetEntry[] };
export type ActiveWorkout = { title: string; startedAt: number; exs: Exercise[] };

export type WorkoutLog = {
  id: string;
  title: string;
  finishedAt: number;
  durationMin: number;
  volume: number;
  xp: number;
  exs: { name: string; sets: { w: number; r: number }[] }[];
};

export type Npc = {
  id: string;
  name: string;
  cls: string;
  lvl: number;
  av: string;
  following: boolean;
  followsMe: boolean;
  /** Pontos de poder ganhos ou perdidos em duelos. */
  powerBonus?: number;
};

export type ChallengeTypeId = 'steps' | 'bench' | 'streak';

/**
 * Condições de um desafio, escolhidas por quem desafia. Desafios antigos não têm `goal`/`exercise`:
 * valem a meta padrão do tipo e, no de carga, qualquer supino.
 */
export type ChallengeTerms = {
  type: ChallengeTypeId;
  goal?: number;
  /** Só no desafio de carga: exercício em que a carga conta. */
  exercise?: string;
};

export type Invite = ChallengeTerms & { id: string; from: string; stake: number };

export type Challenge = ChallengeTerms & {
  id: string;
  opp: string;
  stake: number;
  reward: number;
  status: 'pending' | 'active';
  /** Momento em que o oponente aceita (pendente) ou aceitou (ativo). */
  startedAt: number;
  /** Passos de hoje no momento do início, para contar só o que veio depois. */
  baselineSteps: number;
  /** Ritmo simulado do oponente (1 = termina exatamente no prazo do tipo). */
  oppSpeed: number;
  /** Fração da meta que o oponente já tinha ao começar. */
  oppHeadStart: number;
};

export type Stats = { str: number; end: number; agi: number };

export type RoutineExercise = { name: string; sets: number; kg: number; reps: number };
export type Routine = { id: string; name: string; exs: RoutineExercise[] };

export type MissionType = 'volume' | 'steps' | 'sets' | 'minutes';
export type CustomMission = { type: MissionType; goal: number };

export type HairStyle = 'curto' | 'longo' | 'penteado' | 'moicano' | 'coque' | 'careca' | 'cacheado' | 'cacheado_longo' | 'black_power';

/** Aparência escolhida pelo jogador. `null` = padrão da skin equipada. */
export type Appearance = { hairStyle: HairStyle | null; hair: string | null; skin: string | null; eyes: string | null };

export type Profile = {
  user: string;
  email: string;
  cls: string;
  coins: number;
  xp: number;
  baseStats: Stats;
  owned: string[];
  eq: Record<Slot, string | null>;
  npcs: Npc[];
  invites: Invite[];
  challenges: Challenge[];
  record: { wins: number; losses: number };
  history: WorkoutLog[];
  workout: ActiveWorkout | null;
  /** Passos por dia, chave YYYY-MM-DD. */
  steps: Record<string, number>;
  /** Missões diárias já resgatadas, por dia. */
  claimed: Record<string, string[]>;
  /** Rotinas de treino criadas pelo jogador. */
  routines: Routine[];
  /** Missões diárias personalizadas (a de "concluir 1 treino" é fixa e não fica aqui). */
  missions: CustomMission[];
  /** Ausente em perfis criados antes da personalização. */
  appearance?: Appearance;
  /** Pontos de poder ganhos ou perdidos em duelos. */
  powerBonus?: number;
  duels?: Duel[];
};

export type Account = { user: string; email: string; passHash: string };

export type MapId = 'castelo' | 'praia' | 'floresta' | 'academia';

export type Duel = {
  id: string;
  /** id do atleta desafiado. */
  opp: string;
  map: MapId;
  /** Horário combinado para a luta. */
  startAt: number;
  /** Quando o oponente aceita o convite. */
  acceptAt: number;
  /** Quando o oponente confirma que está pronto (depois do horário). */
  oppReadyAt: number;
  meReady: boolean;
  status: 'pending' | 'scheduled' | 'finished' | 'expired';
  result?: { won: boolean; points: number; at: number };
};

/* ---------- Desafios e duelos entre jogadores reais (coleções challenges/ e duels/ no Firestore) ---------- */

/** O que cada lado precisa para montar seu lutador; igual nos dois celulares. */
export type FighterInput = {
  name: string;
  cls: string;
  stats: Stats;
  power: number;
  eq: Record<Slot, string | null>;
  look: Partial<{ skin: string; outfit: string; pants: string; hair: string; eyes: string; hairStyle: HairStyle }>;
};

export type RealChallenge = ChallengeTerms & {
  id: string;
  from: string;
  to: string;
  fromName: string;
  toName: string;
  stake: number;
  status: 'pending' | 'active' | 'declined' | 'cancelled' | 'finished';
  createdAt: number;
  startedAt?: number;
  /** Progresso de cada jogador (cada um grava o seu). */
  progress: Record<string, number>;
  /** Passos de cada um no dia em que o desafio começou, para contar só o que veio depois. */
  baseline: Record<string, number>;
  winner?: string;
  /** Quem já aplicou o resultado (moedas) na própria conta. */
  settled: Record<string, boolean>;
};

export type RealDuel = {
  id: string;
  from: string;
  to: string;
  fromName: string;
  toName: string;
  map: MapId;
  startAt: number;
  status: 'pending' | 'scheduled' | 'declined' | 'cancelled' | 'fighting' | 'finished' | 'expired';
  createdAt: number;
  /** Semente da sorte da luta: com ela os dois celulares calculam os mesmos turnos. */
  seed: number;
  ready: Record<string, boolean>;
  fighters: Record<string, FighterInput>;
  /** Golpes escolhidos: moves["r3"][uid] = id do golpe no turno 3. */
  moves: Record<string, Record<string, string>>;
  winner?: string;
  points?: number;
  /** Quem já aplicou o resultado (poder) na própria conta. */
  settled: Record<string, boolean>;
};
