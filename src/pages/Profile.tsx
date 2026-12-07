/* ==========================================================================
   MATCHAT — PROFILE PAGE (Stub)
   ========================================================================== */

import '../design-tokens.css';
import { db, ensureProfile } from '../store/game';
import { getAvatarById } from '../avatars';
import { escapeHtml } from '../lib/dom';

const styleId = 'profile-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .profile-page { display: flex; flex-direction: column; gap: var(--space-6); max-width: 700px; margin: 0 auto; }
    .profile-header { text-align: center; padding: var(--space-8) 0; background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); }
    .profile-avatar-large { width: 120px; height: 120px; border-radius: var(--radius-full); overflow: hidden; margin: 0 auto var(--space-4); background: var(--color-navy-200); box-shadow: var(--shadow-xl); }
    .profile-name { font-family: var(--font-heading); font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl)); font-weight: var(--font-extrabold); color: var(--color-text-primary); margin-bottom: var(--space-2); }
    .profile-level { display: inline-flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); background: linear-gradient(135deg, var(--color-amber-400), var(--color-amber-500)); color: var(--color-navy-900); border-radius: var(--radius-pill); font-family: var(--font-heading); font-weight: var(--font-bold); font-size: var(--text-lg); }
    .profile-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); margin-top: var(--space-6); }
    .stat-item { text-align: center; padding: var(--space-4); background: var(--color-bg-secondary); border-radius: var(--radius-xl); }
    .stat-value { font-family: var(--font-heading); font-size: var(--text-3xl); font-weight: var(--font-extrabold); color: var(--color-text-primary); line-height: 1; }
    .stat-label { font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; margin-top: var(--space-1); }
    .profile-sections { display: flex; flex-direction: column; gap: var(--space-6); }
    .profile-section { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .section-header { padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-border-light); display: flex; align-items: center; justify-content: space-between; }
    .section-title { font-family: var(--font-heading); font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .section-content { padding: var(--space-5); }
    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-4); }
    .info-item { display: flex; flex-direction: column; gap: var(--space-1); }
    .info-label { font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .info-value { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .badge { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: var(--font-semibold); border-radius: var(--radius-pill); background: var(--color-bg-secondary); color: var(--color-text-secondary); }
    .badge-gold { background: var(--color-amber-100); color: var(--color-amber-800); }
    .badge-silver { background: var(--color-navy-200); color: var(--color-navy-700); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding: var(--space-3) var(--space-5); font-family: var(--font-heading); font-weight: var(--font-semibold); border-radius: var(--radius-xl); border: none; cursor: pointer; transition: all var(--transition-fast); }
    .btn-primary { background: linear-gradient(135deg, var(--color-navy-900), var(--color-navy-700)); color: white; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .btn-secondary { background: var(--color-bg-secondary); color: var(--color-text-primary); border: 1px solid var(--color-border-light); }
    .btn-secondary:hover { background: var(--color-bg-tertiary); }
    .btn-danger { background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); }
    .btn-danger:hover { background: var(--color-error); color: white; }
    .progress-bar { height: 8px; background: var(--color-bg-tertiary); border-radius: var(--radius-full); overflow: hidden; margin-top: var(--space-2); }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--color-amber-400), var(--color-amber-600)); border-radius: var(--radius-full); transition: width var(--transition-spring); }
  `;
  document.head.appendChild(style);
}

export class ProfilePage {
  private container: HTMLElement;
  private destroyed = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.loadAndRender();
  }

  private async loadAndRender(): Promise<void> {
    await ensureProfile();
    const profile = await db.getProfile();
    const stats = await db.getStats();

    if (this.destroyed) return;
    if (!profile || !stats) {
      this.renderNotFound();
      return;
    }

    this.render(profile, stats);
  }

  private renderNotFound(): void {
    this.container.innerHTML = `
      <div class="profile-page">
        <div class="empty-state" style="padding: var(--space-16); text-align: center;">
          <h2 style="font-family: var(--font-heading); color: var(--color-text-secondary);">Profil bulunamadı</h2>
          <p style="color: var(--color-text-tertiary); margin-top: var(--space-2);">Lütfen sayfayı yenileyin.</p>
        </div>
      </div>
    `;
  }

  private render(profile: { id: string; nickname: string; avatarId: string; createdAt: number }, stats: { level: number; totalXP: number; xpToNextLevel: number; gamesPlayed: number; wins: number; losses: number; currentStreak: number; bestStreak: number; categoryStats: Record<string, { played: number; won: number }> }): void {
    const avatar = getAvatarById(profile.avatarId);
    const xpPercent = stats.totalXP > 0 ? Math.min(100, (stats.totalXP / (stats.totalXP + stats.xpToNextLevel)) * 100) : 0;
    const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
    const joinDate = new Date(profile.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

    this.container.innerHTML = `
      <div class="profile-page">
        <!-- Header -->
        <header class="profile-header">
          <div class="profile-avatar-large" aria-hidden="true">${avatar?.svg || ''}</div>
          <h1 class="profile-name">${escapeHtml(profile.nickname)}</h1>
          <div class="profile-level">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="24" height="24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Seviye ${stats.level}
          </div>
          <div class="profile-stats">
            <div class="stat-item">
              <div class="stat-value">${stats.totalXP.toLocaleString()}</div>
              <div class="stat-label">Toplam XP</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.gamesPlayed}</div>
              <div class="stat-label">Oynanan Oyun</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${winRate}%</div>
              <div class="stat-label">Kazanma Oranı</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.currentStreak}</div>
              <div class="stat-label">Mevcut Seri</div>
            </div>
          </div>
        </header>

        <!-- XP Progress -->
        <div class="profile-section">
          <div class="section-content">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-2);">
              <span style="font-family: var(--font-heading); font-weight: var(--font-semibold);">Sonraki seviye için</span>
              <span style="font-family: var(--font-mono); color: var(--color-text-tertiary);">${stats.xpToNextLevel} XP kaldı</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${xpPercent}%"></div>
            </div>
          </div>
        </div>

        <!-- Profile Info -->
        <div class="profile-section">
          <div class="section-header">
            <h2 class="section-title">Profil Bilgileri</h2>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Katılma Tarihi</span>
                <span class="info-value">${joinDate}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Kullanıcı ID</span>
                <span class="info-value" style="font-family: var(--font-mono); font-size: var(--text-sm);">${profile.id.slice(0, 8)}...</span>
              </div>
              <div class="info-item">
                <span class="info-label">En Uzun Seri</span>
                <span class="info-value"><span class="badge badge-gold">${stats.bestStreak}</span></span>
              </div>
              <div class="info-item">
                <span class="info-label">Galibiyet / Mağlubiyet</span>
                <span class="info-value">${stats.wins} / ${stats.losses}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Stats -->
        <div class="profile-section">
          <div class="section-header">
            <h2 class="section-title">Kategori İstatistikleri</h2>
          </div>
          <div class="section-content">
            <div style="display: grid; gap: var(--space-3);">
              ${Object.entries(stats.categoryStats).map(([catId, catStats]) => {
                const catNames: Record<string, string> = { history: 'Tarih', football: 'Futbol', science: 'Bilim', general: 'Genel Kültür', popculture: 'Pop Kültür', random: 'Rastgele' };
                const catIcons: Record<string, string> = { history: '🏛️', football: '⚽', science: '🔬', general: '🧠', popculture: '🎬', random: '🎲' };
                const catWinRate = catStats.played > 0 ? Math.round((catStats.won / catStats.played) * 100) : 0;
                return `
                  <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-3); background: var(--color-bg-secondary); border-radius: var(--radius-xl);">
                    <div style="display: flex; align-items: center; gap: var(--space-3);">
                      <span style="font-size: 1.5rem;">${catIcons[catId] || '🎮'}</span>
                      <div>
                        <div style="font-family: var(--font-heading); font-weight: var(--font-semibold);">${catNames[catId] || catId}</div>
                        <div style="font-size: var(--text-xs); color: var(--color-text-tertiary);">${catStats.played} oyun</div>
                      </div>
                    </div>
                    <div style="text-align: right;">
                      <div style="font-family: var(--font-mono); font-weight: var(--font-bold); color: ${catWinRate >= 50 ? 'var(--color-success)' : 'var(--color-text-primary)'};">${catWinRate}%</div>
                      <div style="font-size: var(--text-xs); color: var(--color-text-tertiary);">kazanma</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="profile-section">
          <div class="section-header">
            <h2 class="section-title">Hesap İşlemleri</h2>
          </div>
          <div class="section-content">
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-3);">
              <button class="btn btn-primary" id="change-avatar-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                Avatar Değiştir
              </button>
              <button class="btn btn-secondary" id="change-name-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5"/></svg>
                İsim Değiştir
              </button>
              <button class="btn btn-danger" id="reset-profile-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Profili Sıfırla
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindActions();
  }

  private bindActions(): void {
    this.container.querySelector('#change-avatar-btn')?.addEventListener('click', () => {
      // In a real app, would show avatar picker again
      alert('Avatar değiştirme yakında eklenecek!');
    });
    this.container.querySelector('#change-name-btn')?.addEventListener('click', () => {
      const newName = prompt('Yeni takma adınız (2-20 karakter):');
      if (newName && newName.trim().length >= 2) {
        alert(`İsim değiştirme: ${newName.trim()} (backend entegrasyonu gerekiyor)`);
      }
    });
    this.container.querySelector('#reset-profile-btn')?.addEventListener('click', async () => {
      if (confirm('Profiliniz tamamen silinecek. Emin misiniz? Bu işlem geri alınamaz.')) {
        const { db } = await import('../store/game');
        await db.clearAll();
        location.reload();
      }
    });
  }

  destroy(): void {
    this.destroyed = true;
  }
}

export function createProfilePage(container: HTMLElement): ProfilePage {
  return new ProfilePage(container);
}