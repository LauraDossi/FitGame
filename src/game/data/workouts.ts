import type { Routine } from '../types';

/* Rotinas de exemplo e exercícios sugeridos. */

/** Rotinas de exemplo: só a conta de teste começa com elas. */
export const DEFAULT_ROUTINES: Routine[] = [
  {
    id: 'push',
    name: 'Push · Peito, ombro e tríceps',
    exs: [
      { name: 'Supino reto com barra', sets: 4, kg: 60, reps: 10 },
      { name: 'Supino inclinado com halteres', sets: 3, kg: 22, reps: 10 },
      { name: 'Desenvolvimento com halteres', sets: 3, kg: 18, reps: 10 },
      { name: 'Tríceps corda no pulley', sets: 3, kg: 30, reps: 12 },
    ],
  },
  {
    id: 'pull',
    name: 'Pull · Costas e bíceps',
    exs: [
      { name: 'Puxada na frente', sets: 4, kg: 50, reps: 10 },
      { name: 'Remada curvada', sets: 3, kg: 50, reps: 10 },
      { name: 'Rosca direta', sets: 3, kg: 25, reps: 12 },
      { name: 'Face pull', sets: 3, kg: 20, reps: 15 },
    ],
  },
  {
    id: 'legs',
    name: 'Pernas',
    exs: [
      { name: 'Agachamento livre', sets: 4, kg: 60, reps: 8 },
      { name: 'Leg press', sets: 4, kg: 140, reps: 10 },
      { name: 'Cadeira extensora', sets: 3, kg: 40, reps: 12 },
      { name: 'Mesa flexora', sets: 3, kg: 35, reps: 12 },
    ],
  },
  {
    id: 'full',
    name: 'Full body',
    exs: [
      { name: 'Agachamento livre', sets: 3, kg: 50, reps: 10 },
      { name: 'Supino reto com barra', sets: 3, kg: 50, reps: 10 },
      { name: 'Remada curvada', sets: 3, kg: 40, reps: 10 },
      { name: 'Desenvolvimento com halteres', sets: 3, kg: 14, reps: 10 },
    ],
  },
];

export const EXERCISES = [
  'Supino reto com barra',
  'Supino inclinado com halteres',
  'Crucifixo',
  'Desenvolvimento com halteres',
  'Elevação lateral',
  'Puxada na frente',
  'Remada curvada',
  'Rosca direta',
  'Tríceps corda no pulley',
  'Agachamento livre',
  'Leg press',
  'Cadeira extensora',
  'Mesa flexora',
  'Levantamento terra',
];
