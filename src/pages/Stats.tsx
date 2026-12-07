/* ==========================================================================
   MATCHAT — STATS PAGE (Stub)
   ========================================================================== */

import '../design-tokens.css';
import { db } from '../store/game';
import { CATEGORIES, getCategory } from '../store/game';
import { toAppPath } from '../lib/routes';

const styleId = 'stats-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .stats-page { display: flex; flex-direction: column; gap: var(--space-6); }
    .stats-header { text-align: center; padding: var(--space-4) 0; }
    .stats-title { font-family: var(--font-heading); font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl)); font-weight: var(--font-extrabold); background: linear-gradient(135deg, var(--color-navy-900), var(--color-amber-600)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: var(--space-2); }
    .stats-subtitle { color: var(--color-text-secondary); }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-4); }
    .stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); padding: var(--space-5); text-align: center; transition: all var(--transition-spring); }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .stat-icon { font-size: 2.5rem; margin-bottom: var(--space-2); display: block; }
    .stat-value { font-family: var(--font-heading); font-size: var(--text-4xl); font-weight: var(--font-extrabold); color: var(--color-text-primary); line-height: 1; margin-bottom: var(--space-1); }
    .stat-label { font-size: var(--text-sm); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono); }
    .charts-section { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .charts-header { padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-border-light); }
    .charts-title { font-family: var(--font-heading); font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .charts-content { padding: var(--space-5); }
    .chart-row { display: grid; grid-template-columns: 1fr; gap: var(--space-6); margin-bottom: var(--space-6); }
    .chart-row:last-child { margin-bottom: 0; }
    @media (min-width: 768px) { .chart-row { grid-template-columns: 1fr 1fr; } }
    .chart-card { background: var(--color-bg-secondary); border-radius: var(--radius-xl); padding: var(--space-4); }
    .chart-title { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); margin-bottom: var(--space-3); display: flex; align-items: center; gap: var(--space-2); }
    .chart-title svg { width: 20px; height: 20px; color: var(--color-amber-500); }
    .chart-placeholder { height: 200px; display: flex; align-items: center; justify-content: center; color: var(--color-text-tertiary); font-size: var(--text-sm); }
    .category-breakdown { display: flex; flex-direction: column; gap: var(--space-3); }
    .category-row { display: grid; grid-template-columns: 60px 1fr auto auto; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-bg-secondary); border-radius: var(--radius-lg); }
    .category-icon-large { font-size: 1.5rem; text-align: center; }
    .category-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .category-stats-mini { display: flex; gap: var(--space-4); font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-text-secondary); }
    .stat-mini { display: flex; align-items: center; gap: var(--space-1); }
    .stat-mini svg { width: 14px; height: 14px; }
    .recent-games { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .recent-header { padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-border-light); display: flex; align-items: center; justify-content: space-between; }
    .recent-title { font-family: var(--font-heading); font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .recent-list { max-height: 400px; overflow-y: auto; }
    .recent-item { display: grid; grid-template-columns: 48px 1fr auto auto; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-5); border-bottom: 1px solid var(--color-border-light); }
    .recent-item:last-child { border-bottom: none; }
    .recent-avatar { width: 36px; height: 36px; border-radius: var(--radius-full); overflow: hidden; background: var(--color-navy-200); }
    .recent-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .recent-category { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .recent-meta { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); }
    .recent-meta svg { width: 12px; height: 12px; }
    .recent-result { text-align: right; }
    .result-badge { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: var(--font-bold); border-radius: var(--radius-pill); }
    .result-win { background: var(--color-success-bg); color: var(--color-success); border: 1px solid var(--color-success-border); }
    .result-loss { background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); }
    .result-draw { background: var(--color-warning-bg); color: var(--color-warning); border: 1px solid var(--color-warning-border); }
    .recent-score { font-family: var(--font-mono); font-weight: var(--font-bold); color: var(--color-text-primary); margin-top: 2px; }
    .recent-time { font-size: var(--text-xs); color: var(--color-text-tertiary); }
  `;
  document.head.appendChild(style);
}

export class StatsPage {
  private container: HTMLElement;
  private destroyed = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.loadAndRender();
  }

  private async loadAndRender(): Promise<void> {
    const profile = await db.getProfile();
    const stats = await db.getStats();
    const history = await db.getHistory(20);

    if (this.destroyed) return;
    if (!profile || !stats) {
      this.renderNotFound();
      return;
    }

    this.render(profile, stats, history);
  }

  private renderNotFound(): void {
    this.container.innerHTML = `
      <div class="stats-page">
        <div style="text-align: center; padding: var(--space-16);">
          <h2 style="font-family: var(--font-heading); color: var(--color-text-secondary);">İstatistikler yüklenemedi</h2>
          <p style="color: var(--color-text-tertiary); margin-top: var(--space-2);">Lütfen sayfayı yenileyin.</p>
        </div>
      </div>
    `;
  }

  private render(profile: any, stats: any, history: any[]): void {
    const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
    const avgScore = stats.gamesPlayed > 0 ? Math.round((stats.wins * 20) / stats.gamesPlayed) : 0;

    this.container.innerHTML = `
      <div class="stats-page">
        <header class="stats-header">
          <h1 class="stats-title">İstatistiklerim</h1>
          <p class="stats-subtitle">Oyun performansınızın detaylı analizi</p>
        </header>

        <!-- Overview Cards -->
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-icon">🏆</span>
            <div class="stat-value">${stats.level}</div>
            <div class="stat-label">Seviye</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">⭐</span>
            <div class="stat-value">${stats.totalXP.toLocaleString()}</div>
            <div class="stat-label">Toplam XP</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🎮</span>
            <div class="stat-value">${stats.gamesPlayed}</div>
            <div class="stat-label">Oynanan Oyun</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">${winRate >= 50 ? '📈' : '📉'}</span>
            <div class="stat-value">${winRate}%</div>
            <div class="stat-label">Kazanma Oranı</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🔥</span>
            <div class="stat-value">${stats.currentStreak}</div>
            <div class="stat-label">Mevcut Seri</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🏅</span>
            <div class="stat-value">${stats.bestStreak}</div>
            <div class="stat-label">En Uzun Seri</div>
          </div>
        </div>

        <!-- Charts Section -->
        <section class="charts-section">
          <header class="charts-header">
            <h2 class="charts-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              Görselleştirmeler
            </h2>
          </header>
          <div class="charts-content">
            <div class="chart-row">
              <div class="chart-card">
                <h3 class="chart-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                  XP İlerlemesi
                </h3>
                <div class="chart-placeholder">📈 XP grafiği (Chart.js entegrasyonu bekliyor)</div>
              </div>
              <div class="chart-card">
                <h3 class="chart-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                  Kazanma/Kaybetme Oranı
                </h3>
                <div class="chart-placeholder">🥧 Pasta grafiği (Chart.js entegrasyonu bekliyor)</div>
              </div>
            </div>
            <div class="chart-row">
              <div class="chart-card">
                <h3 class="chart-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17v-5"/><path d="M14 17v-9"/></svg>
                  Kategori Bazlı Performans
                </h3>
                <div class="chart-placeholder">📊 Çubuk grafiği (Chart.js entegrasyonu bekliyor)</div>
              </div>
              <div class="chart-card">
                <h3 class="chart-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V12"/><path d="M17 17V12"/><path d="M7 17V12"/></svg>
                  Günlük Aktivite
                </h3>
                <div class="chart-placeholder">📅 Isı haritası (Chart.js entegrasyonu bekliyor)</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Category Breakdown -->
        <section class="charts-section">
          <header class="charts-header">
            <h2 class="charts-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17v-5"/><path d="M14 17v-9"/></svg>
              Kategori Detayları
            </h2>
          </header>
          <div class="charts-content">
            <div class="category-breakdown">
              ${CATEGORIES.map(cat => {
                const catStats = stats.categoryStats?.[cat.id] || { played: 0, won: 0, lost: 0, bestScore: 0, avgScore: 0 };
                const catWinRate = catStats.played > 0 ? Math.round((catStats.won / catStats.played) * 100) : 0;
                return `
                  <div class="category-row">
                    <span class="category-icon-large">${cat.icon}</span>
                    <span class="category-name">${cat.name}</span>
                    <div class="category-stats-mini">
                      <span class="stat-mini"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>${catStats.played}</span>
                      <span class="stat-mini" style="color: var(--color-success);"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>${catStats.won}</span>
                      <span class="stat-mini" style="color: var(--color-error);"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>${catStats.lost}</span>
                      <span class="stat-mini">${catWinRate}%</span>
                    </div>
                    <span style="font-family: var(--font-mono); color: var(--color-text-tertiary);">En iyi: ${catStats.bestScore || '-'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Recent Games -->
        <section class="recent-games">
          <header class="recent-header">
            <h2 class="recent-title">Son Oyunlar</h2>
            <a href="${toAppPath('/history')}" class="btn btn-secondary" style="font-size: var(--text-sm);">Tüm Geçmiş</a>
          </header>
          <div class="recent-list" id="recent-list">
            ${history.length === 0 ? `
              <div style="padding: var(--space-8); text-align: center; color: var(--color-text-tertiary);">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 48px; height: 48px; margin: 0 auto var(--space-3);"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
                Henüz oyun oynanmamış. İlk oyunu başlat!
              </div>
            ` : history.map(game => {
              const cat = getCategory(game.category);
              const isWin = game.rank === 1;
              const isDraw = game.rank === 0 || game.mode === 'solo';
              return `
                <div class="recent-item">
                  <div class="recent-avatar" aria-hidden="true">${cat?.icon || '🎮'}</div>
                  <div class="recent-info">
                    <span class="recent-category">${cat?.name || game.category}</span>
                    <div class="recent-meta">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>
                      <span>${game.correctAnswers}/${game.totalQuestions} doğru</svg>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3"/></svg>
                      <span>${Math.round(game.duration / 1000)}sn</span>
                    </div>
                  </div>
                  <div class="recent-result">
                    <span class="result-badge ${isWin ? 'result-win' : isDraw ? 'result-draw' : 'result-loss'}">
                      ${isWin ? '🏆 Kazandı' : isDraw ? '🤝 Berabere' : '💀 Kaybetti'}
                    </span>
                    <div class="recent-score">${game.score}/${game.maxScore}</div>
                    <div class="recent-time">${this.formatTimeAgo(game.playedAt)}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;
  }

  private formatTimeAgo(timestamp: number): string {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} sa önce`;
    if (days < 7) return `${days} gün önce`;
    return new Date(timestamp).toLocaleDateString('tr-TR');
  }

  destroy(): void {
    this.destroyed = true;
  }
}

export function createStatsPage(container: HTMLElement): StatsPage {
  return new StatsPage(container);
}