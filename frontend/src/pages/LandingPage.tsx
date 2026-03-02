import { useNavigate } from '@tanstack/react-router';
import { Trophy, Users, Sword, Shield, Star, ChevronRight, Zap, Target, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Trophy className="w-7 h-7 text-orange-500" />,
      title: 'Live Leaderboards',
      description: 'Real-time rankings updated instantly as players compete. See who dominates the server.',
    },
    {
      icon: <Sword className="w-7 h-7 text-orange-500" />,
      title: 'Combat Stats',
      description: 'Track KDR, total kills, deaths, win streaks, and average damage per game.',
    },
    {
      icon: <Users className="w-7 h-7 text-orange-500" />,
      title: 'Player Profiles',
      description: 'Detailed profiles with bio, favourite game mode, and full stat history.',
    },
    {
      icon: <Shield className="w-7 h-7 text-orange-500" />,
      title: 'Admin Controls',
      description: 'Powerful admin dashboard to manage players, update stats, and override ranks.',
    },
    {
      icon: <Star className="w-7 h-7 text-orange-500" />,
      title: 'Tournament Tracking',
      description: 'Monitor tournament participations, wins, and MVP awards across all events.',
    },
    {
      icon: <Target className="w-7 h-7 text-orange-500" />,
      title: 'World Stats',
      description: 'Track blocks placed, broken, and total playtime hours on the server.',
    },
  ];

  const stats = [
    { label: 'Active Players', value: '500+', icon: <Users className="w-5 h-5" /> },
    { label: 'Matches Tracked', value: '10K+', icon: <Sword className="w-5 h-5" /> },
    { label: 'Tournaments', value: '50+', icon: <Trophy className="w-5 h-5" /> },
    { label: 'MVP Awards', value: '200+', icon: <Award className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image - Minecraft-style dark landscape */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/assets/generated/landing-bg.dim_1920x1080.png')" }}
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/80 via-ink-950/60 to-ink-950/90" />
        {/* Orange accent overlay at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-orange-600/20 to-transparent" />

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <img
                src="/assets/generated/imeh-logo-orange.dim_256x256.png"
                alt="IMEH Logo"
                className="w-24 h-24 object-contain drop-shadow-2xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/generated/app-logo.dim_256x256.png';
                }}
              />
              <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-xl" />
            </div>
          </div>

          {/* Title */}
          <h1 className="font-display text-5xl md:text-7xl font-black text-white mb-4 tracking-tight text-glow-orange">
            IMEH
          </h1>
          <p className="font-heading text-xl md:text-2xl text-orange-400 font-semibold mb-4 tracking-widest uppercase">
            Minecraft Stats Tracker
          </p>
          <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            The ultimate leaderboard and stats platform for your Minecraft server.
            Track every kill, win, and tournament victory in real time.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              onClick={() => navigate({ to: '/leaderboard' })}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 text-lg rounded-sm shadow-orange transition-all duration-200 hover:shadow-orange-lg hover:scale-105 min-w-[200px]"
            >
              <Trophy className="w-5 h-5 mr-2" />
              View Leaderboard
            </Button>
            <Button
              onClick={() => navigate({ to: '/player-auth' })}
              variant="outline"
              className="border-2 border-white/60 text-white hover:bg-white/10 hover:border-orange-400 font-bold px-8 py-4 text-lg rounded-sm min-w-[200px] bg-transparent"
            >
              <Zap className="w-5 h-5 mr-2" />
              Player Login
            </Button>
          </div>

          {/* Scroll indicator */}
          <div className="mt-16 flex justify-center animate-bounce">
            <ChevronRight className="w-6 h-6 text-orange-400 rotate-90" />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-ink-950 border-y border-orange-500/30 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="flex justify-center mb-2 text-orange-500">
                  {stat.icon}
                </div>
                <div className="font-display text-2xl md:text-3xl font-bold text-white">
                  {stat.value}
                </div>
                <div className="text-white/60 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <span className="inline-block bg-orange-100 text-orange-600 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-sm mb-4">
              Features
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-950 mb-4">
              Everything You Need
            </h2>
            <p className="text-ink-500 text-lg max-w-2xl mx-auto">
              A complete stats tracking solution built for competitive Minecraft communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="bg-white border border-ink-100 rounded-sm p-6 shadow-card hover:shadow-card-hover hover:border-orange-200 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-orange-50 rounded-sm flex items-center justify-center mb-4 group-hover:bg-orange-100 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="font-heading text-lg font-bold text-ink-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-ink-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-ink-950 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern-dark opacity-30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Compete?
          </h2>
          <p className="text-white/70 text-lg mb-8">
            Join the leaderboard and prove your skills. Every match counts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => navigate({ to: '/leaderboard' })}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-sm shadow-orange hover:shadow-orange-lg transition-all duration-200"
            >
              <Trophy className="w-5 h-5 mr-2" />
              View Leaderboard
            </Button>
            <Button
              onClick={() => navigate({ to: '/admin-auth' })}
              variant="outline"
              className="border border-white/30 text-white hover:bg-white/10 hover:border-orange-400 font-bold px-8 py-3 rounded-sm bg-transparent"
            >
              <Shield className="w-5 h-5 mr-2" />
              Admin Access
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
