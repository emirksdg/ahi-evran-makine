/* ==========================================================================
   MATCHAT — SETTINGS PAGE (Stub)
   ========================================================================== */

import '../design-tokens.css';
import { db } from '../store/game';

const styleId = 'settings-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .settings-page { display: flex; flex-direction: column; gap: var(--space-6); max-width: 700px; margin: 0 auto; }
    .settings-header { text-align: center; padding: var(--space-4) 0; }
    .settings-title { font-family: var(--font-heading); font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl)); font-weight: var(--font-extrabold); background: linear-gradient(135deg, var(--color-navy-900), var(--color-amber-600)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: var(--space-2); }
    .settings-subtitle { color: var(--color-text-secondary); }
    .settings-section { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .settings-section-header { padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-border-light); }
    .settings-section-title { font-family: var(--font-heading); font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .settings-list { padding: var(--space-2); }
    .setting-item { display: flex; align-items: center; justify-content: space-between; padding: var(--space-4); border-radius: var(--radius-lg); transition: background var(--transition-fast); }
    .setting-item:hover { background: var(--color-bg-secondary); }
    .setting-info { display: flex; flex-direction: column; gap: var(--space-1); }
    .setting-label { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .setting-desc { font-size: var(--text-sm); color: var(--color-text-tertiary); }
    .setting-control { flex-shrink: 0; }
    .toggle { position: relative; width: 52px; height: 28px; background: var(--color-border-medium); border-radius: var(--radius-full); cursor: pointer; transition: background var(--transition-fast); }
    .toggle.active { background: linear-gradient(135deg, var(--color-amber-400), var(--color-amber-500)); }
    .toggle::after { content: ''; position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; background: white; border-radius: 50%; box-shadow: var(--shadow-sm); transition: transform var(--transition-spring); }
    .toggle.active::after { transform: translateX(24px); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); font-family: var(--font-heading); font-weight: var(--font-semibold); border-radius: var(--radius-xl); border: none; cursor: pointer; transition: all var(--transition-fast); }
    .btn-primary { background: linear-gradient(135deg, var(--color-navy-900), var(--color-navy-700)); color: white; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .btn-danger { background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); }
    .btn-danger:hover { background: var(--color-error); color: white; }
    .select { padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border-medium); border-radius: var(--radius-lg); background: var(--color-bg-primary); color: var(--color-text-primary); font-family: inherit; font-size: var(--text-sm); cursor: pointer; }
    .select:focus { outline: none; border-color: var(--color-border-focus); box-shadow: var(--shadow-glow); }
    .danger-zone { border-top: 1px solid var(--color-error-border); margin-top: var(--space-4); padding-top: var(--space-4); }
    .danger-zone-title { font-family: var(--font-heading); font-weight: var(--font-bold); color: var(--color-error); margin-bottom: var(--space-3); font-size: var(--text-sm); }
  `;
  document.head.appendChild(style);
}

export class SettingsPage {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.loadSettings();
    this.render();
  }

  private loadSettings(): void {
    // Load from localStorage
    const saved = localStorage.getItem('matchat-settings');
    if (saved) {
      try {
        this.settings = { ...this.defaultSettings, ...JSON.parse(saved) };
      } catch {}
    }
  }

  private defaultSettings = {
    theme: 'system' as 'light' | 'dark' | 'system',
    soundEnabled: true,
    vibrationEnabled: true,
    animationsEnabled: true,
    language: 'tr',
    notificationsEnabled: true,
  };

  private settings = { ...this.defaultSettings };

  private saveSettings(): void {
    localStorage.setItem('matchat-settings', JSON.stringify(this.settings));
    this.applySettings();
  }

  private applySettings(): void {
    // Apply theme
    if (this.settings.theme === 'dark' || (this.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.dataset.theme = 'dark';
    } else {
      document.documentElement.dataset.theme = 'light';
    }

    // Apply animations
    if (!this.settings.animationsEnabled) {
      document.documentElement.style.setProperty('--transition-fast', '0ms');
      document.documentElement.style.setProperty('--transition-base', '0ms');
      document.documentElement.style.setProperty('--transition-slow', '0ms');
      document.documentElement.style.setProperty('--transition-spring', '0ms');
    } else {
      document.documentElement.style.removeProperty('--transition-fast');
      document.documentElement.style.removeProperty('--transition-base');
      document.documentElement.style.removeProperty('--transition-slow');
      document.documentElement.style.removeProperty('--transition-spring');
    }
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="settings-page">
        <header class="settings-header">
          <h1 class="settings-title">Ayarlar</h1>
          <p class="settings-subtitle">Uygulama tercihlerinizi yönetin</p>
        </header>

        <!-- Appearance -->
        <section class="settings-section">
          <header class="settings-section-header">
            <h2 class="settings-section-title">Görünüm</h2>
          </header>
          <div class="settings-list">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Tema</span>
                <span class="setting-desc">Açık, koyu veya sistem ayarını kullan</span>
              </div>
              <div class="setting-control">
                <select class="select" id="theme-select">
                  <option value="system" ${this.settings.theme === 'system' ? 'selected' : ''}>Sistem (Otomatik)</option>
                  <option value="light" ${this.settings.theme === 'light' ? 'selected' : ''}>Açık</option>
                  <option value="dark" ${this.settings.theme === 'dark' ? 'selected' : ''}>Koyu</option>
                </select>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Animasyonlar</span>
                <span class="setting-desc">Geçiş efektlerini etkinleştir/devre dışı bırak</span>
              </div>
              <div class="setting-control">
                <button class="toggle ${this.settings.animationsEnabled ? 'active' : ''}" id="animations-toggle" aria-pressed="${this.settings.animationsEnabled}" role="switch"></button>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Dil</span>
                <span class="setting-desc">Uygulama dili</span>
              </div>
              <div class="setting-control">
                <select class="select" id="language-select">
                  <option value="tr" ${this.settings.language === 'tr' ? 'selected' : ''}>Türkçe</option>
                  <option value="en" ${this.settings.language === 'en' ? 'selected' : ''}>English</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <!-- Game Settings -->
        <section class="settings-section">
          <header class="settings-section-header">
            <h2 class="settings-section-title">Oyun</h2>
          </header>
          <div class="settings-list">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Ses Efektleri</span>
                <span class="setting-desc">Doğru/yanlış sesleri, eşleşme sesi vb.</span>
              </div>
              <div class="setting-control">
                <button class="toggle ${this.settings.soundEnabled ? 'active' : ''}" id="sound-toggle" aria-pressed="${this.settings.soundEnabled}" role="switch"></button>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Titreşim</span>
                <span class="setting-desc">Mobil cihazlarda titreşim geri bildirimi</span>
              </div>
              <div class="setting-control">
                <button class="toggle ${this.settings.vibrationEnabled ? 'active' : ''}" id="vibration-toggle" aria-pressed="${this.settings.vibrationEnabled}" role="switch"></button>
              </div>
            </div>
          </div>
        </section>

        <!-- Notifications -->
        <section class="settings-section">
          <header class="settings-section-header">
            <h2 class="settings-section-title">Bildirimler</h2>
          </header>
          <div class="settings-list">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Push Bildirimleri</span>
                <span class="setting-desc">Yeni eşleşme, mesaj ve sıra bildirimleri</span>
              </div>
              <div class="setting-control">
                <button class="toggle ${this.settings.notificationsEnabled ? 'active' : ''}" id="notifications-toggle" aria-pressed="${this.settings.notificationsEnabled}" role="switch"></button>
              </div>
            </div>
          </div>
        </section>

        <!-- Data & Privacy -->
        <section class="settings-section">
          <header class="settings-section-header">
            <h2 class="settings-section-title">Veri ve Gizlilik</h2>
          </header>
          <div class="settings-list">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Verilerimi İndir</span>
                <span class="setting-desc">Profil, istatistik ve oyun geçmişinizi JSON olarak indirin</span>
              </div>
              <div class="setting-control">
                <button class="btn btn-secondary" id="export-data-btn">İndir</button>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Önbelleği Temizle</span>
                <span class="setting-desc">Yerel depolamadaki geçici dosyaları sil</span>
              </div>
              <div class="setting-control">
                <button class="btn btn-secondary" id="clear-cache-btn">Temizle</button>
              </div>
            </div>
          </div>
          <div class="danger-zone">
            <div class="danger-zone-title">Tehlikeli Bölge</div>
            <div class="setting-item" style="padding-top: var(--space-4);">
              <div class="setting-info">
                <span class="setting-label">Tüm Verileri Sil</span>
                <span class="setting-desc">Profil, istatistikler, geçmiş ve ayarlar kalıcı olarak silinir. Bu işlem geri alınamaz.</span>
              </div>
              <div class="setting-control">
                <button class="btn btn-danger" id="delete-all-data-btn">Hesabı Sil</button>
              </div>
            </div>
          </div>
        </section>

        <!-- About -->
        <section class="settings-section">
          <header class="settings-section-header">
            <h2 class="settings-section-title">Hakkında</h2>
          </header>
          <div class="settings-list">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Sürüm</span>
                <span class="setting-desc">1.0.0 (Beta)</span>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Gizlilik Politikası</span>
                <span class="setting-desc">Verilerinizin nasıl işlendiğini öğrenin</span>
              </div>
              <div class="setting-control">
                <button class="btn btn-secondary" id="privacy-btn">Oku</button>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Kullanım Koşulları</span>
                <span class="setting-desc">Platform kurallarını inceleyin</span>
              </div>
              <div class="setting-control">
                <button class="btn btn-secondary" id="terms-btn">Oku</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    // Theme select
    this.container.querySelector('#theme-select')?.addEventListener('change', (e) => {
      this.settings.theme = (e.target as HTMLSelectElement).value as 'light' | 'dark' | 'system';
      this.saveSettings();
    });

    // Toggles
    const toggles = [
      { id: 'animations-toggle', key: 'animationsEnabled' },
      { id: 'sound-toggle', key: 'soundEnabled' },
      { id: 'vibration-toggle', key: 'vibrationEnabled' },
      { id: 'notifications-toggle', key: 'notificationsEnabled' },
    ];

    toggles.forEach(({ id, key }) => {
      const el = this.container.querySelector(`#${id}`);
      el?.addEventListener('click', () => {
        (this.settings as any)[key] = !(this.settings as any)[key];
        el.classList.toggle('active', (this.settings as any)[key]);
        el.setAttribute('aria-pressed', String((this.settings as any)[key]));
        this.saveSettings();
      });
    });

    // Language
    this.container.querySelector('#language-select')?.addEventListener('change', (e) => {
      this.settings.language = (e.target as HTMLSelectElement).value as 'tr' | 'en';
      this.saveSettings();
    });

    // Export data
    this.container.querySelector('#export-data-btn')?.addEventListener('click', async () => {
      const { db } = await import('../store/game');
      const profile = await db.getProfile();
      const stats = await db.getStats();
      const history = await db.getHistory(100);

      const data = { profile, stats, history, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `matchat-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Clear cache
    this.container.querySelector('#clear-cache-btn')?.addEventListener('click', () => {
      if (confirm('Önbellek temizlenecek. Emin misiniz?')) {
        // Clear non-essential caches
        if ('caches' in window) {
          caches.keys().then(names => names.forEach(name => caches.delete(name)));
        }
        alert('Önbellek temizlendi.');
      }
    });

    // Delete all data
    this.container.querySelector('#delete-all-data-btn')?.addEventListener('click', async () => {
      if (confirm('TÜM VERİLERİNİZ KALICI OLARAK SİLİNECEK. Bu işlem GERİ ALINAMAZ. Emin misiniz?')) {
        if (prompt('Onaylamak için "SİL" yazın:') === 'SİL') {
          const { db } = await import('../store/game');
          await db.clearAll();
          localStorage.clear();
          location.reload();
        }
      }
    });

    // Privacy & Terms
    this.container.querySelector('#privacy-btn')?.addEventListener('click', () => {
      alert('Gizlilik Politikası sayfası yakında eklenecek.');
    });
    this.container.querySelector('#terms-btn')?.addEventListener('click', () => {
      alert('Kullanım Koşulları sayfası yakında eklenecek.');
    });
  }

  destroy(): void {}
}

export function createSettingsPage(container: HTMLElement): SettingsPage {
  return new SettingsPage(container);
}