/* ==========================================================================
   MATCHAT — MAIN LAYOUT COMPONENT
   Header, Navigation, Footer, Theme Toggle (Glassmorphism + Midnight Slate)
   ========================================================================== */

import { ensureProfile, updateProfile, db, type GuestProfile } from '../store/game';
import { CATEGORIES } from '../store/game';
import '../design-tokens.css';
import './AvatarPicker.tsx';
import { showAvatarPicker } from './AvatarPicker.tsx';
import { generateAvatar, generateAvatarSet } from '../avatar-engine';
import { toAppPath } from '../lib/routes';
import { escapeHtml } from '../lib/dom';

// Styles injected once
const styleId = 'layout-styles';
if (!document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    /* ==========================================================================
       LAYOUT BASE
       ========================================================================== */
    .matchat-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--bg-deep);
      transition: background-color var(--duration-base) var(--ease-out), color var(--duration-base) var(--ease-out);
    }

    /* ==========================================================================
       HEADER — Glassmorphism
       ========================================================================== */
    .matchat-header {
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding: var(--space-3) var(--space-4);
      background: var(--glass-bg);
      backdrop-filter: blur(var(--overlay-blur));
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }

    @media (min-width: 768px) {
      .matchat-header { padding: var(--space-4) var(--space-6); }
    }
    @media (min-width: 1024px) {
      .matchat-header { padding: var(--space-4) var(--space-8); }
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex-shrink: 0;
    }

    .header-brand {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      text-decoration: none;
      color: inherit;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-xl);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      box-shadow: var(--shadow-glow-cyan);
      flex-shrink: 0;
    }
    .brand-mark svg { width: 24px; height: 24px; color: var(--fg-inverse); }

    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }
    .brand-name {
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 800;
      color: var(--fg-primary);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .brand-tagline {
      font-size: var(--text-xs);
      font-weight: 500;
      color: var(--fg-muted);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .header-nav {
      display: none;
      align-items: center;
      gap: var(--space-1);
      margin-left: var(--space-4);
      padding-left: var(--space-4);
      border-left: 1px solid var(--border-subtle);
    }
    @media (min-width: 768px) { .header-nav { display: flex; } }

    .nav-btn {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      font-size: var(--text-sm);
      font-weight: 600;
      font-family: var(--font-display);
      color: var(--fg-secondary);
      border-radius: var(--radius-pill);
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all var(--duration-fast) var(--ease-out);
      white-space: nowrap;
    }
    .nav-btn:hover {
      color: var(--fg-primary);
      background: var(--bg-hover);
    }
    .nav-btn.active {
      color: var(--fg-inverse);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      box-shadow: var(--shadow-glow-cyan);
    }
    .nav-btn.active:hover { color: var(--fg-inverse); }
    .nav-btn svg { width: 18px; height: 18px; flex-shrink: 0; }
    .nav-btn .nav-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 6px;
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--fg-inverse);
      background: var(--fg-primary);
      border-radius: var(--radius-pill);
    }
    .nav-btn.active .nav-badge { background: var(--fg-primary); color: var(--fg-inverse); }

    .header-center {
      display: flex;
      flex: 1;
      justify-content: center;
      gap: var(--space-2);
    }

    .xp-bar-container {
      display: none;
      align-items: center;
      gap: var(--space-3);
      min-width: 200px;
      max-width: 300px;
    }
    @media (min-width: 640px) { .xp-bar-container { display: flex; } }

    .xp-bar {
      flex: 1;
      height: 6px;
      background: var(--bg-input);
      border-radius: var(--radius-full);
      overflow: hidden;
    }
    .xp-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent-cyan), var(--accent-amber));
      border-radius: var(--radius-full);
      transition: width var(--duration-slow) var(--ease-spring);
    }
    .xp-label {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--text-xs);
      font-weight: 600;
      font-family: var(--font-mono);
      color: var(--fg-muted);
      white-space: nowrap;
    }
    .xp-label svg { width: 12px; height: 12px; }

    .header-right {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex-shrink: 0;
    }

    .theme-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-full);
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      color: var(--fg-secondary);
      cursor: pointer;
      transition: all var(--duration-fast) var(--ease-out);
    }
    .theme-toggle:hover {
      background: var(--bg-hover);
      color: var(--fg-primary);
      border-color: var(--border-strong);
      transform: rotate(-6deg);
    }
    .theme-toggle svg { width: 20px; height: 20px; }

    .user-menu-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1) var(--space-3) var(--space-1) var(--space-1);
      border-radius: var(--radius-pill);
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .user-menu-btn:hover {
      background: var(--bg-hover);
      border-color: var(--border-strong);
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-full);
      overflow: hidden;
      flex-shrink: 0;
      background: var(--bg-elevated);
    }
    .user-avatar img, .user-avatar canvas, .user-avatar svg { width: 100%; height: 100%; display: block; }
    .user-nickname {
      font-size: var(--text-sm);
      font-weight: 600;
      font-family: var(--font-display);
      color: var(--fg-primary);
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .user-menu-btn svg:last-child { width: 16px; height: 16px; color: var(--fg-muted); }

    .mobile-menu-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-lg);
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      color: var(--fg-secondary);
      cursor: pointer;
    }
    @media (min-width: 768px) { .mobile-menu-btn { display: none; } }

    /* ==========================================================================
       MOBILE NAV DRAWER — Glassmorphism
       ========================================================================== */
    .mobile-nav-overlay {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      background: var(--overlay-bg);
      backdrop-filter: blur(var(--overlay-blur));
      opacity: 0;
      visibility: hidden;
      transition: all var(--duration-base) var(--ease-out);
    }
    .mobile-nav-overlay.open {
      opacity: 1;
      visibility: visible;
    }
    .mobile-nav-panel {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      max-width: 320px;
      background: var(--glass-bg);
      backdrop-filter: blur(var(--overlay-blur));
      border-left: 1px solid var(--glass-border);
      box-shadow: var(--shadow-xl);
      transform: translateX(100%);
      transition: transform var(--duration-slow) var(--ease-spring);
      display: flex;
      flex-direction: column;
    }
    .mobile-nav-overlay.open .mobile-nav-panel {
      transform: translateX(0);
    }
    .mobile-nav-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-bottom: 1px solid var(--glass-border);
    }
    .mobile-nav-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-lg);
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      color: var(--fg-secondary);
      cursor: pointer;
      transition: all var(--duration-fast) var(--ease-out);
    }
    .mobile-nav-close:hover {
      background: var(--bg-hover);
      border-color: var(--border-strong);
      color: var(--fg-primary);
    }
    .mobile-nav-list {
      flex: 1;
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      overflow-y: auto;
    }
    .mobile-nav-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      font-size: var(--text-base);
      font-weight: 600;
      font-family: var(--font-display);
      color: var(--fg-secondary);
      border-radius: var(--radius-xl);
      background: transparent;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: all var(--duration-fast) var(--ease-out);
    }
    .mobile-nav-item:hover {
      background: var(--bg-hover);
      color: var(--fg-primary);
    }
    .mobile-nav-item.active {
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      color: var(--fg-inverse);
      box-shadow: var(--shadow-glow-cyan);
    }
    .mobile-nav-item svg { width: 22px; height: 22px; flex-shrink: 0; }
    .mobile-user-info {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      border-top: 1px solid var(--glass-border);
    }
    .mobile-user-avatar {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-full);
      overflow: hidden;
      background: var(--bg-elevated);
    }
    .mobile-user-details { flex: 1; min-width: 0; }
    .mobile-user-name {
      font-size: var(--text-base);
      font-weight: 700;
      font-family: var(--font-display);
      color: var(--fg-primary);
    }
    .mobile-user-level {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--text-xs);
      font-family: var(--font-mono);
      color: var(--fg-muted);
    }
    .mobile-user-level svg { width: 14px; height: 14px; }

    /* ==========================================================================
       USER DROPDOWN (Desktop) — Glassmorphism
       ========================================================================== */
    .user-dropdown {
      position: relative;
    }
    .user-dropdown-menu {
      position: absolute;
      top: calc(100% + var(--space-2));
      right: 0;
      z-index: var(--z-dropdown);
      min-width: 240px;
      background: var(--glass-bg);
      backdrop-filter: blur(var(--overlay-blur));
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      padding: var(--space-2);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-8px);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .user-dropdown.open .user-dropdown-menu {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
    .dropdown-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border-bottom: 1px solid var(--glass-border);
      margin-bottom: var(--space-2);
    }
    .dropdown-avatar {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-full);
      overflow: hidden;
      background: var(--bg-elevated);
    }
    .dropdown-user-info { flex: 1; min-width: 0; }
    .dropdown-user-name {
      font-size: var(--text-base);
      font-weight: 700;
      font-family: var(--font-display);
      color: var(--fg-primary);
    }
    .dropdown-user-level {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--text-xs);
      font-family: var(--font-mono);
      color: var(--fg-muted);
    }
    .dropdown-user-level svg { width: 14px; height: 14px; }
    .dropdown-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-3) var(--space-4);
      font-size: var(--text-sm);
      font-weight: 500;
      color: var(--fg-secondary);
      border-radius: var(--radius-lg);
      background: transparent;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: all var(--duration-fast) var(--ease-out);
    }
    .dropdown-item:hover {
      background: var(--bg-hover);
      color: var(--fg-primary);
    }
    .dropdown-item svg { width: 18px; height: 18px; flex-shrink: 0; }
    .dropdown-divider { height: 1px; background: var(--glass-border); margin: var(--space-2) 0; }
    .dropdown-item.danger { color: var(--accent-rose); }
    .dropdown-item.danger:hover { background: rgba(214, 90, 110, 0.1); }

    /* ==========================================================================
       MAIN CONTENT
       ========================================================================== */
    .matchat-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .matchat-container {
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: var(--space-6) var(--space-4);
      flex: 1;
    }
    @media (min-width: 768px) { .matchat-container { padding: var(--space-8) var(--space-6); } }
    @media (min-width: 1024px) { .matchat-container { padding: var(--space-10) var(--space-8); } }

    /* ==========================================================================
       FOOTER — Bento Grid
       ========================================================================== */
    .matchat-footer {
      margin-top: auto;
      padding: var(--space-8) var(--space-4) var(--space-4);
      background: var(--bg-base);
      border-top: 1px solid var(--border-subtle);
    }
    .footer-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-6);
      max-width: 1280px;
      margin: 0 auto;
    }
    @media (max-width: 1023px) { .footer-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 639px) { .footer-grid { grid-template-columns: 1fr; } }
    .footer-brand {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }
    .footer-brand .brand-mark { width: 48px; height: 48px; }
    .footer-brand .brand-mark svg { width: 28px; height: 28px; }
    .footer-brand-name {
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 800;
      color: var(--fg-primary);
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .footer-desc {
      font-size: var(--text-sm);
      color: var(--fg-secondary);
      line-height: 1.6;
      max-width: 280px;
    }
    .footer-social {
      display: flex;
      gap: var(--space-3);
      margin-top: var(--space-2);
    }
    .footer-social a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-full);
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      color: var(--fg-muted);
      transition: all var(--duration-fast) var(--ease-out);
    }
    .footer-social a:hover {
      background: linear-gradient(135deg, var(--accent-cyan), var(--accent-amber));
      border-color: transparent;
      color: var(--fg-inverse);
      transform: translateY(-2px);
    }
    .footer-social svg { width: 18px; height: 18px; }
    .footer-section h3 {
      font-size: var(--text-sm);
      font-weight: 700;
      font-family: var(--font-display);
      color: var(--fg-primary);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: var(--space-3);
    }
    .footer-links {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .footer-links a {
      font-size: var(--text-sm);
      color: var(--fg-secondary);
      transition: color var(--duration-fast) var(--ease-out);
    }
    .footer-links a:hover { color: var(--accent-cyan); }
    .footer-bottom {
      margin-top: var(--space-8);
      padding-top: var(--space-4);
      border-top: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
      text-align: center;
      font-size: var(--text-xs);
      color: var(--fg-muted);
    }
    @media (min-width: 640px) {
      .footer-bottom { flex-direction: row; justify-content: space-between; }
    }
    .footer-legal { display: flex; gap: var(--space-4); }
    .footer-legal a { color: var(--fg-muted); font-size: var(--text-xs); }
    .footer-legal a:hover { color: var(--accent-cyan); }

    /* ==========================================================================
       LOADING & ERROR STATES
       ========================================================================== */
    .layout-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      flex-direction: column;
      gap: var(--space-4);
    }
    .spinner {
      width: 48px;
      height: 48px;
      border: 3px solid var(--border-subtle);
      border-top-color: var(--accent-cyan);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ==========================================================================
       SKIP LINK
       ========================================================================== */
    .skip-link {
      position: absolute;
      top: -100%;
      left: var(--space-4);
      z-index: var(--z-toast);
      padding: var(--space-2) var(--space-4);
      background: var(--fg-primary);
      color: var(--fg-inverse);
      border-radius: var(--radius-md);
      font-weight: 500;
      font-size: var(--text-sm);
      transition: top var(--duration-fast) var(--ease-out);
    }
    .skip-link:focus { top: var(--space-4); }
  `;
  document.head.appendChild(style);
}

/* --------------------------------------------------------------------------
   BRAND MARK SVG
   ----------------------------------------------------------------------- */
const BRAND_MARK_SVG = `
  <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M22 2.6 39.4 12.3v19.4L22 41.4 4.6 31.7V12.3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" opacity="0.9"/>
    <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
      <circle cx="22" cy="22" r="6.1"/>
      <circle cx="22" cy="22" r="1.9" fill="currentColor" stroke="none"/>
      <path d="M22 12.4v-3M22 34.6v3M31.6 22h3M9.4 22h-3"/>
      <path d="m28.8 15.2 2.1-2.1M13.1 30.9l2.1-2.1M28.8 28.8l2.1 2.1M13.1 13.1l2.1 2.1"/>
    </g>
  </svg>
`;

const SOCIAL_ICONS = {
  github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.305-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>`,
  twitter: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>`,
  discord: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.618-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.675 4.37a.065.065 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 00.031.057 19.9 19.9 0 005.992 3.03.078.078 0 00.085-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.007-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.04.107c.36.645.77 1.261 1.225 1.993a.076.076 0 00.085.028 19.839 19.839 0 005.993-3.03.077.077 0 00.032-.054c.443-4.766-.442-9.386-3.548-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`
};

