import React from 'react';
import {
  createRouter,
  createRootRoute,
  createRoute,
  RouterProvider,
  Outlet,
} from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import AdminAuthPage from './pages/AdminAuthPage';
import PlayerAuthPage from './pages/PlayerAuthPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import PlayerProfilePage from './pages/PlayerProfilePage';
import Layout from './components/Layout';

// Root route with layout
const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

// Public routes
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

// Protected routes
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
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: 'oklch(0.14 0.04 285)',
              border: '1px solid oklch(0.55 0.22 295 / 0.4)',
              color: 'oklch(0.95 0.01 285)',
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
