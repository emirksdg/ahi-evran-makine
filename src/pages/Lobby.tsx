/* ==========================================================================
   MATCHAT — LOBBY PAGE (Bento Grid + Glassmorphism)
   Category cards, Quick Match, Mini Leaderboard, Live Activity
   ========================================================================== */

import { CATEGORIES, getCategory } from '../store/game';
import { db } from '../store/game';
import '../design-tokens.css';
import { generateAvatar } from '../avatar-engine';
import { toAppPath } from '../lib/routes';

// Styles injected once
const styleId = 'lobby-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    /* ==========================================================================
       LOBBY PAGE
       ========================================================================== */
    .lobby-page {
      display: flex;
      flex-direction: column;
      gap: var(--space-8);
    }

    /* --- Hero Section --- */
    .lobby-hero {
      text-align: center;
      padding: var(--space-4) 0;
    }
    .lobby-hero-title {
      font-family: var(--font-display);
      font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl));
      font-weight: 800;
      line-height: 1.1;
      margin-bottom: var(--space-3);
      background: linear-gradient(135deg, var(--fg-primary), var(--accent-amber));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .lobby-hero-subtitle {
      font-size: var(--text-lg);
      color: var(--fg-secondary);
      max-width: 600px;
      margin: 0 auto;
      line-height: 1.6;
    }

    /* --- Quick Match Button --- */
    .quick-match-section {
      text-align: center;
    }
    .quick-match-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4) var(--space-8);
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 700;
      color: var(--fg-inverse);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      border-radius: var(--radius-2xl);
      border: none;
      cursor: pointer;
      box-shadow: var(--shadow-glow-cyan), var(--shadow-lg);
      transition: all var(--duration-slow) var(--ease-spring);
      animation: pulseGlow 4s infinite;
    }
    @keyframes pulseGlow {
      0%, 100% { box-shadow: var(--shadow-glow-cyan), var(--shadow-lg); }
      50% { box-shadow: var(--shadow-glow-cyan), var(--shadow-xl), 0 0 40px rgba(14, 165, 196, 0.2); }
    }
    .quick-match-btn:hover {
      transform: translateY(-3px) scale(1.02);
      box-shadow: var(--shadow-glow-cyan), var(--shadow-xl), 0 0 50px rgba(14, 165, 196, 0.25);
    }
    .quick-match-btn:active {
      transform: translateY(-1px) scale(0.98);
    }
    .quick-match-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
      animation: none;
    }
    .quick-match-btn svg { width: 28px; height: 28px; flex-shrink: 0; }
    .quick-match-btn .btn-loader { display: none; }
    .quick-match-btn.loading .btn-text { display: none; }
    .quick-match-btn.loading .btn-loader { display: block; animation: spin 1s linear infinite; }

    /* --- Categories Bento Grid --- */
    .categories-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--space-3);
    }
    .section-title {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      font-weight: 700;
      color: var(--fg-primary);
    }
    .section-subtitle {
      font-size: var(--text-sm);
      color: var(--fg-muted);
    }

    .categories-bento {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-3);
      grid-auto-rows: 140px;
      grid-auto-flow: dense;
    }
    @media (min-width: 640px) { .categories-bento { grid-template-columns: repeat(3, 1fr); } }
    @media (min-width: 1024px) { .categories-bento { grid-template-columns: repeat(6, 1fr); } }

    .category-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-3);
      border-radius: var(--radius-xl);
      background: var(--bg-card);
      border: 1px solid var(--border-default);
      cursor: pointer;
      transition: all var(--duration-slow) var(--ease-spring);
      text-align: center;
      overflow: hidden;
    }
    .category-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, var(--cat-color), transparent);
      opacity: 0;
      transition: opacity var(--duration-base) var(--ease-out);
      pointer-events: none;
    }
    .category-card:hover {
      transform: translateY(-4px);
      border-color: var(--cat-color);
      box-shadow: var(--shadow-xl), 0 0 0 1px var(--cat-color);
    }
    .category-card:hover::before { opacity: 0.08; }
    .category-card:active { transform: translateY(-2px) scale(0.98); }
    .category-card:focus-visible {
      outline: 3px solid var(--cat-color);
      outline-offset: 3px;
    }

    .category-icon {
      font-size: clamp(2.5rem, 5vw, 3.5rem);
      line-height: 1;
      filter: drop-shadow(0 4px 12px color-mix(in srgb, var(--cat-color) 30%, transparent));
      transition: transform var(--duration-slow) var(--ease-spring);
    }
    .category-card:hover .category-icon { transform: scale(1.15) rotate(3deg); }

    .category-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    .category-name {
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 700;
      color: var(--fg-primary);
    }
    .category-desc {
      font-size: var(--text-xs);
      color: var(--fg-muted);
      white-space: nowrap;
    }

    .category-stats {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--text-xs);
      font-family: var(--font-mono);
      color: var(--fg-muted);
    }
    .category-stats svg { width: 14px; height: 14px; }

    /* --- Mini Leaderboard --- */
    .leaderboard-section {
      background: var(--bg-card);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-2xl);
      overflow: hidden;
    }
    .leaderboard-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4) var(--space-5);
      border-bottom: 1px solid var(--border-default);
      flex-wrap: wrap;
      gap: var(--space-3);
    }
    .leaderboard-title {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 700;
      color: var(--fg-primary);
    }
    .leaderboard-title svg { width: 24px; height: 24px; color: var(--accent-amber); }
    .leaderboard-tabs {
      display: flex;
      gap: var(--space-1);
      background: var(--bg-input);
      padding: var(--space-1);
      border-radius: var(--radius-pill);
    }
    .leaderboard-tab {
      padding: var(--space-2) var(--space-4);
      font-size: var(--text-sm);
      font-weight: 600;
      font-family: var(--font-display);
      color: var(--fg-muted);
      border-radius: var(--radius-pill);
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all var(--duration-fast) var(--ease-out);
    }
    .leaderboard-tab:hover { color: var(--fg-secondary); }
    .leaderboard-tab.active {
      color: var(--fg-inverse);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
    }

    .leaderboard-list {
      display: flex;
      flex-direction: column;
    }
    .leaderboard-item {
      display: grid;
      grid-template-columns: 48px 1fr auto;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-5);
      border-bottom: 1px solid var(--border-subtle);
      transition: background var(--duration-fast) var(--ease-out);
    }
    .leaderboard-item:last-child { border-bottom: none; }
    .leaderboard-item:hover { background: var(--bg-hover); }
    .leaderboard-rank {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      font-family: var(--font-display);
      font-size: var(--text-sm);
      font-weight: 800;
      color: var(--fg-muted);
      border-radius: var(--radius-full);
      background: var(--bg-input);
    }
    .leaderboard-rank.gold { color: var(--accent-amber); background: rgba(212, 168, 67, 0.15); }
    .leaderboard-rank.silver { color: #9ca3af; background: rgba(148, 163, 184, 0.15); }
    .leaderboard-rank.bronze { color: #c47a3a; background: rgba(196, 122, 58, 0.15); }

    .leaderboard-player {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-width: 0;
    }
    .leaderboard-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      overflow: hidden;
      flex-shrink: 0;
      background: var(--bg-elevated);
    }
    .leaderboard-avatar canvas, .leaderboard-avatar img, .leaderboard-avatar svg { width: 100%; height: 100%; display: block; }
    .leaderboard-player-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .leaderboard-player-name {
      font-family: var(--font-display);
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--fg-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .leaderboard-player-meta {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--text-xs);
      font-family: var(--font-mono);
      color: var(--fg-muted);
    }
    .leaderboard-player-meta svg { width: 12px; height: 12px; }

    .leaderboard-score {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      font-family: var(--font-mono);
    }
    .leaderboard-score-value {
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--fg-primary);
    }
    .leaderboard-score-label {
      font-size: var(--text-xs);
      color: var(--fg-muted);
    }

    .leaderboard-footer {
      display: flex;
      justify-content: center;
      padding: var(--space-4);
      border-top: 1px solid var(--border-subtle);
    }
    .leaderboard-link {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      font-size: var(--text-sm);
      font-weight: 600;
      font-family: var(--font-display);
      color: var(--accent-cyan);
      border-radius: var(--radius-pill);
      background: rgba(14, 165, 196, 0.1);
      border: 1px solid rgba(14, 165, 196, 0.2);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .leaderboard-link:hover {
      color: var(--fg-inverse);
      background: var(--accent-cyan);
      border-color: var(--accent-cyan);
    }

    /* --- Live Activity --- */
    .activity-section {
      background: var(--bg-card);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-2xl);
      overflow: hidden;
    }
    .activity-header {
      padding: var(--space-4) var(--space-5);
      border-bottom: 1px solid var(--border-subtle);
    }
    .activity-title {
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--fg-primary);
    }

    .activity-list {
      display: flex;
      flex-direction: column;
    }
    .activity-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-5);
      border-bottom: 1px solid var(--border-subtle);
      transition: background var(--duration-fast) var(--ease-out);
    }
    .activity-item:last-child { border-bottom: none; }
    .activity-item:hover { background: var(--bg-hover); }
    .activity-avatar {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-full);
      overflow: hidden;
      flex-shrink: 0;
      background: var(--bg-elevated);
    }
    .activity-content {
      flex: 1;
      min-width: 0;
    }
    .activity-text {
      font-size: var(--text-sm);
      color: var(--fg-secondary);
      line-height: 1.5;
    }
    .activity-text strong {
      font-family: var(--font-display);
      font-weight: 600;
      color: var(--fg-primary);
    }
    .activity-text .winner { color: var(--accent-emerald); }
    .activity-text .category {
      color: var(--cat-color);
      font-weight: 600;
    }
    .activity-time {
      font-size: var(--text-xs);
      font-family: var(--font-mono);
      color: var(--fg-muted);
    }

    /* --- Empty State --- */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12) var(--space-4);
      text-align: center;
      color: var(--fg-muted);
    }
    .empty-state svg { width: 64px; height: 64px; margin-bottom: var(--space-4); opacity: 0.4; }
    .empty-state-title {
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 700;
      color: var(--fg-secondary);
      margin-bottom: var(--space-2);
    }
    .empty-state-desc { font-size: var(--text-base); max-width: 300px; }

    /* --- Grid Layout for Desktop --- */
    @media (min-width: 1024px) {
      .lobby-page > .lobby-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-6);
        align-items: start;
      }
    }

    /* --- Reduced Motion --- */
    @media (prefers-reduced-motion: reduce) {
      .quick-match-btn, .category-card, .category-icon { animation: none !important; transition: none !important; }
    }
  `;
  document.head.appendChild(style);
}

/* --------------------------------------------------------------------------
   LOBBY PAGE CLASS
   ----------------------------------------------------------------------- */
export class LobbyPage {
  private container: HTMLElement;
  private unsubscribe: ReturnType<typeof setInterval> | null = null;
  private avatarCache: Map<string, { canvas: HTMLCanvasElement; dataUrl: string }> = new Map();

  constructor(container: HTMLElement) {
    this.container = container;
    this.preloadAvatars();
    this.render();
    this.bindEvents();
    this.startLiveUpdates();
  }

  private preloadAvatars(): void {
    // Pre-generate leaderboard avatars
    for (let i = 1; i <= 8; i++) {
      const { canvas } = generateAvatar({ seed: `lobby-leader-${i}`, size: 48 });
      this.avatarCache.set(`leader-${i}`, { canvas, dataUrl: canvas.toDataURL() });
    }
  }

  private getCachedAvatar(key: string) {
    return this.avatarCache.get(key);
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="lobby-page">
        <!-- Hero -->
        <section class="lobby-hero" aria-labelledby="lobby-title">
          <h1 id="lobby-title" class="lobby-hero-title">Hangi Kategoride Eşleşmek İstersin?</h1>
          <p class="lobby-hero-subtitle">6 kategoriden birini seç, rastgele bir rakiple eşleş ve 5 soruda kim daha çok bilir?</p>
        </section>

        <!-- Quick Match -->
        <section class="quick-match-section" aria-labelledby="quick-match-title">
          <h2 id="quick-match-title" class="sr-only">Hızlı Eşleşme</h2>
          <button class="quick-match-btn" id="quick-match-btn" type="button" aria-busy="false">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            <span class="btn-text">Hızlı Eşleş</span>
            <svg class="btn-loader" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0110 10" stroke-opacity="1"/></svg>
          </button>
        </section>

        <!-- Categories -->
        <section class="categories-section" aria-labelledby="categories-title">
          <div class="section-header">
            <div>
              <h2 id="categories-title" class="section-title">Kategoriler</h2>
              <p class="section-subtitle">Her kategori 5 soru, 15 saniye. En çok bilen kazanır.</p>
            </div>
          </div>
          <div class="categories-bento" role="list" aria-label="Oyun kategorileri">
            ${CATEGORIES.map(cat => this.renderCategoryCard(cat)).join('')}
          </div>
        </section>

        <!-- Mini Leaderboard + Activity (side by side on desktop) -->
        <div class="lobby-grid" style="display: grid; gap: var(--space-6); grid-template-columns: 1fr;">
          <!-- Mini Leaderboard -->
          <section class="leaderboard-section" aria-labelledby="leaderboard-title">
            <header class="leaderboard-header">
              <h2 id="leaderboard-title" class="leaderboard-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
                Haftalık Liderler
              </h2>
              <div class="leaderboard-tabs" role="tablist" aria-label="Zaman aralığı">
                <button class="leaderboard-tab active" role="tab" aria-selected="true" data-period="weekly">Bu Hafta</button>
                <button class="leaderboard-tab" role="tab" aria-selected="false" data-period="alltime">Tüm Zamanlar</button>
              </div>
            </header>
            <div class="leaderboard-list" id="leaderboard-list" role="list" aria-label="Liderlik tablosu">
              <div class="empty-state" style="padding: var(--space-8);">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
                <p class="empty-state-title">Henüz veri yok</p>
                <p class="empty-state-desc">İlk oyunları oyna ve tabloda yer al!</p>
              </div>
            </div>
            <footer class="leaderboard-footer">
              <a href="${toAppPath('/leaderboard')}" class="leaderboard-link">
                Tam Tabloyu Gör
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </a>
            </footer>
          </section>

          <!-- Live Activity -->
          <section class="activity-section" aria-labelledby="activity-title">
            <header class="activity-header">
              <h2 id="activity-title" class="activity-title">Canlı Aktivite</h2>
            </header>
            <div class="activity-list" id="activity-list" role="log" aria-live="polite" aria-label="Son oyunlar">
              <div class="empty-state" style="padding: var(--space-8);">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                <p class="empty-state-title">Henüz oyun oynanmadı</p>
                <p class="empty-state-desc">İlk sen başla!</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  private renderCategoryCard(cat: typeof CATEGORIES[0]): string {
    const colorVar = cat.color;
    return `
      <button class="category-card" data-category="${cat.id}" role="listitem" aria-label="${cat.name} kategorisi - ${cat.description}" style="--cat-color: ${colorVar};">
        <span class="category-icon" aria-hidden="true">${cat.icon}</span>
        <div class="category-info">
          <span class="category-name">${cat.name}</span>
          <span class="category-desc">${cat.questionCount} soru • ${cat.timePerQuestion}sn</span>
        </div>
        <div class="category-stats">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="16" cy="7" r="4"/></svg>
          <span id="cat-players-${cat.id}">--</span>
        </div>
      </button>
    `;
  }

  private bindEvents(): void {
    // Category cards
    this.container.querySelectorAll<HTMLElement>('.category-card[data-category]').forEach(card => {
      card.addEventListener('click', () => {
        const categoryId = card.getAttribute('data-category')!;
        this.navigateToGame(categoryId);
      });
      card.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const categoryId = card.getAttribute('data-category')!;
          this.navigateToGame(categoryId);
        }
      });
    });

    // Quick match button
    const quickMatchBtn = this.container.querySelector('#quick-match-btn') as HTMLButtonElement;
    quickMatchBtn?.addEventListener('click', () => this.startQuickMatch());

    // Leaderboard tabs
    this.container.querySelectorAll('.leaderboard-tab').forEach(tab => {
      tab.addEventListener('click', () => this.switchLeaderboardTab(tab.getAttribute('data-period')!));
    });
  }

  private navigateToGame(categoryId: string): void {
    window.history.pushState({}, '', toAppPath(`/game/${categoryId}`));
    window.dispatchEvent(new CustomEvent('matchat:route-change', { detail: { route: `/game/${categoryId}` } }));
  }

  private async startQuickMatch(): Promise<void> {
    const btn = this.container.querySelector('#quick-match-btn') as HTMLButtonElement;
    if (!btn || btn.disabled) return;

    btn.disabled = true;
    btn.classList.add('loading');
    btn.setAttribute('aria-busy', 'true');

    try {
      // Pick random category (excluding 'random' itself to avoid recursion)
      const categories = CATEGORIES.filter(c => c.id !== 'random');
      const randomCat = categories[Math.floor(Math.random() * categories.length)];

      // Navigate to game
      this.navigateToGame(randomCat.id);
    } catch (err) {
      console.error('Quick match failed:', err);
      btn.disabled = false;
      btn.classList.remove('loading');
      btn.setAttribute('aria-busy', 'false');
    }
  }

  private switchLeaderboardTab(period: string): void {
    this.container.querySelectorAll('.leaderboard-tab').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-period') === period);
      t.setAttribute('aria-selected', t.getAttribute('data-period') === period ? 'true' : 'false');
    });
    this.loadLeaderboard(period as 'weekly' | 'alltime');
  }

  private async loadLeaderboard(period: 'weekly' | 'alltime' = 'weekly'): Promise<void> {
    const list = this.container.querySelector('#leaderboard-list');
    if (!list) return;

    list.innerHTML = `
      <div class="empty-state" style="padding: var(--space-8);">
        <div class="spinner" style="width: 32px; height: 32px; border-width: 2px;"></div>
      </div>
    `;

    try {
      const profile = await db.getProfile();
      const stats = await db.getStats();

      if (!profile || !stats || stats.gamesPlayed === 0) {
        list.innerHTML = `
          <div class="empty-state" style="padding: var(--space-8);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
            <p class="empty-state-title">Henüz veri yok</p>
            <p class="empty-state-desc">İlk oyunları oyna ve tabloda yer al!</p>
          </div>
        `;
        return;
      }

      // Mock leaderboard with current user + fake entries
      const mockEntries = [
        { rank: 1, nickname: 'QuizMaster', avatarKey: 'leader-1', level: 15, xp: 12500, wins: 42, games: 50 },
        { rank: 2, nickname: 'TriviaKing', avatarKey: 'leader-2', level: 12, xp: 9800, wins: 35, games: 48 },
        { rank: 3, nickname: 'BrainStorm', avatarKey: 'leader-3', level: 10, xp: 7200, wins: 28, games: 40 },
        { rank: 4, nickname: profile.nickname, avatarKey: 'leader-4', level: stats.level, xp: stats.totalXP, wins: stats.wins, games: stats.gamesPlayed },
        { rank: 5, nickname: 'QuizWhiz', avatarKey: 'leader-5', level: 8, xp: 5100, wins: 20, games: 35 },
        { rank: 6, nickname: 'TriviaHunter', avatarKey: 'leader-6', level: 7, xp: 4200, wins: 18, games: 30 },
        { rank: 7, nickname: 'Brainiac', avatarKey: 'leader-7', level: 6, xp: 3100, wins: 14, games: 25 },
        { rank: 8, nickname: 'QuizPro', avatarKey: 'leader-8', level: 5, xp: 2200, wins: 10, games: 20 },
      ];

      list.innerHTML = mockEntries.map(entry => this.renderLeaderboardItem(entry)).join('');
    } catch (err) {
      console.error('Leaderboard load failed:', err);
      list.innerHTML = `
        <div class="empty-state" style="padding: var(--space-8);">
          <p class="empty-state-title">Yüklenemedi</p>
          <p class="empty-state-desc">Sayfayı yenileyip tekrar dene.</p>
        </div>
      `;
    }
  }

  private renderLeaderboardItem(entry: { rank: number; nickname: string; avatarKey: string; level: number; xp: number; wins: number; games: number }): string {
    const avatar = this.getCachedAvatar(entry.avatarKey);
    const rankClass = entry.rank === 1 ? 'gold' : entry.rank === 2 ? 'silver' : entry.rank === 3 ? 'bronze' : '';
    const winRate = entry.games > 0 ? Math.round((entry.wins / entry.games) * 100) : 0;
    const isCurrentUser = entry.rank === 4;

    return `
      <div class="leaderboard-item" role="listitem">
        <div class="leaderboard-rank ${rankClass}">${entry.rank}</div>
        <div class="leaderboard-player">
          <div class="leaderboard-avatar" aria-hidden="true"><canvas width="40" height="40" style="width:40px;height:40px;"></canvas></div>
          <div class="leaderboard-player-info">
            <span class="leaderboard-player-name">${entry.nickname}${isCurrentUser ? ' (Sen)' : ''}</span>
            <div class="leaderboard-player-meta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              <span>Lv.${entry.level}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <span>${winRate}% kazanma</span>
            </div>
          </div>
        </div>
        <div class="leaderboard-score">
          <span class="leaderboard-score-value">${entry.xp.toLocaleString()} XP</span>
          <span class="leaderboard-score-label">${entry.wins}/${entry.games} W/L</span>
        </div>
      </div>
    `;
  }

  private async loadActivity(): Promise<void> {
    const list = this.container.querySelector('#activity-list');
    if (!list) return;

    try {
      // Mock activity feed
      const activities = [
        { nickname: 'QuizMaster', avatarKey: 'leader-1', text: '"Tarih" kategorisinde <strong>TriviaKing</strong> rakibini <span class="winner">15-10</span> yendi', category: 'history', time: '2 dk önce' },
        { nickname: 'BrainStorm', avatarKey: 'leader-3', text: '"Bilim" kategorisinde <strong>QuizWhiz</strong> ile <span class="winner">berabere</span> kaldı', category: 'science', time: '5 dk önce' },
        { nickname: 'TriviaKing', avatarKey: 'leader-2', text: '"Futbol" kategorisinde <strong>QuizMaster</strong> rakibini <span class="winner">18-12</span> yendi', category: 'football', time: '12 dk önce' },
        { nickname: 'QuizWhiz', avatarKey: 'leader-5', text: '"Pop Kültür" kategorisinde yeni bir oyun başladı', category: 'popculture', time: '18 dk önce' },
        { nickname: 'MindBender', avatarKey: 'leader-7', text: '"Genel Kültür" kategorisinde <strong>BrainStorm</strong> rakibini <span class="winner">20-8</span> yendi', category: 'general', time: '25 dk önce' },
      ];

      list.innerHTML = activities.map(a => this.renderActivityItem(a)).join('');
    } catch (err) {
      console.error('Activity load failed:', err);
    }
  }

  private renderActivityItem(a: { nickname: string; avatarKey: string; text: string; category: string; time: string }): string {
    const avatar = this.getCachedAvatar(a.avatarKey);
    const cat = getCategory(a.category);
    const catColor = cat?.color || 'var(--accent-cyan)';

    return `
      <div class="activity-item" style="--cat-color: ${catColor};">
        <div class="activity-avatar" aria-hidden="true"><canvas width="36" height="36" style="width:36px;height:36px;"></canvas></div>
        <div class="activity-content">
          <p class="activity-text">${a.text}</p>
          <time class="activity-time" datetime="${new Date().toISOString()}">${a.time}</time>
        </div>
      </div>
    `;
  }

  private startLiveUpdates(): void {
    // Initial loads
    this.loadLeaderboard('weekly');
    this.loadActivity();

    // Update category player counts (mock)
    this.updateCategoryCounts();

    // Periodic refresh
    this.unsubscribe = setInterval(() => {
      this.loadActivity();
      this.updateCategoryCounts();
    }, 30000); // Every 30 seconds
  }

  private updateCategoryCounts(): void {
    // Mock player counts
    CATEGORIES.forEach(cat => {
      const el = this.container.querySelector(`#cat-players-${cat.id}`);
      if (el) {
        const count = Math.floor(Math.random() * 50) + 5;
        el.textContent = `${count} oyuncu`;
      }
    });
  }

  destroy(): void {
    if (this.unsubscribe) {
      clearInterval(this.unsubscribe);
      this.unsubscribe = null;
    }
  }
}

/* --------------------------------------------------------------------------
   FACTORY FUNCTION
   ----------------------------------------------------------------------- */
export function createLobbyPage(container: HTMLElement): LobbyPage {
  return new LobbyPage(container);
}