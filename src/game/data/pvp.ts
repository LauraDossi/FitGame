import type { ChallengeTypeId, MapId } from '../types';

/* Tipos de desafio PvP e mapas dos duelos. */

/**
 * Tipos de desafio. A meta é escolhida por quem desafia (entre min e max); `goal` é a sugestão inicial.
 * `hours` é quanto um bot leva para cumprir a meta sugerida (metas maiores levam proporcionalmente mais).
 */
export const CHALLENGE_TYPES: Record<
  ChallengeTypeId,
  { label: string; short: string; icon: string; goal: number; min: number; max: number; step: number; unit: string; hours: number }
> = {
  steps: { label: 'Corrida de passos', short: 'Passos', icon: '🏃', goal: 10000, min: 1000, max: 100000, step: 1000, unit: 'passos', hours: 24 },
  bench: { label: 'Carga máxima', short: 'Carga', icon: '🏋️', goal: 100, min: 10, max: 400, step: 5, unit: 'kg', hours: 72 },
  streak: { label: 'Dias de treino seguidos', short: 'Treinos seguidos', icon: '🔥', goal: 3, min: 2, max: 30, step: 1, unit: 'dias', hours: 96 },
};

/** Exercício padrão do desafio de carga (desafios antigos não guardam o exercício). Vale qualquer supino. */
export const DEFAULT_CHALLENGE_EXERCISE = 'Supino';

export const MAPS: { id: MapId; name: string; icon: string; /** Nome com preposição: "no Castelo". */ at: string }[] = [
  { id: 'castelo', name: 'Castelo', icon: '🏰', at: 'no Castelo' },
  { id: 'praia', name: 'Praia', icon: '🏖️', at: 'na Praia' },
  { id: 'floresta', name: 'Floresta', icon: '🌲', at: 'na Floresta' },
  { id: 'academia', name: 'Academia', icon: '🏋️', at: 'na Academia' },
];

export const mapById = (id: MapId) => MAPS.find((m) => m.id === id) ?? MAPS[0];