/* --------------------------------------------------------------------------
   LAYOUT CLASS
   ----------------------------------------------------------------------- */
export class MatchatLayout {
  private root: HTMLElement;
  private header: HTMLElement | null = null;
  private main: HTMLElement | null = null;
  private footer: HTMLElement | null = null;
  private mobileNavOverlay: HTMLElement | null = null;
  private userDropdown: HTMLElement | null = null;
  private currentRoute: string = '/';
  private profile: GuestProfile | null = null;
  private avatarCache: Map<string, { canvas: HTMLCanvasElement; dataUrl: string }> = new Map();

  constructor(root: HTMLElement) {
    this.root = root;
    this.init();
  }

  private async init(): Promise<void> {
    this.root.className = 'matchat-layout';
    this.root.innerHTML = `
      <a href="#main-content" class="skip-link">Ana içeriğe atla</a>
      <header class="matchat-header" role="banner"></header>
      <main id="main-content" class="matchat-main" role="main"></main>
      <footer class="matchat-footer" role="contentinfo"></footer>
      <div class="mobile-nav-overlay" role="dialog" aria-modal="true" aria-label="Mobil menü"></div>
    `;

    this.header = this.root.querySelector('.matchat-header');
    this.main = this.root.querySelector('.matchat-main');
    this.footer = this.root.querySelector('.matchat-footer');
    this.mobileNavOverlay = this.root.querySelector('.mobile-nav-overlay');

    await this.loadProfile();
    await this.renderHeader();
    this.renderFooter();
    this.bindEvents();
  }

