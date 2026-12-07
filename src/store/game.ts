/* ==========================================================================
   MATCHAT — LOCAL STORE (IndexedDB via idb)
   Lightweight wrapper for profile, stats, history, chat, matchmaking
   No external dependencies — uses native IndexedDB with Promise API
   ========================================================================== */

// Type definitions
export interface GuestProfile {
  id: string;                 // UUID v4
  nickname: string;           // User chosen (required)
  avatarId: string;           // From AVATARS array
  createdAt: number;          // Timestamp
  updatedAt: number;
  theme?: 'light' | 'dark' | 'system';
  soundEnabled?: boolean;
  vibrationEnabled?: boolean;
}

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;      // Consecutive wins
  bestStreak: number;
  totalXP: number;
  level: number;
  xpToNextLevel: number;
  categoryStats: Record<string, CategoryStat>;
  lastPlayedAt?: number;
}

export interface CategoryStat {
  played: number;
  won: number;
  lost: number;
  bestScore: number;
  avgScore: number;
}

export interface GameHistoryEntry {
  id: string;
  gameId: string;
  category: string;
  mode: 'solo' | 'versus' | 'tournament';
  score: number;
  maxScore: number;
  correctAnswers: number;
  totalQuestions: number;
  rank?: number;              // 1 = won, 2 = lost, etc.
  opponent?: { nickname: string; avatarId: string };
  duration: number;           // ms
  xpEarned: number;
  playedAt: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;             // 'self' or opponent id
  nickname: string;
  avatarId: string;
  content: string;
  type: 'text' | 'system' | 'emoji' | 'result';
  createdAt: number;
}

export interface ChatRoom {
  id: string;
  name: string;
  type: 'lobby' | 'game' | 'dm';
  participants: string[];     // user ids
  messages: ChatMessage[];
  updatedAt: number;
  unreadCount?: number;
}

export interface MatchmakingState {
  status: 'idle' | 'searching' | 'found' | 'cancelled';
  category?: string;
  startedAt?: number;
  matchedUserId?: string;
  gameId?: string;
}

export interface PendingAction {
  id: string;
  type: 'submit_score' | 'send_message' | 'join_room';
  payload: unknown;
  createdAt: number;
  retries: number;
}

/* --------------------------------------------------------------------------
   DATABASE SCHEMA & INITIALIZATION
   ----------------------------------------------------------------------- */
const DB_NAME = 'matchat-db';
const DB_VERSION = 2;

const STORES = {
  profile: 'profile',
  stats: 'stats',
  history: 'history',
  chatRooms: 'chatRooms',
  matchmaking: 'matchmaking',
  pendingActions: 'pendingActions',
  settings: 'settings'
} as const;

type StoreName = typeof STORES[keyof typeof STORES];



/* --------------------------------------------------------------------------
   IDB WRAPPER (Promise-based, no external deps)
   ----------------------------------------------------------------------- */
class IDBStore {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<IDBDatabase> | null = null;

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Profile store (single record, key = 'id')
        if (!db.objectStoreNames.contains(STORES.profile)) {
          db.createObjectStore(STORES.profile, { keyPath: 'id' });
        }

        // Stats store (single record, key = 'current')
        if (!db.objectStoreNames.contains(STORES.stats)) {
          db.createObjectStore(STORES.stats, { keyPath: 'id' });
        }

        // History store (indexed by playedAt for sorting)
        if (!db.objectStoreNames.contains(STORES.history)) {
          const store = db.createObjectStore(STORES.history, { keyPath: 'id' });
          store.createIndex('by_category', 'category');
          store.createIndex('by_playedAt', 'playedAt');
          store.createIndex('by_gameId', 'gameId');
        }

        // Chat rooms store
        if (!db.objectStoreNames.contains(STORES.chatRooms)) {
          const store = db.createObjectStore(STORES.chatRooms, { keyPath: 'id' });
          store.createIndex('by_type', 'type');
          store.createIndex('by_updatedAt', 'updatedAt');
        }

        // Matchmaking store (single record, key = 'current')
        if (!db.objectStoreNames.contains(STORES.matchmaking)) {
          db.createObjectStore(STORES.matchmaking);
        }

