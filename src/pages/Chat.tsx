/* ==========================================================================
   MATCHAT — CHAT PAGE (Stub)
   ========================================================================== */

import '../design-tokens.css';
import { db } from '../store/game';
import { getAvatarById } from '../avatars';

const styleId = 'chat-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .chat-page { display: flex; flex-direction: column; height: 100%; min-height: 60vh; }
    .chat-header { text-align: center; padding: var(--space-4) 0; border-bottom: 1px solid var(--color-border-light); margin-bottom: var(--space-6); }
    .chat-title { font-family: var(--font-heading); font-size: clamp(var(--text-3xl), 5vw, var(--text-5xl)); font-weight: var(--font-extrabold); background: linear-gradient(135deg, var(--color-navy-900), var(--color-amber-600)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
    .chat-layout { display: flex; flex: 1; gap: var(--space-4); }
    .chat-sidebar { width: 320px; flex-shrink: 0; background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; display: flex; flex-direction: column; }
    .chat-sidebar-header { padding: var(--space-4); border-bottom: 1px solid var(--color-border-light); font-family: var(--font-heading); font-weight: var(--font-bold); color: var(--color-text-primary); }
    .chat-room-list { flex: 1; overflow-y: auto; padding: var(--space-2); }
    .chat-room-item { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-lg); cursor: pointer; transition: all var(--transition-fast); margin-bottom: var(--space-1); }
    .chat-room-item:hover { background: var(--color-bg-secondary); }
    .chat-room-item.active { background: var(--color-amber-50); border: 1px solid var(--color-amber-200); }
    .chat-room-avatar { width: 44px; height: 44px; border-radius: var(--radius-full); overflow: hidden; flex-shrink: 0; background: var(--color-navy-200); }
    .chat-room-info { flex: 1; min-width: 0; }
    .chat-room-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .chat-room-preview { font-size: var(--text-xs); color: var(--color-text-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .chat-room-unread { width: 20px; height: 20px; border-radius: var(--radius-full); background: var(--color-amber-500); color: var(--color-navy-900); font-size: var(--text-xs); font-weight: var(--font-bold); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .chat-main { flex: 1; display: flex; flex-direction: column; background: var(--color-bg-card); border: 1px solid var(--color-border-light); border-radius: var(--radius-2xl); overflow: hidden; }
    .chat-header-main { padding: var(--space-4); border-bottom: 1px solid var(--color-border-light); display: flex; align-items: center; gap: var(--space-3); }
    .chat-header-avatar { width: 44px; height: 44px; border-radius: var(--radius-full); overflow: hidden; background: var(--color-navy-200); }
    .chat-header-info { flex: 1; }
    .chat-header-name { font-family: var(--font-heading); font-weight: var(--font-semibold); color: var(--color-text-primary); }
    .chat-header-status { font-size: var(--text-xs); color: var(--color-text-tertiary); }
    .chat-messages { flex: 1; overflow-y: auto; padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); }
    .message { display: flex; gap: var(--space-2); max-width: 80%; }
    .message.own { align-self: flex-end; flex-direction: row-reverse; }
    .message-avatar { width: 32px; height: 32px; border-radius: var(--radius-full); overflow: hidden; flex-shrink: 0; background: var(--color-navy-200); }
    .message-content { background: var(--color-bg-secondary); padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); }
    .message.own .message-content { background: linear-gradient(135deg, var(--color-amber-400), var(--color-amber-500)); color: var(--color-navy-900); }
    .message-sender { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-tertiary); margin-bottom: 2px; }
    .message.own .message-sender { color: rgba(15, 23, 42, 0.6); }
    .message-text { line-height: var(--leading-relaxed); }
    .message-time { font-size: var(--text-xs); color: var(--color-text-tertiary); text-align: right; margin-top: 2px; }
    .chat-input-area { padding: var(--space-4); border-top: 1px solid var(--color-border-light); }
    .chat-input-form { display: flex; gap: var(--space-2); }
    .chat-input { flex: 1; padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border-medium); border-radius: var(--radius-pill); background: var(--color-bg-primary); color: var(--color-text-primary); font-family: inherit; font-size: var(--text-base); }
    .chat-input:focus { outline: none; border-color: var(--color-border-focus); box-shadow: var(--shadow-glow); }
    .chat-send-btn { width: 48px; height: 48px; border-radius: var(--radius-full); background: linear-gradient(135deg, var(--color-navy-900), var(--color-navy-700)); color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all var(--transition-fast); }
    .chat-send-btn:hover { transform: scale(1.05); }
    .empty-chat { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--color-text-tertiary); text-align: center; padding: var(--space-8); }
    .empty-chat svg { width: 80px; height: 80px; margin-bottom: var(--space-4); opacity: 0.4; }
    @media (max-width: 768px) { .chat-sidebar { display: none; } }
  `;
  document.head.appendChild(style);
}

export class ChatPage {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="chat-page">
        <header class="chat-header">
          <h1 class="chat-title">Sohbet</h1>
        </header>
        <div class="chat-layout">
          <aside class="chat-sidebar" aria-label="Sohbet odaları">
            <div class="chat-sidebar-header">Odalar</div>
            <nav class="chat-room-list" id="room-list">
              <button class="chat-room-item active" data-room="lobby">
                <div class="chat-room-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="16" cy="7" r="4"/></svg></div>
                <div class="chat-room-info">
                  <div class="chat-room-name">Genel Lobi</div>
                  <div class="chat-room-preview">Herkes buraya yazabilir</div>
                </div>
              </button>
              <button class="chat-room-item" data-room="help">
                <div class="chat-room-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></div>
                <div class="chat-room-info">
                  <div class="chat-room-name">Yardım & Destek</div>
                  <div class="chat-room-preview">Sorularınız için</div>
                </div>
              </button>
            </nav>
          </aside>
          <main class="chat-main">
            <header class="chat-header-main">
              <div class="chat-header-avatar" id="current-room-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="16" cy="7" r="4"/></svg></div>
              <div class="chat-header-info">
                <div class="chat-header-name" id="current-room-name">Genel Lobi</div>
                <div class="chat-header-status" id="current-room-status">124 çevrimiçi</div>
              </div>
            </header>
            <div class="chat-messages" id="messages" role="log" aria-live="polite">
              <div class="empty-chat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <h3 style="font-family: var(--font-heading); color: var(--color-text-secondary); margin-bottom: var(--space-2);">Henüz mesaj yok</h3>
                <p>İlk mesajı sen at!</p>
              </div>
            </div>
            <form class="chat-input-area" id="chat-form">
              <div class="chat-input-form">
                <input type="text" class="chat-input" id="chat-input" placeholder="Mesaj yaz..." aria-label="Mesaj yaz" autocomplete="off" required>
                <button type="submit" class="chat-send-btn" aria-label="Gönder">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    `;
  }

  destroy(): void {}
}

export function createChatPage(container: HTMLElement): ChatPage {
  return new ChatPage(container);
}