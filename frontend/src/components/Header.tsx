import React, { useState } from 'react';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu, X, Trophy, Shield, User, Settings, LogOut, Sword } from 'lucide-react';
import { getInitials } from '../lib/utils';

export default function Header() {
  const navigate = useNavigate();
  const { session, logout, isAdmin, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate({ to: '/' });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate({ to: isAuthenticated ? (isAdmin ? '/admin-dashboard' : '/leaderboard') : '/' })}
          className="flex items-center gap-3 group"
        >
          <img
            src="/assets/generated/app-logo.dim_256x256.png"
            alt="IMEH Logo"
            className="w-10 h-10 rounded-md object-cover group-hover:shadow-glow-sm transition-all"
          />
          <div className="hidden sm:block">
            <div className="font-orbitron font-bold text-sm text-primary leading-tight glow-text">
              INDIAN MINECRAFT
            </div>
            <div className="font-orbitron font-bold text-xs text-accent leading-tight">
              eSPORTS HUB
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/leaderboard' })}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary gap-2"
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </Button>
          )}
          {isAdmin && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/admin-dashboard' })}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary gap-2"
              >
                <Shield className="w-4 h-4" />
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/admin-settings' })}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary gap-2"
              >
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </>
          )}
          {isAuthenticated && !isAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/player-profile' })}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary gap-2"
            >
              <User className="w-4 h-4" />
              My Profile
            </Button>
          )}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {isAuthenticated && session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 hover:border-primary/50 transition-colors">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                      {getInitials(session.username)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden sm:block font-rajdhani">
                    {session.username}
                  </span>
                  {isAdmin && (
                    <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded font-rajdhani font-semibold">
                      ADMIN
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-card border-border">
                {!isAdmin && (
                  <DropdownMenuItem
                    onClick={() => navigate({ to: '/player-profile' })}
                    className="gap-2 cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </DropdownMenuItem>
                )}
                {isAdmin && (
                  <>
                    <DropdownMenuItem
                      onClick={() => navigate({ to: '/admin-dashboard' })}
                      className="gap-2 cursor-pointer"
                    >
                      <Shield className="w-4 h-4" />
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate({ to: '/admin-settings' })}
                      className="gap-2 cursor-pointer"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/player-auth' })}
                className="text-muted-foreground hover:text-foreground"
              >
                Login
              </Button>
              <Button
                size="sm"
                onClick={() => navigate({ to: '/' })}
                className="bg-primary hover:bg-primary/90 text-primary-foreground glow-purple-sm"
              >
                <Sword className="w-4 h-4 mr-1" />
                Join
              </Button>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-secondary transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 flex flex-col gap-2">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { navigate({ to: '/leaderboard' }); setMobileOpen(false); }}
              className="justify-start gap-2"
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </Button>
          )}
          {isAdmin && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { navigate({ to: '/admin-dashboard' }); setMobileOpen(false); }}
                className="justify-start gap-2"
              >
                <Shield className="w-4 h-4" />
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { navigate({ to: '/admin-settings' }); setMobileOpen(false); }}
                className="justify-start gap-2"
              >
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </>
          )}
          {isAuthenticated && !isAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { navigate({ to: '/player-profile' }); setMobileOpen(false); }}
              className="justify-start gap-2"
            >
              <User className="w-4 h-4" />
              My Profile
            </Button>
          )}
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { handleLogout(); setMobileOpen(false); }}
              className="justify-start gap-2 text-destructive hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