        // Pending actions (for offline sync later)
        if (!db.objectStoreNames.contains(STORES.pendingActions)) {
          const store = db.createObjectStore(STORES.pendingActions, { keyPath: 'id' });
          store.createIndex('by_type', 'type');
          store.createIndex('by_createdAt', 'createdAt');
        }

        // Settings store
        if (!db.objectStoreNames.contains(STORES.settings)) {
          db.createObjectStore(STORES.settings, { keyPath: 'key' });
        }
      };
    });

    return this.initPromise;
  }

  private async getStore(name: StoreName, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    const db = await this.init();
    return db.transaction(name, mode).objectStore(name);
  }

  // Generic CRUD
  async get<T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> {
    const objectStore = await this.getStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll<T>(store: StoreName): Promise<T[]> {
    const objectStore = await this.getStore(store);
    return new Promise((resolve, reject) => {
      const request = objectStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllFromIndex<T>(store: StoreName, indexName: string, key: IDBValidKey | IDBKeyRange): Promise<T[]> {
    const objectStore = await this.getStore(store);
    const index = objectStore.index(indexName);
    return new Promise((resolve, reject) => {
      const request = index.getAll(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async put<T>(store: StoreName, value: T): Promise<void> {
    const objectStore = await this.getStore(store, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = objectStore.put(value);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async delete(store: StoreName, key: IDBValidKey): Promise<void> {
    const objectStore = await this.getStore(store, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = objectStore.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear(store: StoreName): Promise<void> {
    const objectStore = await this.getStore(store, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = objectStore.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Specific methods for each store
  // PROFILE
  async getProfile(): Promise<GuestProfile | undefined> {
    const profiles = await this.getAll<GuestProfile>(STORES.profile);
    return profiles.reduce<GuestProfile | undefined>((latest, profile) => (
      !latest || profile.updatedAt > latest.updatedAt ? profile : latest
    ), undefined);
  }

  async setProfile(profile: GuestProfile): Promise<void> {
    // Ensure id is always present for keyPath: 'id'
    const profileWithId = {
      ...profile,
      id: profile.id ?? crypto.randomUUID(),
      updatedAt: Date.now()
    };
    return this.put(STORES.profile, profileWithId);
  }

  // STATS
  async getStats(): Promise<GameStats | undefined> {
    return this.get<GameStats>(STORES.stats, 'current');
  }

  async setStats(stats: GameStats & { id?: string }): Promise<void> {
    const statsWithId = { ...stats, id: stats.id ?? 'current' };
    return this.put(STORES.stats, statsWithId);
  }

  // HISTORY
  async addHistory(entry: GameHistoryEntry): Promise<void> {
    return this.put(STORES.history, entry);
  }

  async getHistory(limit = 50): Promise<GameHistoryEntry[]> {
    const all = await this.getAll<GameHistoryEntry>(STORES.history);
    return all
      .sort((a, b) => b.playedAt - a.playedAt)
      .slice(0, limit);
  }

  async getHistoryByCategory(category: string, limit = 20): Promise<GameHistoryEntry[]> {
    const all = await this.getAllFromIndex<GameHistoryEntry>(STORES.history, 'by_category', category);
    return all
      .sort((a, b) => b.playedAt - a.playedAt)
      .slice(0, limit);
  }

  // CHAT ROOMS
  async getChatRoom(id: string): Promise<ChatRoom | undefined> {
    return this.get<ChatRoom>(STORES.chatRooms, id);
  }

  async getChatRooms(): Promise<ChatRoom[]> {
    return this.getAll<ChatRoom>(STORES.chatRooms);
  }

  async getChatRoomsByType(type: ChatRoom['type']): Promise<ChatRoom[]> {
    return this.getAllFromIndex<ChatRoom>(STORES.chatRooms, 'by_type', type);
  }

  async upsertChatRoom(room: ChatRoom): Promise<void> {
    return this.put(STORES.chatRooms, { ...room, updatedAt: Date.now() });
  }

  async addMessage(roomId: string, message: ChatMessage): Promise<void> {
    const room = await this.getChatRoom(roomId);
    if (room) {
      room.messages.push(message);
      room.updatedAt = Date.now();
      if (message.userId !== 'self') {
        room.unreadCount = (room.unreadCount || 0) + 1;
      }
      await this.upsertChatRoom(room);
    }
  }

  async markRoomRead(roomId: string): Promise<void> {
    const room = await this.getChatRoom(roomId);
    if (room) {
      room.unreadCount = 0;
      await this.upsertChatRoom(room);
    }
  }

  async createDmRoom(otherUserId: string, otherNickname: string, _otherAvatarId: string): Promise<ChatRoom> {
    const roomId = `dm-${[this.getCurrentUserId(), otherUserId].sort().join('-')}`;
    let room = await this.getChatRoom(roomId);

    if (!room) {
      const currentProfile = await this.getProfile();
      room = {
        id: roomId,
        name: otherNickname,
        type: 'dm',
        participants: [currentProfile?.id || '', otherUserId],
        messages: [],
        updatedAt: Date.now(),
        unreadCount: 0
      };
      await this.upsertChatRoom(room);
    }
    return room;
  }

  // MATCHMAKING
  async getMatchmaking(): Promise<MatchmakingState | undefined> {
    return this.get<MatchmakingState>(STORES.matchmaking, 'current');
  }

  async setMatchmaking(state: MatchmakingState): Promise<void> {
    return this.put(STORES.matchmaking, state);
  }

  async clearMatchmaking(): Promise<void> {
    return this.delete(STORES.matchmaking, 'current');
  }

  // PENDING ACTIONS (for future sync)
  async addPendingAction(action: Omit<PendingAction, 'id' | 'createdAt' | 'retries'>): Promise<void> {
    const fullAction: PendingAction = {
      ...action,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      retries: 0
    };
    return this.put(STORES.pendingActions, fullAction);
  }

  async getPendingActions(): Promise<PendingAction[]> {
    return this.getAll<PendingAction>(STORES.pendingActions);
  }

  async removePendingAction(id: string): Promise<void> {
    return this.delete(STORES.pendingActions, id);
  }

  async incrementPendingRetries(id: string): Promise<void> {
    const action = await this.get<PendingAction>(STORES.pendingActions, id);
    if (action) {
      action.retries++;
      await this.put(STORES.pendingActions, action);
    }
  }

  // SETTINGS
  async getSetting<T>(key: string): Promise<T | undefined> {
    const record = await this.get<{ key: string; value: T }>(STORES.settings, key);
    return record?.value;
  }

  async setSetting(key: string, value: unknown): Promise<void> {
    return this.put(STORES.settings, { key, value });
  }

  // UTILITY
  private getCurrentUserId(): string {
    // This will be called after profile exists
    return 'unknown';
  }

  async clearAll(): Promise<void> {
    await Promise.all(
      Object.values(STORES).map(s => this.clear(s))
    );
  }
}

/* --------------------------------------------------------------------------
   SINGLETON INSTANCE & HIGH-LEVEL API
   ----------------------------------------------------------------------- */
export const db = new IDBStore();

/* --------------------------------------------------------------------------
   HIGH-LEVEL HELPERS
   ----------------------------------------------------------------------- */

// Generate UUID v4
export function generateId(): string {
  return crypto.randomUUID();
}

// Default stats
export const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalXP: 0,
  level: 1,
  xpToNextLevel: 100,
  categoryStats: {}
};

// Calculate level from XP
export function calculateLevel(xp: number): { level: number; xpToNext: number } {
  // Exponential curve: level n requires n * 100 XP (roughly)
  let level = 1;
  let required = 100;
  let _total = 0;

  while (_total + required <= xp) {
    _total += required;
    level++;
    required = Math.floor(required * 1.5); // Increases each level
  }

  return {
    level,
    xpToNext: _total + required - xp
  };
}

// Update stats after a game
export async function updateStatsAfterGame(
  category: string,
  won: boolean,
  score: number,
  _maxScore: number,
  _correctAnswers: number,
  _totalQuestions: number,
  xpEarned: number
): Promise<GameStats> {
  let stats = await db.getStats() || DEFAULT_STATS;

  stats.gamesPlayed++;
  if (won) {
    stats.wins++;
    stats.currentStreak++;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
  } else {
    stats.losses++;
    stats.currentStreak = 0;
  }

  stats.totalXP += xpEarned;
  const { level, xpToNext } = calculateLevel(stats.totalXP);
  stats.level = level;
  stats.xpToNextLevel = xpToNext;
  stats.lastPlayedAt = Date.now();

  // Category stats
  if (!stats.categoryStats[category]) {
    stats.categoryStats[category] = { played: 0, won: 0, lost: 0, bestScore: 0, avgScore: 0 };
  }
  const cat = stats.categoryStats[category];
  cat.played++;
  if (won) cat.won++; else cat.lost++;
  cat.bestScore = Math.max(cat.bestScore, score);
  cat.avgScore = Math.round(((cat.avgScore * (cat.played - 1)) + score) / cat.played);

  await db.setStats(stats);
  return stats;
}

// Add game to history
export async function addGameToHistory(data: Omit<GameHistoryEntry, 'id'>): Promise<GameHistoryEntry> {
  const entry: GameHistoryEntry = {
    ...data,
    id: generateId()
  };
  await db.addHistory(entry);
  return entry;
}

// Initialize guest profile (called from AvatarPicker on submit)
export async function initializeGuestProfile(nickname: string, avatarId: string): Promise<GuestProfile> {
  const existing = await db.getProfile();
  if (existing) return existing;

  const profile: GuestProfile = {
    id: generateId(),
    nickname,
    avatarId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    theme: 'system',
    soundEnabled: true,
    vibrationEnabled: true
  };

  await db.setProfile(profile);
  await db.setStats(DEFAULT_STATS);

  // Create default lobby chat room
  await db.upsertChatRoom({
    id: 'lobby',
    name: 'Genel Lobi',
    type: 'lobby',
    participants: [profile.id],
    messages: [],
    updatedAt: Date.now(),
    unreadCount: 0
  });

  return profile;
}

// Get or create profile (for app initialization)
export async function ensureProfile(): Promise<GuestProfile | null> {
  const profile = await db.getProfile();
  return profile ?? null;
}

// Update profile partial
export async function updateProfile(updates: Partial<GuestProfile>): Promise<GuestProfile | null> {
  const profile = await db.getProfile();
  if (!profile) return null;

  const updated = { ...profile, ...updates, updatedAt: Date.now() };
  await db.setProfile(updated);
  return updated;
}

// XP rewards
export const XP_REWARDS = {
  BASE_PLAY: 10,
  PER_CORRECT: 5,
  WIN_BONUS: 20,
  STREAK_BONUS: (streak: number) => Math.min(streak * 2, 50),
  PERFECT_BONUS: 30,
  FIRST_DAILY: 50
} as const;

export function calculateXPEarned(
  correct: number,
  total: number,
  won: boolean,
  streak: number,
  isPerfect: boolean,
  isFirstDaily: boolean
): number {
  let xp = XP_REWARDS.BASE_PLAY;
  xp += correct * XP_REWARDS.PER_CORRECT;
  if (won) xp += XP_REWARDS.WIN_BONUS;
  xp += XP_REWARDS.STREAK_BONUS(streak);
  if (isPerfect) xp += XP_REWARDS.PERFECT_BONUS;
  if (isFirstDaily) xp += XP_REWARDS.FIRST_DAILY;
  return xp;
}

/* --------------------------------------------------------------------------
   CATEGORIES CONFIG
   ----------------------------------------------------------------------- */
export interface CategoryConfig {
  id: string;
  name: string;
  icon: string;           // SVG path or emoji
  color: string;          // CSS var name
  description: string;
  questionCount: number;  // Per game
  timePerQuestion: number; // seconds
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'history',
    name: 'Tarih',
    icon: '🏛️',
    color: 'var(--color-cat-history)',
    description: 'Tarihsel olaylar, çağlar, krallar ve medeniyetler',
    questionCount: 5,
    timePerQuestion: 15
  },
  {
    id: 'football',
    name: 'Futbol',
    icon: '⚽',
    color: 'var(--color-cat-football)',
    description: 'Tarih, takımlar, oyuncular, kupalar ve rekorlar',
    questionCount: 5,
    timePerQuestion: 15
  },
  {
    id: 'science',
    name: 'Bilim',
    icon: '🔬',
    color: 'var(--color-cat-science)',
    description: 'Fizik, kimya, biyoloji, astronomi ve teknoloji',
    questionCount: 5,
    timePerQuestion: 15
  },
  {
    id: 'general',
    name: 'Genel Kültür',
    icon: '🧠',
    color: 'var(--color-cat-general)',
    description: 'Her alandan karışık bilgi yarışması',
    questionCount: 5,
    timePerQuestion: 15
  },
  {
    id: 'popculture',
    name: 'Pop Kültür',
    icon: '🎬',
    color: 'var(--color-cat-popculture)',
    description: 'Film, dizi, müzik, sanatın ve ünlüler',
    questionCount: 5,
    timePerQuestion: 15
  },
  {
    id: 'random',
    name: 'Rastgele',
    icon: '🎲',
    color: 'var(--color-cat-random)',
    description: 'Tüm kategorilerden rasgele sorular',
    questionCount: 5,
    timePerQuestion: 15
  }
];

export function getCategory(id: string): CategoryConfig | undefined {
  return CATEGORIES.find(c => c.id === id);
}

/* --------------------------------------------------------------------------
   QUESTION TYPES (for future question bank)
   ----------------------------------------------------------------------- */
export interface Question {
  id: string;
  category: string;
  text: string;
  options: string[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

// Placeholder - will be replaced with real question bank
export function getRandomQuestions(category: string, count: number): Question[] {
  // TODO: Implement real question bank
  // For now, return mock questions
  const mockQuestions: Record<string, Question[]> = {
    history: [
      { id: 'h1', category: 'history', text: 'Osmanlı Devleti hangi yıl kurulmuştur?', options: ['1299', '1300', '1281', '1326'], correctIndex: 0, difficulty: 'easy' },
      { id: 'h2', category: 'history', text: 'İstanbul\'un fethedilmesi hangi yıl gerçekleşmiştir?', options: ['1453', '1451', '1455', '1449'], correctIndex: 0, difficulty: 'easy' },
      { id: 'h3', category: 'history', text: 'Türkiye Cumhuriyeti\'nin ilan tarihi?', options: ['29 Ekim 1923', '23 Nisan 1920', '19 Mayıs 1919', '30 Ağustos 1922'], correctIndex: 0, difficulty: 'easy' },
      { id: 'h4', category: 'history', text: 'Hangi savaş "Kurtuluş Savaşı" olarak anılır?', options: ['Türk Kurtuluş Savaşı', 'Balkan Savaşları', 'I. Dünya Savaşı', 'Çanakkale Savaşı'], correctIndex: 0, difficulty: 'easy' },
      { id: 'h5', category: 'history', text: 'Atatürk\'ün doğum yeri neresidir?', options: ['Selanik', 'İstanbul', 'Ankara', 'İzmir'], correctIndex: 0, difficulty: 'easy' }
    ],
    football: [
      { id: 'f1', category: 'football', text: 'Dünya Kupası en çok kazanan takım?', options: ['Brezilya', 'Almanya', 'İtalya', 'Arjantin'], correctIndex: 0, difficulty: 'easy' },
      { id: 'f2', category: 'football', text: 'Lionel Messi hangi takımdan efsane sayılır?', options: ['Barselona', 'Real Madrid', 'PSG', 'Inter Miami'], correctIndex: 0, difficulty: 'easy' },
      { id: 'f3', category: 'football', text: 'Champions League en çok kazanan kulüp?', options: ['Real Madrid', 'Milan', 'Liverpool', 'Bayern'], correctIndex: 0, difficulty: 'easy' },
      { id: 'f4', category: 'football', text: 'Türkiye Süper Lig\'de en çok şampiyon olan takım?', options: ['Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor'], correctIndex: 0, difficulty: 'easy' },
      { id: 'f5', category: 'football', text: 'Ballon d\'Or en çok kazanan oyuncu?', options: ['Lionel Messi', 'Cristiano Ronaldo', 'Johan Cruyff', 'Michel Platini'], correctIndex: 0, difficulty: 'easy' }
    ],
    science: [
      { id: 's1', category: 'science', text: 'Su formülü nedir?', options: ['H2O', 'CO2', 'O2', 'NaCl'], correctIndex: 0, difficulty: 'easy' },
      { id: 's2', category: 'science', text: 'Dünya\'nın en yakın yıldızı?', options: ['Güneş', 'Proxima Centauri', 'Sirius', 'Alpha Centauri'], correctIndex: 0, difficulty: 'easy' },
      { id: 's3', category: 'science', text: 'İnsan vücudundaki en büyük organ?', options: ['Cilt', 'Karaciğer', 'Beyin', 'Akciğer'], correctIndex: 0, difficulty: 'easy' },
      { id: 's4', category: 'science', text: 'Hangi element sembolü "Au"dur?', options: ['Altın', 'Gümüş', 'Bakır', 'Demir'], correctIndex: 0, difficulty: 'easy' },
      { id: 's5', category: 'science', text: 'Işık hızı saniyede kaç km?', options: ['300.000', '150.000', '450.000', '600.000'], correctIndex: 0, difficulty: 'medium' }
    ],
    general: [
      { id: 'g1', category: 'general', text: 'Dünyanın en büyük okyanusu?', options: ['Pasifik', 'Atlas', 'Hint', 'Arktik'], correctIndex: 0, difficulty: 'easy' },
      { id: 'g2', category: 'general', text: 'Japonya\'nın başkenti?', options: ['Tokyo', 'Osaka', 'Kyoto', 'Hiroshima'], correctIndex: 0, difficulty: 'easy' },
      { id: 'g3', category: 'general', text: 'Kaç tane kıta vardır?', options: ['7', '6', '5', '8'], correctIndex: 0, difficulty: 'easy' },
      { id: 'g4', category: 'general', text: 'Dünyanın en uzun nehri?', options: ['Nil', 'Amazon', 'Yangtze', 'Mississippi'], correctIndex: 0, difficulty: 'easy' },
      { id: 'g5', category: 'general', text: 'En çok nüfuslu ülke?', options: ['Hindistan', 'Çin', 'ABD', 'Endonezya'], correctIndex: 0, difficulty: 'easy' }
    ],
    popculture: [
      { id: 'p1', category: 'popculture', text: '"Game of Thrones" dizisinde kalkan sembolü hangi ailenindir?', options: ['Stark', 'Lannister', 'Targaryen', 'Baratheon'], correctIndex: 0, difficulty: 'easy' },
      { id: 'p2', category: 'popculture', text: 'Harry Potter\'in okulu?', options: ['Hogwarts', 'Beauxbatons', 'Durmstrang', 'Ilvermorny'], correctIndex: 0, difficulty: 'easy' },
      { id: 'p3', category: 'popculture', text: '"Thriller" albümü kime aittir?', options: ['Michael Jackson', 'Prince', 'Madonna', 'Whitney Houston'], correctIndex: 0, difficulty: 'easy' },
      { id: 'p4', category: 'popculture', text: 'Marvel\'de Demir Adam\'ın gerçek adı?', options: ['Tony Stark', 'Steve Rogers', 'Bruce Banner', 'Thor Odinson'], correctIndex: 0, difficulty: 'easy' },
      { id: 'p5', category: 'popculture', text: 'Oscar\'ı en çok kazanan film?', options: ['Ben-Hur / Titanic / Yürek Çığlığı (11)', 'Yüzüklerin Efendisi', 'Titanik', 'Ben-Hur'], correctIndex: 0, difficulty: 'medium' }
    ],
    random: []
  };

  const pool = category === 'random'
    ? Object.values(mockQuestions).flat()
    : (mockQuestions[category] || []);

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}