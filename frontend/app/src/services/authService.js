import { storage } from '@/utils/storage';

const DUMMY_USER_KEY = 'bellezza_dummy_user';

function formatNameFromEmail(email = '') {
  const local = email.split('@')[0] || 'Bellezza';
  return local
    .replace(/[._-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Bellezza Member';
}

function buildDummyUser({ name, email }) {
  const cleanEmail = (email || 'vishwa@bellezza.app').trim().toLowerCase();
  const displayName = (name || formatNameFromEmail(cleanEmail)).trim();

  return {
    _id: 'dummy-user-001',
    id: 'dummy-user-001',
    name: displayName,
    email: cleanEmail,
    preferredCity: 'mumbai',
    morningReminder: true,
    eveningReminder: true,
    savedProducts: [],
    savedIngredients: [],
    skinProfile: {
      skinType: 'Normal',
      sensitivityLevel: 'Low',
      skincareGoals: ['Clear & Glowing', 'Barrier Hydration'],
      skinConcerns: ['Dullness'],
      assessmentCompleted: false,
    },
  };
}

export const authService = {
  /**
   * Dummy registration — creates local user session without network request
   */
  register: async (name, email, _password) => {
    const user = buildDummyUser({ name, email });
    const token = `dummy-token-${Date.now()}`;
    await storage.set(DUMMY_USER_KEY, JSON.stringify(user));
    return { user, token };
  },

  /**
   * Dummy login — accepts any valid email and password locally without network request
   */
  login: async (email, _password) => {
    let existing = null;
    try {
      const raw = await storage.get(DUMMY_USER_KEY);
      if (raw) existing = JSON.parse(raw);
    } catch {}

    const cleanEmail = (email || '').trim().toLowerCase();
    const user =
      existing && existing.email === cleanEmail
        ? existing
        : buildDummyUser({ email: cleanEmail });

    const token = `dummy-token-${Date.now()}`;
    await storage.set(DUMMY_USER_KEY, JSON.stringify(user));
    return { user, token };
  },

  /**
   * Restore dummy user profile locally
   */
  getProfile: async () => {
    try {
      const raw = await storage.get(DUMMY_USER_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return buildDummyUser({});
  },

  /**
   * Local dummy logout
   */
  logout: async () => {
    return { success: true };
  },
};

export default authService;
