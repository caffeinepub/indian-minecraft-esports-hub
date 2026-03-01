import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Shield, User, Sword, Trophy, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/assets/generated/landing-bg.dim_1920x1080.png')" }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px]" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/40 animate-float"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + i * 0.5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 flex flex-col items-center text-center">
        {/* Logo */}
        <div className="mb-6 animate-float">
          <img
            src="/assets/generated/app-logo.dim_256x256.png"
            alt="IMEH Logo"
            className="w-24 h-24 mx-auto rounded-xl object-cover glow-purple"
          />
        </div>

        {/* Title */}
        <h1 className="font-orbitron font-black text-3xl sm:text-5xl lg:text-6xl mb-3 glow-text">
          <span className="text-primary">INDIAN</span>{' '}
          <span className="text-foreground">MINECRAFT</span>
        </h1>
        <h2 className="font-orbitron font-bold text-2xl sm:text-4xl lg:text-5xl mb-2 text-accent">
          eSPORTS HUB
        </h2>
        <p className="text-muted-foreground text-base sm:text-lg max-w-xl mb-10 font-rajdhani">
          Track player stats, climb the leaderboard, and dominate the Indian Minecraft competitive scene.
        </p>

        {/* Stats bar */}
        <div className="flex items-center gap-6 mb-12 text-sm text-muted-foreground font-rajdhani">
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span>Rankings</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5">
            <Sword className="w-4 h-4 text-primary" />
            <span>Stats Tracking</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-accent" />
            <span>Tournaments</span>
          </div>
        </div>

        {/* Auth cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
          {/* Admin Card */}
          <div className="card-dark rounded-xl p-6 flex flex-col items-center gap-4 hover:border-primary/60 hover:shadow-glow-sm transition-all duration-300 group cursor-pointer"
            onClick={() => navigate({ to: '/admin-auth' })}
          >
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors glow-purple-sm">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-lg text-foreground mb-1">Admin Access</h3>
              <p className="text-muted-foreground text-sm font-rajdhani">
                Manage players, update stats, and control rankings. Requires secret code.
              </p>
            </div>
            <Button
              className="w-full bg-primary/20 hover:bg-primary/40 text-primary border border-primary/30 hover:border-primary/60 transition-all"
              variant="outline"
            >
              <Shield className="w-4 h-4 mr-2" />
              Admin Portal
            </Button>
          </div>

          {/* Player Card */}
          <div className="card-dark rounded-xl p-6 flex flex-col items-center gap-4 hover:border-accent/60 hover:shadow-glow-sm transition-all duration-300 group cursor-pointer"
            onClick={() => navigate({ to: '/player-auth' })}
          >
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
              <User className="w-8 h-8 text-accent" />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-lg text-foreground mb-1">Player Access</h3>
              <p className="text-muted-foreground text-sm font-rajdhani">
                View your stats, update your profile, and check your ranking on the leaderboard.
              </p>
            </div>
            <Button
              className="w-full bg-accent/20 hover:bg-accent/40 text-accent border border-accent/30 hover:border-accent/60 transition-all"
              variant="outline"
            >
              <User className="w-4 h-4 mr-2" />
              Player Portal
            </Button>
          </div>
        </div>

        <p className="mt-8 text-xs text-muted-foreground font-rajdhani">
          New to the hub? Register as a player to get started.
        </p>
      </div>
    </div>
  );
}
