import { api } from './api';

export const FALLBACK_ROUTINES = [
  {
    _id: 'routine-morning-1',
    title: 'Morning Radiance & Defense',
    timeOfDay: 'morning',
    isActive: true,
    streakDays: 4,
    lastCompletedDate: '2026-11-02',
    steps: [
      {
        stepNumber: 1,
        title: 'Gentle Cleanser',
        category: 'cleanser',
        productName: 'pH 5.5 Hydrating Gel Cleanser',
        instructions: 'Massage gently on damp skin for 30 seconds, rinse with lukewarm water.',
        isCompleted: true,
      },
      {
        stepNumber: 2,
        title: 'Vitamin C Serum',
        category: 'vitamin_c',
        productName: '15% L-Ascorbic Brightening Serum',
        instructions: 'Press 3-4 drops into face and neck for antioxidant radiance.',
        isCompleted: true,
      },
      {
        stepNumber: 3,
        title: 'Barrier Moisturizer',
        category: 'moisturizer',
        productName: 'Ceramide & Hyaluronic Cream',
        instructions: 'Lock in hydration with a pea-sized layer over damp skin.',
        isCompleted: false,
      },
      {
        stepNumber: 4,
        title: 'Broad-Spectrum Sunscreen',
        category: 'sunscreen',
        productName: 'Invisible Fluid SPF 50+ PA++++',
        instructions: 'Apply two finger-lengths 15 minutes before sun exposure.',
        isCompleted: false,
      },
    ],
  },
  {
    _id: 'routine-evening-1',
    title: 'Nocturnal Cellular Recovery',
    timeOfDay: 'evening',
    isActive: true,
    streakDays: 3,
    lastCompletedDate: null,
    steps: [
      {
        stepNumber: 1,
        title: 'Double Cleanser',
        category: 'double_cleanser',
        productName: 'Oil-to-Milk + Foam Duo',
        instructions: 'Dissolve sunscreen and sebum, then follow with gentle foam.',
        isCompleted: false,
      },
      {
        stepNumber: 2,
        title: 'Repair Serum',
        category: 'serum',
        productName: 'Niacinamide & Peptide Recovery Drops',
        instructions: 'Smooth 3 drops evenly to calm inflammation and refine pores.',
        isCompleted: false,
      },
      {
        stepNumber: 3,
        title: 'Firming Eye Cream',
        category: 'eye_cream',
        productName: 'Caffeine & Peptide Eye Elixir',
        instructions: 'Tap gently along the orbital bone using your ring finger.',
        isCompleted: false,
      },
      {
        stepNumber: 4,
        title: 'Rich Night Cream',
        category: 'night_cream',
        productName: 'Overnight Cellular Barrier Balm',
        instructions: 'Seal in active serums for deep overnight skin recovery.',
        isCompleted: false,
      },
    ],
  },
];

export const routineService = {
  getRoutines: async () => {
    try {
      const response = await api.get('/routines');
      if (response.data && response.data.length > 0) {
        return response.data;
      }
    } catch {
      // Local fallback
    }
    return FALLBACK_ROUTINES;
  },

  toggleStep: async (routineId, stepNumber) => {
    try {
      const response = await api.patch(`/routines/${routineId}/steps/${stepNumber}/toggle`);
      if (response.data) return response.data;
    } catch {
      // Local toggle
    }

    const r = FALLBACK_ROUTINES.find((item) => item._id === routineId);
    if (r) {
      const s = r.steps.find((step) => step.stepNumber === stepNumber);
      if (s) {
        s.isCompleted = !s.isCompleted;
      }
    }
    return r;
  },

  createRoutine: async (data) => {
    const res = await api.post('/routines', data);
    return res.data;
  },

  updateRoutine: async (id, data) => {
    const res = await api.put(`/routines/${id}`, data);
    return res.data;
  },

  deleteRoutine: async (id) => {
    const res = await api.delete(`/routines/${id}`);
    return res.data;
  },

  completeRoutine: async (id, data = {}) => {
    const res = await api.post(`/routines/${id}/complete`, data);
    return res.data;
  },

  getHistory: async () => {
    try {
      const res = await api.get('/routines/history');
      return res.data || [];
    } catch {
      return [];
    }
  },

  getStatistics: async () => {
    try {
      const res = await api.get('/routines/statistics');
      return res.data || null;
    } catch {
      return null;
    }
  },
};

export default routineService;
