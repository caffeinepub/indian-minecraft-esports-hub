import { useNavigate, useLocation } from '@tanstack/react-router';
import { Trophy, LayoutDashboard, Settings, LogOut, User, Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const navLinks = [
    { label: 'Leaderboard', path: '/leaderboard', icon: <Trophy className="w-4 h-4" /> },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-ink-950 border-b border-orange-500/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate({ to: '/' })}
            className="flex items-center gap-3 group"
          >
            <div className="relative">
              <img
                src="/assets/generated/imeh-logo-orange.dim_256x256.png"
                alt="IMEH"
                className="w-9 h-9 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/generated/app-logo.dim_256x256.png';
                }}
              />
            </div>
            <span className="font-display text-xl font-bold text-white group-hover:text-orange-400 transition-colors">
              IMEH
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate({ to: link.path })}
                className={`flex items-center gap-2 px-4 py-2 rounded-sm text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10 border border-white/10 hover:border-orange-500/30 rounded-sm px-3 py-2"
                  >
                    <div className="w-7 h-7 rounded-sm bg-orange-500/20 border border-orange-500/40 flex items-center justify-center">
                      <User className="w-4 h-4 text-orange-400" />
                    </div>
                    <span className="text-sm font-medium hidden sm:block">Account</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-white border border-ink-100 shadow-card-hover rounded-sm min-w-[180px]"
                >
                  <DropdownMenuItem
                    onClick={() => navigate({ to: '/player-profile' })}
                    className="flex items-center gap-2 text-ink-700 hover:text-ink-900 hover:bg-orange-50 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-orange-500" />
                    My Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: '/admin-dashboard' })}
                    className="flex items-center gap-2 text-ink-700 hover:text-ink-900 hover:bg-orange-50 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-orange-500" />
                    Admin Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: '/admin-settings' })}
                    className="flex items-center gap-2 text-ink-700 hover:text-ink-900 hover:bg-orange-50 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-orange-500" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-ink-100" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => navigate({ to: '/player-auth' })}
                  variant="ghost"
                  className="text-white/70 hover:text-white hover:bg-white/5 text-sm font-medium rounded-sm"
                >
                  Player Login
                </Button>
                <Button
                  onClick={() => navigate({ to: '/admin-auth' })}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-sm px-4 shadow-orange-sm"
                >
                  <Shield className="w-4 h-4 mr-1.5" />
                  Admin
                </Button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-white/70 hover:text-white p-1"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 py-3 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => { navigate({ to: link.path }); setMobileOpen(false); }}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-orange-500/20 text-orange-400'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