  private async loadProfile(): Promise<void> {
    this.profile = await ensureProfile();
    if (!this.profile) {
      // Show avatar picker
      showAvatarPicker({
        onComplete: (profile) => {
          this.profile = {
            ...profile,
            createdAt: Date.now(),
            updatedAt: Date.now()
          };
          this.renderHeader();
          window.dispatchEvent(new Event('matchat:profile-ready'));
        }
      });
    }
  }

  private getAvatarCanvas(avatarId: string): HTMLCanvasElement | null {
    const cached = this.avatarCache.get(avatarId);
    if (cached) return cached.canvas;

    // Generate procedural avatar if not cached
    if (avatarId.startsWith('generated-')) {
      const index = parseInt(avatarId.replace('generated-', ''), 10);
      const { canvas } = generateAvatar({ seed: `matchat-${index}`, size: 64 });
      this.avatarCache.set(avatarId, { canvas, dataUrl: canvas.toDataURL() });
      return canvas;
    }

    // Fallback: create simple canvas
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#1a2030';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#0ea5c4';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 32, 36);
    return canvas;
  }

  private async renderHeader(): Promise<void> {
    if (!this.header || !this.profile) return;

    const avatarCanvas = this.getAvatarCanvas(this.profile.avatarId);
    const stats = await db.getStats() || { level: 1, xpToNextLevel: 100, totalXP: 0 };
    const xpPercent = stats.totalXP > 0 ? Math.min(100, (stats.totalXP / (stats.totalXP + stats.xpToNextLevel)) * 100) : 0;

    this.header.innerHTML = `
      <div class="header-left">
        <a href="${toAppPath('/')}" class="header-brand" aria-label="Matchat - Ana sayfa">
          <div class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</div>
          <div class="brand-text">
            <span class="brand-name">Matchat</span>
            <span class="brand-tagline">Eşleş. Oyna. Sohbet Et.</span>
          </div>
        </a>
        <nav class="header-nav" aria-label="Ana navigasyon">
          <button class="nav-btn ${this.currentRoute === '/' ? 'active' : ''}" data-route="/" aria-current="${this.currentRoute === '/' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            Lobi
          </button>
          <button class="nav-btn ${this.currentRoute === '/leaderboard' ? 'active' : ''}" data-route="/leaderboard" aria-current="${this.currentRoute === '/leaderboard' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
            Liderlik
            <span class="nav-badge">🏆</span>
          </button>
          <button class="nav-btn ${this.currentRoute === '/chat' ? 'active' : ''}" data-route="/chat" aria-current="${this.currentRoute === '/chat' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            Sohbet
          </button>
        </nav>
      </div>

      <div class="header-center">
        <div class="xp-bar-container" role="progressbar" aria-valuenow="${Math.round(xpPercent)}" aria-valuemin="0" aria-valuemax="100" aria-label="Seviye ilerlemesi">
          <div class="xp-bar"><div class="xp-bar-fill" style="width: ${xpPercent}%"></div></div>
          <span class="xp-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Lv.${stats.level} • ${stats.totalXP} XP
          </span>
        </div>
      </div>

      <div class="header-right">
        <button class="theme-toggle" id="theme-toggle" aria-label="Tema değiştir" title="Tema değiştir">
          <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
        </button>

        <div class="user-dropdown" id="user-dropdown">
          <button class="user-menu-btn" id="user-menu-btn" aria-haspopup="true" aria-expanded="false" aria-label="Kullanıcı menüsü">
            <div class="user-avatar" aria-hidden="true"><canvas width="32" height="32" style="width:32px;height:32px;"></canvas></div>
            <span class="user-nickname">${escapeHtml(this.profile.nickname)}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
          </button>
          <div class="user-dropdown-menu" role="menu" aria-label="Kullanıcı seçenekleri">
            <div class="dropdown-header">
              <div class="dropdown-avatar" aria-hidden="true"><canvas width="48" height="48" style="width:48px;height:48px;"></canvas></div>
              <div class="dropdown-user-info">
                <div class="dropdown-user-name">${escapeHtml(this.profile.nickname)}</div>
                <div class="dropdown-user-level">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  Seviye ${stats.level} • ${stats.totalXP} XP
                </div>
              </div>
            </div>
            <button class="dropdown-item" data-action="profile" role="menuitem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Profilim
            </button>
            <button class="dropdown-item" data-action="stats" role="menuitem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              İstatistikler
            </button>
            <button class="dropdown-item" data-action="settings" role="menuitem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
              Ayarlar
            </button>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item danger" data-action="reset" role="menuitem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
              Profili Sıfırla
            </button>
          </div>
        </div>

        <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menüyü aç" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    `;

    // Draw avatar canvases
    this.drawAvatarInHeader();

    this.bindHeaderEvents();
    this.updateThemeIcon();
  }

