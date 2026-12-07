/* ==========================================================================
   MATCHAT — GAME PAGE (Core Gameplay)
   5 questions, 15s each, 1v1 random match
   ========================================================================== */

import '../design-tokens.css';
import { db } from '../store/game';
import { CATEGORIES, getCategory, getRandomQuestions, calculateXPEarned, updateStatsAfterGame, addGameToHistory, XP_REWARDS } from '../store/game';
import { getAvatarById } from '../avatars';
import { toAppPath } from '../lib/routes';

const styleId = 'game-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .game-page { display: flex; flex-direction: column; height: 100vh; max-height: 100vh; overflow: hidden; }
    .game-header { position: sticky; top: 0; z-index: 10; padding: var(--space-3) var(--space-4); background: var(--color-bg-card); border-bottom: 1px solid var(--color-border-light); display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); flex-wrap: wrap; }
    .game-category { display: flex; align-items: center; gap: var(--space-2); }
    .game-category-badge { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: var(--font-bold); font-family: var(--font-mono); border-radius: var(--radius-pill); color: var(--color-navy-900); }
    .game-category-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .game-timer { display: flex; align-items: center; justify-content: center; flex: 1; }
    .timer-circle { position: relative; width: 64px; height: 64px; }
    .timer-svg { width: 64px; height: 64px; transform: rotate(-90deg); }
    .timer-bg { fill: none; stroke: var(--color-border-light); stroke-width: 4; }
    .timer-progress { fill: none; stroke: var(--color-amber-500); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 283; stroke-dashoffset: 0; transition: stroke-dashoffset var(--transition-fast), stroke var(--transition-fast); }
    .timer-progress.warning { stroke: var(--color-amber-500); }
    .timer-progress.danger { stroke: var(--color-red-500); }
    .timer-text { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .game-score { display: flex; align-items: center; gap: var(--space-4); font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-text-secondary); }
    .score-item { display: flex; align-items: center; gap: var(--space-1); }
    .score-item svg { width: 16px; height: 16px; }
    .score-correct { color: var(--color-success); }
    .score-incorrect { color: var(--color-error); }
    .score-streak { color: var(--color-amber-500); }

    .game-main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--space-6) var(--space-4); overflow-y: auto; }
    .question-card { width: 100%; max-width: 600px; background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); padding: var(--space-6); box-shadow: var(--shadow-lg); animation: slideUp var(--transition-spring); }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .question-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); }
    .question-number { font-family: var(--font-heading); font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text-tertiary); }
    .question-skip { display: none; }
    .question-text { font-family: var(--font-heading); font-size: clamp(var(--text-xl), 3vw, var(--text-2xl)); font-weight: var(--font-bold); color: var(--color-text-primary); line-height: var(--leading-tight); margin-bottom: var(--space-6); }
    .options-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-3); }
    @media (min-width: 480px) { .options-grid { grid-template-columns: repeat(2, 1fr); } }
    .option-btn { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); background: var(--color-bg-primary); border: 2px solid var(--color-border-light); border-radius: var(--radius-xl); cursor: pointer; transition: all var(--transition-fast); text-align: left; }
    .option-btn:hover { border-color: var(--color-border-medium); transform: translateY(-2px); box-shadow: var(--shadow-md); }
    .option-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .option-btn.selected { border-color: var(--color-amber-500); background: var(--color-amber-50); }
    .option-btn.correct { border-color: var(--color-success); background: var(--color-correct-bg); animation: pulseSuccess 0.5s ease-out; }
    .option-btn.incorrect { border-color: var(--color-error); background: var(--color-incorrect-bg); animation: shake 0.4s ease-out; }
    @keyframes pulseSuccess { 0% { transform: scale(1); } 50% { transform: scale(1.02); } 100% { transform: scale(1); } }
    @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
    .option-letter { width: 32px; height: 32px; border-radius: var(--radius-full); background: var(--color-navy-200); color: var(--color-text-tertiary); font-family: var(--font-heading); font-weight: var(--font-bold); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .option-btn.selected .option-letter { background: var(--color-amber-500); color: var(--color-navy-900); }
    .option-btn.correct .option-letter { background: var(--color-success); color: white; }
    .option-btn.incorrect .option-letter { background: var(--color-error); color: white; }
    .option-text { flex: 1; font-size: var(--text-base); color: var(--color-text-primary); }
    .option-result { font-size: var(--text-sm); font-weight: var(--font-semibold); }
    .option-result.correct { color: var(--color-success); }
    .option-result.incorrect { color: var(--color-error); }

    /* Opponent Panel */
    .opponent-panel { position: fixed; top: 80px; right: var(--space-4); z-index: 5; width: 200px; background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); padding: var(--space-4); box-shadow: var(--shadow-xl); animation: slideInRight var(--transition-spring); }
    @keyframes slideInRight { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
    @media (max-width: 768px) { .opponent-panel { position: static; width: 100%; margin-bottom: var(--space-4); } }
    .opponent-header { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-3); padding-bottom: var(--space-3); border-bottom: 1px solid var(--color-border-light); }
    .opponent-avatar { width: 40px; height: 40px; border-radius: var(--radius-full); overflow: hidden; background: var(--color-navy-200); }
    .opponent-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); font-size: var(--text-sm); }
    .opponent-status { font-size: var(--text-xs); color: var(--color-text-tertiary); }
    .opponent-progress { display: flex; flex-direction: column; gap: var(--space-2); }
    .opponent-question { display: flex; align-items: center; justify-content: space-between; font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); }
    .opponent-bar { height: 6px; background: var(--color-bg-tertiary); border-radius: var(--radius-full); overflow: hidden; }
    .opponent-fill { height: 100%; background: linear-gradient(90deg, var(--color-navy-500), var(--color-navy-700)); border-radius: var(--radius-full); transition: width var(--transition-fast); }

    /* Result Modal */
    .result-overlay { position: fixed; inset: 0; z-index: 100; background: var(--color-bg-overlay); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: var(--space-4); animation: fadeIn var(--transition-base); }
    .result-modal { width: 100%; max-width: 480px; background: var(--color-bg-card); border-radius: var(--radius-2xl); padding: var(--space-8); box-shadow: var(--shadow-2xl); animation: scaleIn var(--transition-spring); text-align: center; }
    @keyframes scaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
    .result-icon { width: 80px; height: 80px; margin: 0 auto var(--space-4); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; }
    .result-icon.win { background: var(--color-correct-bg); color: var(--color-success); }
    .result-icon.loss { background: var(--color-incorrect-bg); color: var(--color-error); }
    .result-icon.draw { background: var(--color-warning-bg); color: var(--color-warning); }
    .result-title { font-family: var(--font-heading); font-size: var(--text-3xl); font-weight: var(--font-extrabold); color: var(--color-text-primary); margin-bottom: var(--space-2); }
    .result-subtitle { color: var(--color-text-secondary); margin-bottom: var(--space-6); }
    .result-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); margin-bottom: var(--space-6); padding: var(--space-4); background: var(--color-bg-secondary); border-radius: var(--radius-xl); }
    .result-stat { text-align: center; }
    .result-stat-value { font-family: var(--font-heading); font-size: var(--text-2xl); font-weight: var(--font-extrabold); color: var(--color-text-primary); }
    .result-stat-label { font-size: var(--text-xs); font-family: var(--font-mono); color: var(--color-text-tertiary); text-transform: uppercase; }
    .result-xp { display: flex; align-items: center; justify-content: center; gap: var(--space-2); margin-bottom: var(--space-6); padding: var(--space-3); background: linear-gradient(135deg, var(--color-amber-100), var(--color-amber-50)); border-radius: var(--radius-xl); color: var(--color-navy-900); font-family: var(--font-heading); font-weight: var(--font-bold); font-size: var(--text-lg); }
    .result-xp svg { width: 24px; height: 24px; }
    .result-actions { display: flex; gap: var(--space-3); justify-content: center; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding: var(--space-3) var(--space-6); font-family: var(--font-heading); font-weight: var(--font-semibold); border-radius: var(--radius-xl); border: none; cursor: pointer; transition: all var(--transition-fast); min-height: 52px; }
    .btn-primary { background: linear-gradient(135deg, var(--color-navy-900), var(--color-navy-700)); color: white; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .btn-secondary { background: var(--color-bg-secondary); color: var(--color-text-primary); border: 1px solid var(--color-border-light); }
    .btn-secondary:hover { background: var(--color-bg-tertiary); }

    /* Matchmaking Screen */
    .matchmaking-screen { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; padding: var(--space-4); text-align: center; }
    .matchmaking-spinner { width: 80px; height: 80px; border: 4px solid var(--color-border-light); border-top-color: var(--color-amber-500); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: var(--space-6); }
    .matchmaking-title { font-family: var(--font-heading); font-size: clamp(var(--text-2xl), 5vw, var(--text-4xl)); font-weight: var(--font-extrabold); color: var(--color-text-primary); margin-bottom: var(--space-2); }
    .matchmaking-subtitle { color: var(--color-text-secondary); font-size: var(--text-lg); margin-bottom: var(--space-8); }
    .matchmaking-category { display: inline-flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); background: var(--color-bg-secondary); border-radius: var(--radius-pill); font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .matchmaking-cancel { margin-top: var(--space-6); padding: var(--space-3) var(--space-6); background: var(--color-error-bg); color: var(--color-error); border: 1px solid var(--color-error-border); border-radius: var(--radius-pill); font-family: var(--font-heading); font-weight: var(--font-semibold); cursor: pointer; transition: all var(--transition-fast); }
    .matchmaking-cancel:hover { background: var(--color-error); color: white; }
    .matchmaking-found { animation: pulse 1s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }

    /* Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      .question-card, .result-modal, .opponent-panel, .matchmaking-spinner { animation: none !important; transition: none !important; }
      .timer-progress { transition: none !important; }
    }
  `;
  document.head.appendChild(style);
}

type GameState = 'matchmaking' | 'playing' | 'answering' | 'result' | 'finished';

interface Question {
  id: string;
  category: string;
  text: string;
  options: string[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

interface Opponent {
  id: string;
  nickname: string;
  avatarId: string;
  currentQuestion: number;
  score: number;
  answered: boolean;
}

export class GamePage {
  private container: HTMLElement;
  private categoryId: string;
  private state: GameState = 'matchmaking';
  private questions: Question[] = [];
  private currentQuestionIndex = 0;
  private selectedAnswer: number | null = null;
  private playerScore = 0;
  private playerCorrect = 0;
  private playerStreak = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private timeLeft = 15;
  private opponent: Opponent | null = null;
  private matchmakingInterval: ReturnType<typeof setInterval> | null = null;
  private startTime = Date.now();

  constructor(container: HTMLElement, categoryId: string) {
    this.container = container;
    this.categoryId = categoryId;
    this.init();
  }

  private async init(): Promise<void> {
    this.renderMatchmaking();
    await this.startMatchmaking();
  }

  private renderMatchmaking(): void {
    const cat = getCategory(this.categoryId);
    this.container.innerHTML = `
      <div class="matchmaking-screen" role="status" aria-live="polite" aria-label="Eşleşme aranıyor">
        <div class="matchmaking-spinner" aria-hidden="true"></div>
        <h1 class="matchmaking-title">Rakip Aranıyor</h1>
        <p class="matchmaking-subtitle">${cat?.name || 'Bu kategori'} için uygun bir oyuncu bulunuyor...</p>
        <div class="matchmaking-category">
          <span style="font-size: 1.5rem;">${cat?.icon || '🎮'}</span>
          <span>${cat?.name || 'Bilinmeyen'}</span>
        </div>
        <button class="matchmaking-cancel" id="cancel-matchmaking" type="button">İptal Et</button>
      </div>
    `;

    this.container.querySelector('#cancel-matchmaking')?.addEventListener('click', () => {
      this.cancelMatchmaking();
    });
  }

  private async startMatchmaking(): Promise<void> {
    // Simulate matchmaking - in real app would use Supabase Realtime
    this.matchmakingInterval = setInterval(() => {
      // 30% chance to find match each second
      if (Math.random() < 0.3) {
        this.findMatch();
      }
    }, 1000);

    // Fallback: auto-match after 5 seconds
    setTimeout(() => {
      if (this.state === 'matchmaking') {
        this.findMatch();
      }
    }, 5000);
  }

  private findMatch(): void {
    if (this.matchmakingInterval) {
      clearInterval(this.matchmakingInterval);
      this.matchmakingInterval = null;
    }

    // Create mock opponent
    const avatars = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4', 'avatar-5', 'avatar-6', 'avatar-7', 'avatar-8'];
    const nicknames = ['QuizMaster', 'TriviaKing', 'BrainStorm', 'QuizWhiz', 'MindBender', 'FactHunter', 'KnowledgeSeeker', 'Brainiac'];

    this.opponent = {
      id: `opp_${Date.now()}`,
      nickname: nicknames[Math.floor(Math.random() * nicknames.length)],
      avatarId: avatars[Math.floor(Math.random() * avatars.length)],
      currentQuestion: 0,
      score: 0,
      answered: false
    };

    this.loadQuestions();
    this.state = 'playing';
    this.renderGame();
  }

  private cancelMatchmaking(): void {
    if (this.matchmakingInterval) {
      clearInterval(this.matchmakingInterval);
      this.matchmakingInterval = null;
    }
    window.history.back();
  }

  private loadQuestions(): void {
    this.questions = getRandomQuestions(this.categoryId, 5);
    this.currentQuestionIndex = 0;
    this.playerScore = 0;
    this.playerCorrect = 0;
    this.playerStreak = 0;
    this.startTime = Date.now();
  }

  private renderGame(): void {
    const cat = getCategory(this.categoryId);
    const question = this.questions[this.currentQuestionIndex];

    this.container.innerHTML = `
      <header class="game-header" role="banner">
        <div class="game-category">
          <span class="game-category-badge" style="background: ${cat?.color || 'var(--color-amber-500)'};">${cat?.icon || '🎮'}</span>
          <span class="game-category-name">${cat?.name || 'Oyun'}</span>
        </div>
        <div class="game-timer">
          <div class="timer-circle" aria-label="${this.timeLeft} saniye kaldı" role="timer">
            <svg class="timer-svg" viewBox="0 0 100 100">
              <circle class="timer-bg" cx="50" cy="50" r="45"/>
              <circle class="timer-progress" id="timer-progress" cx="50" cy="50" r="45"/>
            </svg>
            <div class="timer-text" id="timer-text">${this.timeLeft}</div>
          </div>
        </div>
        <div class="game-score">
          <div class="score-item score-correct" title="Doğru">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            <span id="score-correct">${this.playerCorrect}</span>
          </div>
          <div class="score-item score-incorrect" title="Yanlış">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            <span id="score-incorrect">${this.currentQuestionIndex - this.playerCorrect}</span>
          </div>
          <div class="score-item score-streak" title="Seri">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22V12"/><path d="M17 17V12"/><path d="M7 17V12"/></svg>
            <span id="score-streak">${this.playerStreak}</span>
          </div>
        </div>
      </header>

      <main class="game-main" role="main">
        <article class="question-card" id="question-card" aria-live="polite">
          <header class="question-header">
            <span class="question-number">Soru ${this.currentQuestionIndex + 1} / 5</span>
            <span class="question-skip" id="skip-btn" style="display: none;">Atla</span>
          </header>
          <h2 class="question-text" id="question-text">${question.text}</h2>
          <div class="options-grid" id="options-grid" role="radiogroup" aria-label="Seçenekler">
            ${question.options.map((opt, i) => `
              <button class="option-btn" data-index="${i}" role="radio" aria-checked="false" tabindex="0">
                <span class="option-letter">${String.fromCharCode(65 + i)}</span>
                <span class="option-text">${opt}</span>
                <span class="option-result" aria-hidden="true"></span>
              </button>
            `).join('')}
          </div>
        </article>
      </main>

      ${this.opponent ? this.renderOpponentPanel() : ''}
    `;

    this.bindGameEvents();
    this.startTimer();
    this.simulateOpponent();
  }

  private renderOpponentPanel(): string {
    if (!this.opponent) return '';
    const avatar = getAvatarById(this.opponent.avatarId);
    return `
      <aside class="opponent-panel" aria-label="Rakip bilgisi">
        <div class="opponent-header">
          <div class="opponent-avatar" aria-hidden="true">${avatar?.svg || ''}</div>
          <div>
            <div class="opponent-name">${this.opponent.nickname}</div>
            <div class="opponent-status">Soru ${this.opponent.currentQuestion + 1} / 5</div>
          </div>
        </div>
        <div class="opponent-progress">
          <div class="opponent-question">
            <span>İlerleme</span>
            <span>${this.opponent.currentQuestion}/5</span>
          </div>
          <div class="opponent-bar">
            <div class="opponent-fill" id="opponent-fill" style="width: ${(this.opponent.currentQuestion / 5) * 100}%"></div>
          </div>
        </div>
      </aside>
    `;
  }

  private bindGameEvents(): void {
    // Option buttons
    this.container.querySelectorAll<HTMLButtonElement>('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => this.selectAnswer(parseInt(btn.getAttribute('data-index')!)));
      btn.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.selectAnswer(parseInt(btn.getAttribute('data-index')!));
        }
      });
    });

    // Keyboard shortcuts 1-4
    const handleKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        this.selectAnswer(parseInt(e.key) - 1);
      }
    };
    document.addEventListener('keydown', handleKey);
    this.container.dataset.keyHandler = 'true';

    // Cleanup on unmount
    const observer = new MutationObserver(() => {
      if (!document.body.contains(this.container)) {
        document.removeEventListener('keydown', handleKey);
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  private selectAnswer(index: number): void {
    if (this.state !== 'playing' || this.selectedAnswer !== null) return;

    this.selectedAnswer = index;
    this.stopTimer();

    const question = this.questions[this.currentQuestionIndex];
    const isCorrect = index === question.correctIndex;
    const buttons = this.container.querySelectorAll('.option-btn');

    // Disable all buttons
    buttons.forEach(btn => {
      btn.setAttribute('disabled', 'true');
      btn.setAttribute('aria-disabled', 'true');
    });

    // Show correct/incorrect
    buttons.forEach((btn, i) => {
      const btnEl = btn as HTMLElement;
      if (i === question.correctIndex) {
        btnEl.classList.add('correct');
        btnEl.querySelector('.option-result')!.textContent = ' ✓ Doğru';
        btnEl.querySelector('.option-result')!.className = 'option-result correct';
      } else if (i === index && !isCorrect) {
        btnEl.classList.add('incorrect');
        btnEl.querySelector('.option-result')!.textContent = ' ✗ Yanlış';
        btnEl.querySelector('.option-result')!.className = 'option-result incorrect';
      }
    });

    // Update score
    if (isCorrect) {
      this.playerCorrect++;
      this.playerStreak++;
      const basePoints = 100;
      const timeBonus = Math.round((this.timeLeft / 15) * 50);
      const streakBonus = this.playerStreak * 10;
      this.playerScore += basePoints + timeBonus + streakBonus;
    } else {
      this.playerStreak = 0;
    }

    this.updateScoreDisplay();

    // Simulate opponent answer
    this.simulateOpponentAnswer(isCorrect);

    // Move to next question after delay
    setTimeout(() => this.nextQuestion(), 2000);
  }

  private simulateOpponentAnswer(playerCorrect: boolean): void {
    if (!this.opponent) return;

    // 70% chance opponent gets it right
    const opponentCorrect = Math.random() < 0.7;
    this.opponent.answered = true;
    this.opponent.currentQuestion++;

    if (opponentCorrect) {
      this.opponent.score += 100 + Math.floor(Math.random() * 50);
    }

    this.updateOpponentPanel();
  }

  private simulateOpponent(): void {
    // Opponent progresses automatically
    if (this.opponent && this.state === 'playing') {
      const progressInterval = setInterval(() => {
        if (this.state !== 'playing' || this.currentQuestionIndex >= 4) {
          clearInterval(progressInterval);
          return;
        }
        // Opponent moves to next question slightly slower than player
        if (this.opponent && this.opponent.currentQuestion <= this.currentQuestionIndex) {
          this.opponent.currentQuestion = Math.min(this.opponent.currentQuestion + 1, 5);
          this.updateOpponentPanel();
        }
      }, 3000);
    }
  }

  private updateOpponentPanel(): void {
    if (!this.opponent) return;
    const fill = this.container.querySelector('#opponent-fill') as HTMLElement;
    const status = this.container.querySelector('.opponent-status');
    if (fill) fill.style.width = `${(this.opponent.currentQuestion / 5) * 100}%`;
    if (status) status.textContent = `Soru ${Math.min(this.opponent.currentQuestion + 1, 5)} / 5`;
  }

  private nextQuestion(): void {
    this.currentQuestionIndex++;
    this.selectedAnswer = null;
    this.timeLeft = 15;

    if (this.currentQuestionIndex >= this.questions.length) {
      this.finishGame();
      return;
    }

    this.renderGame();
  }

  private finishGame(): void {
    this.state = 'finished';
    this.stopTimer();

    // Determine result
    const isWin = this.playerScore > (this.opponent?.score || 0);
    const isDraw = this.playerScore === (this.opponent?.score || 0);

    // Calculate XP
    const xpEarned = calculateXPEarned(
      this.playerCorrect,
      5,
      isWin,
      this.playerStreak,
      this.playerCorrect === 5,
      false // first daily
    );

    // Update stats
    updateStatsAfterGame(
      this.categoryId,
      isWin,
      this.playerScore,
      500, // max possible score
      this.playerCorrect,
      5,
      xpEarned
    ).then(newStats => {
      // Add to history
      addGameToHistory({
        gameId: `game_${Date.now()}`,
        category: this.categoryId,
        mode: 'versus',
        score: this.playerScore,
        maxScore: 500,
        correctAnswers: this.playerCorrect,
        totalQuestions: 5,
        rank: isWin ? 1 : isDraw ? 0 : 2,
        opponent: this.opponent ? { nickname: this.opponent.nickname, avatarId: this.opponent.avatarId } : undefined,
        duration: Date.now() - this.startTime,
        xpEarned,
        playedAt: Date.now()
      });
    });

    this.showResult(isWin, isDraw, xpEarned);
  }

  private showResult(isWin: boolean, isDraw: boolean, xpEarned: number): void {
    const cat = getCategory(this.categoryId);

    this.container.innerHTML = `
      <div class="result-overlay" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div class="result-modal">
          <div class="result-icon ${isWin ? 'win' : isDraw ? 'draw' : 'loss'}" aria-hidden="true">
            ${isWin ? '🏆' : isDraw ? '🤝' : '💀'}
          </div>
          <h1 id="result-title" class="result-title">${isWin ? 'Kazandın!' : isDraw ? 'Berabere!' : 'Kaybettin!'}</h1>
          <p class="result-subtitle">${cat?.name} kategorisinde ${isWin ? 'rakibini yendin' : isDraw ? 'berabere kaldın' : 'rakip kazandi'}.</p>

          <div class="result-stats">
            <div class="result-stat">
              <div class="result-stat-value">${this.playerScore}</div>
              <div class="result-stat-label">Skorun</div>
            </div>
            <div class="result-stat">
              <div class="result-stat-value">${this.opponent?.score || 0}</div>
              <div class="result-stat-label">Rakip Skoru</div>
            </div>
            <div class="result-stat">
              <div class="result-stat-value">${this.playerCorrect}/5</div>
              <div class="result-stat-label">Doğru Cevap</div>
            </div>
          </div>

          <div class="result-xp">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span>+${xpEarned} XP kazandın!</span>
          </div>

          <div class="result-actions">
            <button class="btn btn-primary" id="play-again-btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              Tekrar Oyna
            </button>
            <button class="btn btn-secondary" id="lobby-btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
              Lobiye Dön
            </button>
          </div>
        </div>
      </div>
    `;

    this.container.querySelector('#play-again-btn')?.addEventListener('click', () => {
      this.loadQuestions();
      this.state = 'playing';
      this.currentQuestionIndex = 0;
      this.playerScore = 0;
      this.playerCorrect = 0;
      this.playerStreak = 0;
      this.startTime = Date.now();
      this.renderGame();
    });

    this.container.querySelector('#lobby-btn')?.addEventListener('click', () => {
      window.history.pushState({}, '', toAppPath('/'));
      window.dispatchEvent(new CustomEvent('matchat:route-change', { detail: { route: '/' } }));
    });
  }

  private startTimer(): void {
    this.timeLeft = 15;
    this.updateTimerDisplay();

    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();

      if (this.timeLeft <= 0) {
        this.stopTimer();
        this.timeUp();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private updateTimerDisplay(): void {
    const progress = this.container.querySelector('#timer-progress') as SVGCircleElement;
    const text = this.container.querySelector('#timer-text') as HTMLElement;
    const circumference = 2 * Math.PI * 45; // 283

    if (progress && text) {
      const offset = circumference * (1 - this.timeLeft / 15);
      progress.style.strokeDashoffset = String(offset);
      progress.classList.toggle('warning', this.timeLeft <= 5);
      progress.classList.toggle('danger', this.timeLeft <= 3);
      text.textContent = String(this.timeLeft);
    }
  }

  private timeUp(): void {
    // Auto-select no answer (treated as incorrect)
    this.selectAnswer(-1);
  }

  private updateScoreDisplay(): void {
    const correctEl = this.container.querySelector('#score-correct');
    const incorrectEl = this.container.querySelector('#score-incorrect');
    const streakEl = this.container.querySelector('#score-streak');

    if (correctEl) correctEl.textContent = String(this.playerCorrect);
    if (incorrectEl) incorrectEl.textContent = String(this.currentQuestionIndex - this.playerCorrect + 1);
    if (streakEl) streakEl.textContent = String(this.playerStreak);
  }

  destroy(): void {
    this.stopTimer();
    if (this.matchmakingInterval) clearInterval(this.matchmakingInterval);
  }
}

export function createGamePage(container: HTMLElement, categoryId: string): GamePage {
  return new GamePage(container, categoryId);
}