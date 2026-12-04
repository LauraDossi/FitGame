import type { MissionType } from '../types';

/* Missões diárias. */

/** Missão fixa: todo jogador tem que concluir um treino por dia. */
export const WORKOUT_MISSION = { id: 'workout', icon: '⚔️', title: 'Guerreiro do dia', unit: 'treino', goal: 1, xp: 50, coins: 30 } as const;

/**
 * Tipos de missão diária que o jogador pode criar, cada um com sua meta.
 * A recompensa cresce com a meta (refXp na meta de referência), entre 20 e 300 XP.
 */
export const MISSION_TYPES: Record<
  MissionType,
  { icon: string; title: string; verb: string; unit: string; min: number; max: number; step: number; refGoal: number; refXp: number }
> = {
  volume: { icon: '🏋️‍♂️', title: 'Mestre das cargas', verb: 'Levantar', unit: 'kg', min: 500, max: 50000, step: 500, refGoal: 2000, refXp: 150 },
  steps: { icon: '🏃‍♂️', title: 'Maratona', verb: 'Caminhar', unit: 'passos', min: 1000, max: 40000, step: 1000, refGoal: 8000, refXp: 100 },
  sets: { icon: '💪', title: 'Séries em série', verb: 'Completar', unit: 'séries', min: 3, max: 60, step: 1, refGoal: 15, refXp: 120 },
  minutes: { icon: '⏱️', title: 'Tempo de treino', verb: 'Treinar', unit: 'min', min: 10, max: 240, step: 5, refGoal: 45, refXp: 120 },
};
