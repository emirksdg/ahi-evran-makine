/* ==========================================================================
   MATCHAT — MAIN ENTRY POINT
   Initializes layout, routing, and pages
   ========================================================================== */

import './design-tokens.css';
import { createLayout } from './components/Layout.tsx';
import { createLobbyPage } from './pages/Lobby.tsx';
import { db, ensureProfile } from './store/game';
import { AVATARS } from './avatars';
import { routeFromPathname, toAppPath } from './lib/routes';

// Global types
declare global {
  interface Window {
    matchatLayout: ReturnType<typeof createLayout>;
    matchatCurrentPage: { destroy?: () => void } | null;
  }
}

/* --------------------------------------------------------------------------
   ROUTE DEFINITIONS
   ----------------------------------------------------------------------- */
interface Route {
  path: string;
  render: (container: HTMLElement) => { destroy?: () => void } | Promise<{ destroy?: () => void }>;
  title: string;
}

const routes: Route[] = [
  {
    path: '/',
    title: 'Matchat - Lobi',
    render: (container) => createLobbyPage(container)
  },
  {
    path: '/leaderboard',
    title: 'Matchat - Liderlik Tablosu',
    render: async (container) => {
      const { createLeaderboardPage } = await import('./pages/Leaderboard.tsx');
      return createLeaderboardPage(container);
    }
  },
  {
    path: '/chat',
    title: 'Matchat - Sohbet',
    render: async (container) => {
      const { createChatPage } = await import('./pages/Chat.tsx');
      return createChatPage(container);
    }
  },
  {
    path: '/profile',
    title: 'Matchat - Profilim',
    render: async (container) => {
      const { createProfilePage } = await import('./pages/Profile.tsx');
      return createProfilePage(container);
    }
  },
  {
    path: '/settings',
    title: 'Matchat - Ayarlar',
    render: async (container) => {
      const { createSettingsPage } = await import('./pages/Settings.tsx');
      return createSettingsPage(container);
    }
  },
  {
    path: '/stats',
    title: 'Matchat - İstatistiklerim',
    render: async (container) => {
      const { createStatsPage } = await import('./pages/Stats.tsx');
      return createStatsPage(container);
    }
  },
  {
    path: '/history',
    title: 'Matchat - Oyun Geçmişim',
    render: async (container) => {
      const { createHistoryPage } = await import('./pages/History.tsx');
      return createHistoryPage(container);
    }
  }
  // Game routes handled separately with parameter
];

/* --------------------------------------------------------------------------
   ROUTER
   ----------------------------------------------------------------------- */
class Router {
  private layout: ReturnType<typeof createLayout>;
  private currentPage: { destroy?: () => void } | null = null;
  private currentRoute: string = '/';
  private routeVersion = 0;

  constructor(layout: ReturnType<typeof createLayout>) {
    this.layout = layout;
    this.init();
  }

  private init(): void {
    // Handle initial route
    this.handleRoute(routeFromPathname(window.location.pathname));

    // Listen for pushState navigation
    window.addEventListener('matchat:route-change', ((e: CustomEvent) => {
      this.handleRoute(e.detail.route);
    }) as EventListener);

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      this.handleRoute(routeFromPathname(window.location.pathname));
    });

    window.addEventListener('matchat:profile-ready', () => {
      this.handleRoute(this.currentRoute);
    });
  }

  private async handleRoute(pathname: string): Promise<void> {
    const routeVersion = ++this.routeVersion;
    this.currentRoute = pathname;
    this.layout.setCurrentRoute(pathname);

    // Clean up previous page
    if (this.currentPage?.destroy) {
      this.currentPage.destroy();
      this.currentPage = null;
    }

    this.layout.showLoading();

    try {
      // Match game routes first (/game/:category)
      const gameMatch = pathname.match(/^\/game\/([^/]+)$/);
      if (gameMatch) {
        const categoryId = gameMatch[1];
        const { createGamePage } = await import('./pages/Game.tsx');
        const page = await createGamePage(this.layout.getMain()!, categoryId);
        if (routeVersion !== this.routeVersion) {
          page.destroy?.();
          return;
        }
        this.currentPage = page;
        this.layout.getMain()!.setAttribute('data-category', categoryId);
        document.title = `Matchat - ${categoryId} Oyunu`;
        return;
      }

      // Match static routes
      const route = routes.find(r => r.path === pathname);
      if (route) {
        const page = await route.render(this.layout.getMain()!);
        if (routeVersion !== this.routeVersion) {
          page.destroy?.();
          return;
        }
        this.currentPage = page;
        document.title = route.title;
        return;
      }

      // 404 - redirect to lobby
      this.navigate('/');
    } catch (err) {
      if (routeVersion !== this.routeVersion) return;
      console.error('Route error:', err);
      this.layout.clearMain();
      this.layout.getMain()!.innerHTML = `
        <div class="layout-loading" style="text-align: center; padding: var(--space-12);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 64px; height: 64px; margin: 0 auto var(--space-4); color: var(--color-error);"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          <h2 style="font-family: var(--font-heading); font-size: var(--text-xl); color: var(--color-text-primary); margin-bottom: var(--space-2)">Sayfa Bulunamadı</h2>
          <p style="color: var(--color-text-secondary); margin-bottom: var(--space-6)">Bu sayfa mevcut değil veya taşınmış olabilir.</p>
          <button class="btn btn-primary" onclick="window.matchatLayout.setRoute('/')">Lobiye Dön</button>
        </div>
      `;
    }
  }

  navigate(path: string): void {
    window.history.pushState({}, '', toAppPath(path));
    this.handleRoute(path);
  }

  getCurrentRoute(): string { return this.currentRoute; }
}

/* --------------------------------------------------------------------------
   APP INITIALIZATION
   ----------------------------------------------------------------------- */
async function initApp(): Promise<void> {
  // Wait for DOM
  if (document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve));
  }

  const root = document.getElementById('app');
  if (!root) {
    console.error('Root element #app not found');
    return;
  }

  // Initialize layout
  const layout = createLayout(root);
  window.matchatLayout = layout;

  // Initialize router
  const router = new Router(layout);

  // Expose router globally for debugging
  (window as any).matchatRouter = router;

  // Ensure profile exists (will show avatar picker if needed)
  await ensureProfile();

  console.log('🎮 Matchat initialized!');
}

// Start app
initApp().catch(console.error);

/* --------------------------------------------------------------------------
   GLOBAL ERROR HANDLING
   ----------------------------------------------------------------------- */
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled rejection:', e.reason);
});