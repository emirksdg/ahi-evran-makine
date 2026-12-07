/* ==========================================================================
   MATCHAT — LEADERBOARD PAGE (Stub)
   ========================================================================== */

import '../design-tokens.css';
import { db } from '../store/game';
import { getAvatarById } from '../avatars';

const styleId = 'leaderboard-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .leaderboard-page { display: flex; flex-direction: column; gap: var(--space-6); }
    .leaderboard-header { text-align: center; padding: var(--space-4) 0; }
    .leaderboard-title { font-family: var(--font-heading); font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl)); font-weight: var(--font-extrabold); background: linear-gradient(135deg, var(--color-navy-900), var(--color-amber-600)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: var(--space-2); }
    .leaderboard-subtitle { color: var(--color-text-secondary); font-size: var(--text-lg); }
    .leaderboard-tabs { display: flex; gap: var(--space-2); justify-content: center; flex-wrap: wrap; margin-bottom: var(--space-6); }
    .leaderboard-tab { padding: var(--space-2) var(--space-5); font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-tertiary); border-radius: var(--radius-pill); background: var(--color-bg-secondary); border: none; cursor: pointer; transition: all var(--transition-fast); }
    .leaderboard-tab:hover { color: var(--color-text-secondary); }
    .leaderboard-tab.active { color: var(--color-navy-900); background: linear-gradient(135deg, var(--color-amber-400), var(--color-amber-500)); }
    .leaderboard-table { background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .leaderboard-row { display: grid; grid-template-columns: 60px 1fr auto auto; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-border-light); }
    .leaderboard-row:last-child { border-bottom: none; }
    .leaderboard-row:hover { background: var(--color-bg-secondary); }
    .leaderboard-row.header { font-weight: var(--font-semibold); color: var(--color-text-tertiary); background: var(--color-bg-secondary); font-size: var(--text-sm); }
    .rank-cell { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-family: var(--font-heading); font-weight: var(--font-extrabold); border-radius: var(--radius-full); background: var(--color-bg-tertiary); color: var(--color-text-tertiary); }
    .rank-cell.gold { color: var(--color-amber-600); background: var(--color-amber-100); }
    .rank-cell.silver { color: #9ca3af; background: var(--color-navy-200); }
    .rank-cell.bronze { color: #d97706; background: #fef3c7; }
    .player-cell { display: flex; align-items: center; gap: var(--space-3); min-width: 0; }
    .player-avatar { width: 44px; height: 44px; border-radius: var(--radius-full); overflow: hidden; flex-shrink: 0; background: var(--color-navy-200); }
    .player-info { display: flex; flex-direction: column; gap: 2px; }
    .player-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .player-meta { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); }
    .player-meta svg { width: 12px; height: 12px; }
    .score-cell { font-family: var(--font-mono); font-weight: var(--font-bold); color: var(--color-text-primary); text-align: right; }
    .winrate-cell { font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-text-secondary); text-align: right; }
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--space-16) var(--space-4); text-align: center; color: var(--color-text-tertiary); }
    .empty-state svg { width: 80px; height: 80px; margin-bottom: var(--space-6); opacity: 0.4; }
  `;
  document.head.appendChild(style);
}

interface LeaderboardEntry {
  rank: number;
  nickname: string;
  avatarId: string;
  level: number;
  xp: number;
  wins: number;
  games: number;
}

export class LeaderboardPage {
  private container: HTMLElement;
  private currentTab: 'weekly' | 'alltime' = 'weekly';

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
    this.bindEvents();
    this.loadLeaderboard();
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="leaderboard-page">
        <header class="leaderboard-header">
          <h1 class="leaderboard-title">Liderlik Tablosu</h1>
          <p class="leaderboard-subtitle">Haftalık ve tüm zamanlar sıralaması</p>
        </header>
        <div class="leaderboard-tabs" role="tablist">
          <button class="leaderboard-tab active" role="tab" aria-selected="true" data-period="weekly">Bu Hafta</button>
          <button class="leaderboard-tab" role="tab" aria-selected="false" data-period="alltime">Tüm Zamanlar</button>
        </div>
        <div class="leaderboard-table" id="leaderboard-table" role="table" aria-label="Liderlik tablosu">
          <div class="leaderboard-row header">
            <div class="rank-cell">Sıra</div>
            <div class="player-cell">Oyuncu</div>
            <div class="score-cell">XP</div>
            <div class="winrate-cell">Kazanma %</div>
          </div>
          <div id="leaderboard-body"></div>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.container.querySelectorAll('.leaderboard-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.currentTab = tab.getAttribute('data-period') as 'weekly' | 'alltime';
        this.container.querySelectorAll('.leaderboard-tab').forEach(t => {
          t.classList.toggle('active', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        this.loadLeaderboard();
      });
    });
  }

  private async loadLeaderboard(): Promise<void> {
    const body = this.container.querySelector('#leaderboard-body');
    if (!body) return;

    body.innerHTML = `<div class="empty-state" style="padding: var(--space-8);"><div class="spinner" style="width: 32px; height: 32px; border-width: 2px;"></div></div>`;

    try {
      const profile = await db.getProfile();
      const stats = await db.getStats();

      const mockEntries: LeaderboardEntry[] = [
        { rank: 1, nickname: 'QuizMaster', avatarId: 'avatar-3', level: 15, xp: 12500, wins: 42, games: 50 },
        { rank: 2, nickname: 'TriviaKing', avatarId: 'avatar-7', level: 12, xp: 9800, wins: 35, games: 48 },
        { rank: 3, nickname: 'BrainStorm', avatarId: 'avatar-12', level: 10, xp: 7200, wins: 28, games: 40 },
        { rank: 4, nickname: profile?.nickname || 'Sen', avatarId: profile?.avatarId || 'avatar-1', level: stats?.level || 1, xp: stats?.totalXP || 0, wins: stats?.wins || 0, games: stats?.gamesPlayed || 0 },
        { rank: 5, nickname: 'QuizWhiz', avatarId: 'avatar-1', level: 8, xp: 5100, wins: 20, games: 35 },
        { rank: 6, nickname: 'TriviaHunter', avatarId: 'avatar-5', level: 7, xp: 4200, wins: 18, games: 30 },
        { rank: 7, nickname: 'Brainiac', avatarId: 'avatar-9', level: 6, xp: 3100, wins: 14, games: 25 },
        { rank: 8, nickname: 'QuizPro', avatarId: 'avatar-14', level: 5, xp: 2200, wins: 10, games: 20 },
      ];

      body.innerHTML = mockEntries.map(entry => this.renderRow(entry)).join('');
    } catch (err) {
      console.error('Leaderboard load failed:', err);
      body.innerHTML = `<div class="empty-state" style="padding: var(--space-8);"><p>Yüklenemedi</p></div>`;
    }
  }

  private renderRow(entry: LeaderboardEntry): string {
    const avatar = getAvatarById(entry.avatarId);
    const rankClass = entry.rank === 1 ? 'gold' : entry.rank === 2 ? 'silver' : entry.rank === 3 ? 'bronze' : '';
    const winRate = entry.games > 0 ? Math.round((entry.wins / entry.games) * 100) : 0;
    const isCurrentUser = entry.rank === 4;

    return `
      <div class="leaderboard-row" role="row">
        <div class="rank-cell ${rankClass}">${entry.rank}</div>
        <div class="player-cell" role="cell">
          <div class="player-avatar" aria-hidden="true">${avatar?.svg || ''}</div>
          <div class="player-info">
            <span class="player-name">${entry.nickname}${isCurrentUser ? ' (Sen)' : ''}</span>
            <div class="player-meta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              <span>Lv.${entry.level}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <span>${winRate}%</span>
            </div>
          </div>
        </div>
        <div class="score-cell" role="cell">${entry.xp.toLocaleString()} XP</div>
        <div class="winrate-cell" role="cell">${entry.wins}/${entry.games}</div>
      </div>
    `;
  }

  destroy(): void {}
}

export function createLeaderboardPage(container: HTMLElement): LeaderboardPage {
  return new LeaderboardPage(container);
}