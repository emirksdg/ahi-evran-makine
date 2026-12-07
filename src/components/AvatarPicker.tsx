/* ==========================================================================
   MATCHAT — AVATAR PICKER (Procedural)
   Fullscreen modal for initial profile creation
   Uses procedural avatar engine — 20 unique generated avatars
   ========================================================================== */

import { generateAvatar, generateAvatarSet, AVATAR_PALETTES } from '../avatar-engine';
import { initializeGuestProfile } from '../store/game';
import '../design-tokens.css';

// Styles injected once
const styleId = 'avatar-picker-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .avatar-picker-overlay {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--overlay-bg);
      backdrop-filter: blur(var(--overlay-blur));
      animation: fadeIn var(--duration-base) var(--ease-out);
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .avatar-picker-modal {
      width: 100%;
      max-width: 560px;
      margin: var(--space-4);
      background: var(--bg-card);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-2xl);
      box-shadow: var(--shadow-xl);
      padding: var(--space-8);
      animation: slideUp var(--duration-slow) var(--ease-spring);
      max-height: 90vh;
      overflow-y: auto;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(24px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .avatar-picker-header {
      text-align: center;
      margin-bottom: var(--space-6);
    }
    .avatar-picker-title {
      font-family: var(--font-display);
      font-size: var(--text-3xl);
      font-weight: 800;
      color: var(--fg-primary);
      margin-bottom: var(--space-2);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .avatar-picker-subtitle {
      color: var(--fg-secondary);
      font-size: var(--text-base);
      line-height: 1.6;
    }

    .nickname-field {
      margin-bottom: var(--space-6);
    }
    .nickname-label {
      display: block;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--fg-primary);
      margin-bottom: var(--space-2);
    }
    .nickname-input {
      width: 100%;
      padding: var(--space-3) var(--space-4);
      font-size: var(--text-lg);
      font-family: var(--font-display);
      font-weight: 600;
      text-align: center;
      border: 2px solid var(--border-default);
      border-radius: var(--radius-xl);
      background: var(--bg-input);
      color: var(--fg-primary);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .nickname-input:focus {
      outline: none;
      border-color: var(--accent-cyan);
      box-shadow: 0 0 0 3px rgba(14, 165, 196, 0.15);
    }
    .nickname-input::placeholder {
      color: var(--fg-muted);
      font-weight: 400;
    }
    .nickname-error {
      display: none;
      color: var(--accent-rose);
      font-size: var(--text-sm);
      margin-top: var(--space-1);
      text-align: center;
    }
    .nickname-input.invalid + .nickname-error {
      display: block;
      animation: shake var(--duration-base) var(--ease-out);
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }

    .avatar-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: var(--space-3);
      margin-bottom: var(--space-6);
    }
    @media (max-width: 520px) {
      .avatar-grid { grid-template-columns: repeat(4, 1fr); gap: var(--space-2); }
    }
    @media (max-width: 420px) {
      .avatar-grid { grid-template-columns: repeat(3, 1fr); }
    }

    .avatar-option {
      position: relative;
      aspect-ratio: 1;
      border: 3px solid transparent;
      border-radius: var(--radius-xl);
      cursor: pointer;
      transition: all var(--duration-base) var(--ease-spring);
      background: var(--bg-base);
      overflow: hidden;
    }
    .avatar-option::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      opacity: 0;
      border-radius: var(--radius-xl);
      transition: opacity var(--duration-base) var(--ease-out);
      z-index: -1;
    }
    .avatar-option:hover {
      transform: scale(1.06);
      border-color: var(--border-strong);
      box-shadow: var(--shadow-lg);
    }
    .avatar-option:hover::before { opacity: 0.15; }
    .avatar-option.selected {
      border-color: var(--accent-amber);
      box-shadow: var(--shadow-glow-amber), var(--shadow-lg);
      transform: scale(1.1);
    }
    .avatar-option.selected::before { opacity: 0.25; }
    .avatar-option canvas {
      width: 100%;
      height: 100%;
      display: block;
      border-radius: calc(var(--radius-xl) - 3px);
    }
    .avatar-option .palette-badge {
      position: absolute;
      bottom: 4px;
      right: 4px;
      padding: 2px 6px;
      font-size: 9px;
      font-family: var(--font-mono);
      font-weight: 600;
      background: rgba(11, 14, 20, 0.9);
      color: var(--accent-amber);
      border-radius: var(--radius-full);
      backdrop-filter: blur(8px);
      opacity: 0;
      transform: translateY(8px);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .avatar-option:hover .palette-badge,
    .avatar-option.selected .palette-badge {
      opacity: 1;
      transform: translateY(0);
    }

    .avatar-picker-footer {
      display: flex;
      gap: var(--space-3);
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-6);
      font-size: var(--text-base);
      font-weight: 600;
      font-family: var(--font-display);
      border-radius: var(--radius-xl);
      border: none;
      cursor: pointer;
      transition: all var(--duration-fast) var(--ease-out);
      min-height: 52px;
      min-width: 140px;
    }
    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none !important;
    }
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      color: var(--fg-inverse);
      box-shadow: var(--shadow-glow-cyan);
    }
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: var(--shadow-glow-cyan), var(--shadow-lg);
    }
    .btn-primary:active:not(:disabled) {
      transform: translateY(0) scale(0.98);
    }
    .btn-secondary {
      background: var(--bg-elevated);
      color: var(--fg-primary);
      border: 2px solid var(--border-default);
    }
    .btn-secondary:hover:not(:disabled) {
      background: var(--bg-hover);
      border-color: var(--border-strong);
    }

    .random-hint {
      display: block;
      text-align: center;
      margin-top: var(--space-4);
      font-size: var(--text-sm);
      color: var(--fg-muted);
    }
    .random-hint kbd {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      background: var(--bg-elevated);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-default);
      color: var(--fg-secondary);
    }

    /* Reduced motion */
    @media (prefers-reduced-motion: reduce) {
      .avatar-picker-modal, .avatar-picker-overlay, .avatar-option, .btn {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export interface AvatarPickerOptions {
  onComplete: (profile: { id: string; nickname: string; avatarId: string }) => void;
}

export function createAvatarPicker(options: AvatarPickerOptions): HTMLElement {
  const { onComplete } = options;

  // Generate 20 unique procedural avatars
  const avatarSet = generateAvatarSet(20, 'matchat-picker');
  let selectedIndex = 0;
  let nickname = '';

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'avatar-picker-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'picker-title');

  // Create modal
  const modal = document.createElement('div');
  modal.className = 'avatar-picker-modal';

  // Header
  const header = document.createElement('header');
  header.className = 'avatar-picker-header';
  header.innerHTML = `
    <h1 id="picker-title" class="avatar-picker-title">Matchat'e Hoş Geldin</h1>
    <p class="avatar-picker-subtitle">Oynamaya başlamak için bir takma ad seç ve avatarını belirle</p>
  `;

  // Nickname field
  const nicknameField = document.createElement('div');
  nicknameField.className = 'nickname-field';
  nicknameField.innerHTML = `
    <label for="nickname-input" class="nickname-label">Takma Ad (zorunlu)</label>
    <input
      type="text"
      id="nickname-input"
      class="nickname-input"
      placeholder="En az 2 karakter"
      maxlength="20"
      autocomplete="username"
      aria-describedby="nickname-error"
      required
    >
    <span id="nickname-error" class="nickname-error" aria-live="polite">En az 2 karakter gir</span>
  `;

  const nicknameInput = nicknameField.querySelector<HTMLInputElement>('#nickname-input')!;
  const nicknameError = nicknameField.querySelector<HTMLElement>('#nickname-error')!;

  // Avatar grid
  const avatarGrid = document.createElement('div');
  avatarGrid.className = 'avatar-grid';
  avatarGrid.setAttribute('role', 'radiogroup');
  avatarGrid.setAttribute('aria-label', 'Avatar seç');

  avatarSet.forEach((avatar, index) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'avatar-option' + (index === selectedIndex ? ' selected' : '');
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', index === selectedIndex ? 'true' : 'false');
    option.setAttribute('aria-label', `Avatar ${index + 1}: ${avatar.palette.name}`);
    option.dataset.index = String(index);

    option.appendChild(avatar.canvas);

    const badge = document.createElement('span');
    badge.className = 'palette-badge';
    badge.textContent = avatar.palette.name;
    option.appendChild(badge);

    option.style.animationDelay = `${index * 25}ms`;
    option.style.animation = 'fadeInUp 0.4s ease-out backwards';

    option.addEventListener('click', () => selectAvatar(index));

    option.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectAvatar(index);
      }
    });

    avatarGrid.appendChild(option);
  });

  // Add keyframe for avatar options
  if (!document.getElementById('avatar-option-anim')) {
    const animStyle = document.createElement('style');
    animStyle.id = 'avatar-option-anim';
    animStyle.textContent = `
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(animStyle);
  }

  // Footer
  const footer = document.createElement('footer');
  footer.className = 'avatar-picker-footer';
  footer.innerHTML = `
    <button type="button" class="btn btn-secondary" id="random-btn">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 4 21 8 17 12"></polyline><line x1="3" y1="20" x2="21" y2="20"></line><polyline points="7 20 3 16 7 12"></polyline><line x1="21" y1="4" x2="3" y2="4"></line></svg>
      Rastgele
    </button>
    <button type="button" class="btn btn-primary" id="start-btn" disabled>
      Oyuna Başla
    </button>
  `;

  const randomBtn = footer.querySelector<HTMLButtonElement>('#random-btn')!;
  const startBtn = footer.querySelector<HTMLButtonElement>('#start-btn')!;

  // Assemble
  modal.append(header, nicknameField, avatarGrid, footer);
  overlay.appendChild(modal);

  // Event handlers
  function selectAvatar(index: number) {
    selectedIndex = index;
    avatarGrid.querySelectorAll<HTMLElement>('.avatar-option').forEach((opt, i) => {
      const isSelected = i === index;
      opt.classList.toggle('selected', isSelected);
      opt.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });
    validate();
  }

  function validate() {
    const valid = nickname.trim().length >= 2;
    startBtn.disabled = !valid;
    nicknameInput.classList.toggle('invalid', nickname.trim().length > 0 && nickname.trim().length < 2);
    nicknameError.textContent = nickname.trim().length > 0 && nickname.trim().length < 2
      ? 'En az 2 karakter gir'
      : 'En az 2 karakter';
  }

  nicknameInput.addEventListener('input', () => {
    nickname = nicknameInput.value.trim();
    validate();
  });

  nicknameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !startBtn.disabled) {
      submit();
    }
  });

  randomBtn.addEventListener('click', () => {
    selectAvatar(Math.floor(Math.random() * avatarSet.length));
    nicknameInput.focus();
  });

  startBtn.addEventListener('click', submit);

  async function submit() {
    if (nickname.trim().length < 2) return;

    startBtn.disabled = true;
    startBtn.textContent = 'Hazırlanıyor...';

    try {
      const selectedAvatar = avatarSet[selectedIndex];
      // Store avatar as data URL in localStorage for later use
      const avatarDataUrl = selectedAvatar.dataUrl;
      localStorage.setItem('matchat-avatar-' + nickname.trim(), avatarDataUrl);

      const profile = await initializeGuestProfile(nickname.trim(), `generated-${selectedIndex}`);
      overlay.remove();
      onComplete({ id: profile.id, nickname: profile.nickname, avatarId: profile.avatarId });
    } catch (err) {
      console.error('Profile creation failed:', err);
      startBtn.disabled = false;
      startBtn.textContent = 'Oyuna Başla';
      nicknameError.textContent = 'Bir hata oluştu, tekrar dene';
      nicknameInput.classList.add('invalid');
    }
  }

  // Focus nickname input after render
  setTimeout(() => nicknameInput.focus(), 100);

  // Prevent background scroll
  document.body.style.overflow = 'hidden';
  overlay.addEventListener('remove', () => {
    document.body.style.overflow = '';
  }, { once: true });

  return overlay;
}

export function showAvatarPicker(options: AvatarPickerOptions): void {
  const picker = createAvatarPicker(options);
  document.body.appendChild(picker);
}