import '../design-tokens.css';
import { db, getCategory, type GameHistoryEntry } from '../store/game';
import { toAppPath } from '../lib/routes';

const styleId = 'history-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .history-page { display: flex; flex-direction: column; gap: var(--space-6); }
    .history-header { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }
    .history-header h1 { font-family: var(--font-heading); font-size: var(--text-3xl); color: var(--color-text-primary); }
    .history-header p { color: var(--color-text-secondary); margin-top: var(--space-1); }
    .history-list { display: flex; flex-direction: column; gap: var(--space-3); }
    .history-entry { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: var(--space-4) var(--space-5); background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-xl); }
    .history-entry h2 { color: var(--color-text-primary); font-size: var(--text-base); }
    .history-entry p, .history-empty { color: var(--color-text-secondary); }
    .history-entry strong { color: var(--color-amber-600); }
    @media (max-width: 600px) {
      .history-header, .history-entry { align-items: flex-start; flex-direction: column; }
    }
  `;
  document.head.appendChild(style);
}

export class HistoryPage {
  private destroyed = false;

  constructor(private readonly container: HTMLElement) {
    void this.loadAndRender().catch((error: unknown) => {
      console.error('Failed to load game history:', error);
      this.renderError();
    });
  }

  private async loadAndRender(): Promise<void> {
    const history = await db.getHistory(Number.MAX_SAFE_INTEGER);
    if (this.destroyed) return;
    this.container.innerHTML = `
      <section class="history-page">
        <header class="history-header">
          <div>
            <h1>Oyun Geçmişim</h1>
            <p>Oynadığın oyunların sonuçları</p>
          </div>
          <a class="btn btn-secondary" href="${toAppPath('/stats')}">İstatistiklere dön</a>
        </header>
        <div class="history-list"></div>
      </section>
    `;

    const list = this.container.querySelector('.history-list');
    if (!list) return;
    if (history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'Henüz oyun geçmişin yok. İlk oyunu başlat!';
      list.append(empty);
      return;
    }

    for (const game of history) list.append(this.renderEntry(game));
  }

  private renderError(): void {
    if (this.destroyed) return;
    const message = document.createElement('p');
    message.className = 'history-empty';
    message.textContent = 'Oyun geçmişi yüklenemedi. Lütfen tekrar dene.';
    this.container.replaceChildren(message);
  }

  private renderEntry(game: GameHistoryEntry): HTMLElement {
    const entry = document.createElement('article');
    entry.className = 'history-entry';

    const category = document.createElement('h2');
    category.textContent = getCategory(game.category)?.name ?? game.category;

    const details = document.createElement('p');
    details.textContent = `${game.correctAnswers}/${game.totalQuestions} doğru · ${Math.round(game.duration / 1000)} sn · ${new Date(game.playedAt).toLocaleString('tr-TR')}`;

    const result = document.createElement('strong');
    result.textContent = game.rank === 1 ? 'Kazandı' : game.rank === 0 || game.mode === 'solo' ? 'Tamamlandı' : 'Kaybetti';

    entry.append(category, details, result);
    return entry;
  }

  destroy(): void {
    this.destroyed = true;
  }
}

export function createHistoryPage(container: HTMLElement): HistoryPage {
  return new HistoryPage(container);
}