  private drawAvatarInHeader(): void {
    if (!this.header || !this.profile) return;

    const avatarCanvas = this.getAvatarCanvas(this.profile.avatarId);

    // Small avatar in user menu
    const smallCanvas = this.header.querySelector<HTMLCanvasElement>('.user-avatar canvas');
    if (smallCanvas) {
      const ctx = smallCanvas.getContext('2d')!;
      ctx.drawImage(avatarCanvas!, 0, 0, 32, 32);
    }

    // Large avatar in dropdown
    const largeCanvas = this.header.querySelector<HTMLCanvasElement>('.dropdown-avatar canvas');
    if (largeCanvas) {
      const ctx = largeCanvas.getContext('2d')!;
      ctx.drawImage(avatarCanvas!, 0, 0, 48, 48);
    }
  }

  private bindHeaderEvents(): void {
    if (!this.header) return;

    // Navigation buttons
    this.header.querySelectorAll('.nav-btn[data-route]').forEach(btn => {
      btn.addEventListener('click', () => this.navigate(btn.getAttribute('data-route')!));
    });

    // Theme toggle
    const themeToggle = this.header.querySelector('#theme-toggle');
    themeToggle?.addEventListener('click', () => this.toggleTheme());

    // User dropdown
    const userMenuBtn = this.header.querySelector('#user-menu-btn');
    const userDropdown = this.header.querySelector('#user-dropdown');
    userMenuBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown?.classList.toggle('open');
      userMenuBtn.setAttribute('aria-expanded', userDropdown?.classList.contains('open') ? 'true' : 'false');
    });

    // Dropdown items
    this.header.querySelectorAll('.dropdown-item[data-action]').forEach(item => {
      item.addEventListener('click', () => this.handleDropdownAction(item.getAttribute('data-action')!));
    });

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      if (!userDropdown?.contains(e.target as Node)) {
        userDropdown?.classList.remove('open');
        userMenuBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    // Mobile menu
    const mobileMenuBtn = this.header.querySelector('#mobile-menu-btn');
    mobileMenuBtn?.addEventListener('click', () => this.toggleMobileNav());

    // Mobile nav items
    this.mobileNavOverlay?.querySelectorAll('.mobile-nav-item[data-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.navigate(btn.getAttribute('data-route')!);
        this.closeMobileNav();
      });
    });

    // Mobile nav close
    this.mobileNavOverlay?.querySelector('.mobile-nav-close')?.addEventListener('click', () => this.closeMobileNav());
    this.mobileNavOverlay?.addEventListener('click', (e) => {
      if (e.target === this.mobileNavOverlay) this.closeMobileNav();
    });
  }

  private renderFooter(): void {
    if (!this.footer) return;

    this.footer.innerHTML = `
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="${toAppPath('/')}" class="header-brand" aria-label="Matchat - Ana sayfa">
            <div class="brand-mark" aria-hidden="true">${BRAND_MARK_SVG}</div>
          </a>
          <span class="footer-brand-name">Matchat</span>
          <p class="footer-desc">Eşleş, oyna, sohbet et. Kategorilerden birini seç, rastgele bir rakiple eşleş ve bilginı test et.</p>
          <div class="footer-social">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${SOCIAL_ICONS.github}</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">${SOCIAL_ICONS.twitter}</a>
            <a href="https://discord.com" target="_blank" rel="noopener noreferrer" aria-label="Discord">${SOCIAL_ICONS.discord}</a>
          </div>
        </div>

        <div class="footer-section">
          <h3>Oyna</h3>
          <nav class="footer-links" aria-label="Oyun kategorileri">
            ${CATEGORIES.map(cat => `<a href="${toAppPath(`/game/${cat.id}`)}">${cat.icon} ${cat.name}</a>`).join('')}
            <a href="${toAppPath('/game/random')}">🎲 Rastgele Eşleş</a>
          </nav>
        </div>

        <div class="footer-section">
          <h3>Keşfet</h3>
          <nav class="footer-links" aria-label="Keşfet">
            <a href="${toAppPath('/leaderboard')}">🏆 Liderlik Tablosu</a>
            <a href="${toAppPath('/chat')}">💬 Sohbet Odaları</a>
            <a href="${toAppPath('/history')}">🎮 Oyun Geçmişim</a>
          </nav>
        </div>

        <div class="footer-section">
          <h3>Hesabım</h3>
          <nav class="footer-links" aria-label="Hesabım">
            <a href="${toAppPath('/profile')}">👤 Profilim</a>
            <a href="${toAppPath('/stats')}">📊 İstatistiklerim</a>
            <a href="${toAppPath('/settings')}">⚙️ Ayarlar</a>
          </nav>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} Matchat. Tüm hakları saklıdır.</p>
      </div>
    `;
  }

  private async renderMobileNav(): Promise<void> {
    if (!this.mobileNavOverlay || !this.profile) return;

    const stats = await db.getStats() || { level: 1, totalXP: 0 };

    this.mobileNavOverlay.innerHTML = `
      <div class="mobile-nav-panel">
        <div class="mobile-nav-header">
          <h3 style="font-family: var(--font-display); font-size: var(--text-lg); font-weight: 700;">Menü</h3>
          <button class="mobile-nav-close" aria-label="Menüyü kapat">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <nav class="mobile-nav-list" aria-label="Mobil navigasyon">
          <button class="mobile-nav-item ${this.currentRoute === '/' ? 'active' : ''}" data-route="/" aria-current="${this.currentRoute === '/' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            Lobi
          </button>
          <button class="mobile-nav-item ${this.currentRoute === '/leaderboard' ? 'active' : ''}" data-route="/leaderboard" aria-current="${this.currentRoute === '/leaderboard' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-6"/></svg>
            Liderlik Tablosu
          </button>
          <button class="mobile-nav-item ${this.currentRoute === '/chat' ? 'active' : ''}" data-route="/chat" aria-current="${this.currentRoute === '/chat' ? 'page' : 'false'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            Sohbet
          </button>
          ${CATEGORIES.map(cat => {
            const route = `/game/${cat.id}`;
            const isActive = this.currentRoute === route;
            return `
            <button class="mobile-nav-item ${isActive ? 'active' : ''}" data-route="${route}" aria-current="${isActive ? 'page' : 'false'}">
              <span style="font-size: 1.2em;">${cat.icon}</span>
              ${cat.name}
            </button>
          `;
          }).join('')}
        </nav>
        <div class="mobile-user-info">
          <div class="mobile-user-avatar" aria-hidden="true"><canvas width="48" height="48" style="width:48px;height:48px;"></canvas></div>
          <div class="mobile-user-details">
            <div class="mobile-user-name">${escapeHtml(this.profile.nickname)}</div>
            <div class="mobile-user-level">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              Seviye ${stats.level} • ${stats.totalXP} XP
            </div>
          </div>
        </div>
      </div>
    `;

    // Draw avatar in mobile nav
    const avatarCanvas = this.getAvatarCanvas(this.profile.avatarId);
    const mobileCanvas = this.mobileNavOverlay.querySelector<HTMLCanvasElement>('.mobile-user-avatar canvas');
    if (mobileCanvas) {
      const ctx = mobileCanvas.getContext('2d')!;
      ctx.drawImage(avatarCanvas!, 0, 0, 48, 48);
    }
  }

  private bindEvents(): void {
    // Keyboard navigation for mobile nav
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeMobileNav();
    });

    // Theme persistence
    const savedTheme = localStorage.getItem('matchat-theme');
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    this.updateThemeIcon();
  }

  private toggleTheme(): void {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('matchat-theme', next);
    this.updateThemeIcon();
  }

  private updateThemeIcon(): void {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const themeToggle = this.header?.querySelector('#theme-toggle');
    const sunIcon = themeToggle?.querySelector('.icon-sun');
    const moonIcon = themeToggle?.querySelector('.icon-moon');
    if (sunIcon && moonIcon) {
      (sunIcon as HTMLElement).style.display = isDark ? 'block' : 'none';
      (moonIcon as HTMLElement).style.display = isDark ? 'none' : 'block';
    }
    themeToggle?.setAttribute('aria-label', isDark ? 'Açık temaya geç' : 'Koyu temaya geç');
  }

  private async toggleMobileNav(): Promise<void> {
    await this.renderMobileNav();
    this.mobileNavOverlay?.classList.toggle('open');
    const isOpen = this.mobileNavOverlay?.classList.contains('open') || false;
    this.header?.querySelector('#mobile-menu-btn')?.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
  }

  private closeMobileNav(): void {
    this.mobileNavOverlay?.classList.remove('open');
    this.header?.querySelector('#mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  private navigate(route: string): void {
    window.history.pushState({}, '', toAppPath(route));
    window.dispatchEvent(new CustomEvent('matchat:route-change', { detail: { route } }));
  }

  private handleDropdownAction(action: string): void {
    const userDropdown = this.header?.querySelector('#user-dropdown');
    userDropdown?.classList.remove('open');

    switch (action) {
      case 'profile':
        this.navigate('/profile');
        break;
      case 'stats':
        this.navigate('/stats');
        break;
      case 'settings':
        this.navigate('/settings');
        break;
      case 'reset':
        if (confirm('Profilin tamamen silinecek. Emin misin?')) {
          this.resetProfile();
        }
        break;
    }
  }

  private async resetProfile(): Promise<void> {
    await db.clearAll();
    this.profile = null;
    await this.renderHeader();
    showAvatarPicker({
      onComplete: (profile) => {
        this.profile = {
          ...profile,
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        this.renderHeader();
        window.dispatchEvent(new Event('matchat:profile-ready'));
      }
    });
  }

  // Public API
  getMain(): HTMLElement | null { return this.main; }
  getCurrentRoute(): string { return this.currentRoute; }
  setCurrentRoute(route: string): void {
    this.currentRoute = route;

    for (const item of this.root.querySelectorAll<HTMLElement>('.nav-btn[data-route], .mobile-nav-item[data-route]')) {
      const active = item.dataset.route === route;
      item.classList.toggle('active', active);
      item.setAttribute('aria-current', active ? 'page' : 'false');
    }
  }
  setRoute(route: string): void { this.navigate(route); }
  getProfile() { return this.profile; }

  // Show loading state in main
  showLoading(): void {
    if (this.main) {
      this.main.innerHTML = `
        <div class="layout-loading" role="status" aria-label="Yükleniyor">
          <div class="spinner" aria-hidden="true"></div>
          <p style="color: var(--fg-muted);">Yükleniyor...</p>
        </div>
      `;
    }
  }

  // Clear main content
  clearMain(): void {
    if (this.main) this.main.innerHTML = '';
  }
}

/* --------------------------------------------------------------------------
   FACTORY FUNCTION
   ----------------------------------------------------------------------- */
export function createLayout(root: HTMLElement): MatchatLayout {
  return new MatchatLayout(root);
}