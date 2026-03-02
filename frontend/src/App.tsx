import {
  createRouter,
  createRootRoute,
  createRoute,
  RouterProvider,
  Outlet,
} from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LandingPage from './pages/LandingPage';
import AdminAuthPage from './pages/AdminAuthPage';
import PlayerAuthPage from './pages/PlayerAuthPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import PlayerProfilePage from './pages/PlayerProfilePage';
import Header from './components/Header';
import Footer from './components/Footer';

const queryClient = new QueryClient();

// Root route with layout inline (no children prop needed)
const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  ),
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const adminAuthRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-auth',
  component: AdminAuthPage,
});

const playerAuthRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/player-auth',
  component: PlayerAuthPage,
});

const leaderboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/leaderboard',
  component: LeaderboardPage,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-dashboard',
  component: AdminDashboardPage,
});

const adminSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-settings',
  component: AdminSettingsPage,
});

const playerProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/player-profile',
  component: PlayerProfilePage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  adminAuthRoute,
  playerAuthRoute,
  leaderboardRoute,
  adminDashboardRoute,
  adminSettingsRoute,
  playerProfileRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#fff',
              border: '1px solid #e5e7eb',
              color: '#111',
            },
          }}
        />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
