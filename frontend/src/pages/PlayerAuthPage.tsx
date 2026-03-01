import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { User, Eye, EyeOff, Loader2, Lock, Sword } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useRegisterPlayer, useLinkPrincipalToUsername } from '../hooks/useQueries';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export default function PlayerAuthPage() {
  const navigate = useNavigate();
  const { login, loginStatus, identity } = useInternetIdentity();
  const { setSession } = useAuth();
  const registerPlayer = useRegisterPlayer();
  const linkPrincipal = useLinkPrincipalToUsername();

  const [showPassword, setShowPassword] = useState(false);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const isLoggingIn = loginStatus === 'logging-in';
  const isPending = registerPlayer.isPending || linkPrincipal.isPending || isLoggingIn;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      if (!identity) {
        toast.info('Connecting to Internet Identity...');
        login();
        return;
      }

      await linkPrincipal.mutateAsync({ username: loginUsername, passwordHash: loginPassword });
      setSession({ username: loginUsername, role: 'player', linkedAt: Date.now() });
      toast.success(`Welcome back, ${loginUsername}!`);
      navigate({ to: '/leaderboard' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      if (msg.includes('Invalid credentials') || msg.includes('Player not found')) {
        toast.error('Invalid username or password');
      } else {
        toast.error(msg);
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPassword.trim() || !regConfirm.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    if (regPassword !== regConfirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (regPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      if (!identity) {
        toast.info('Connecting to Internet Identity...');
        login();
        return;
      }

      await registerPlayer.mutateAsync({ username: regUsername, passwordHash: regPassword });
      setSession({ username: regUsername, role: 'player', linkedAt: Date.now() });
      toast.success(`Account created! Welcome to IMEH, ${regUsername}!`);
      navigate({ to: '/leaderboard' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      if (msg.includes('already exists')) {
        toast.error('Username already taken. Try a different one.');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
            <Sword className="w-8 h-8 text-accent" />
          </div>
          <h1 className="font-orbitron font-bold text-2xl text-foreground mb-2">Player Portal</h1>
          <p className="text-muted-foreground text-sm font-rajdhani">
            Join the Indian Minecraft eSports Hub
          </p>
        </div>

        <div className="card-dark rounded-xl p-6">
          <Tabs defaultValue="login">
            <TabsList className="w-full bg-secondary mb-6">
              <TabsTrigger value="login" className="flex-1 font-rajdhani font-semibold">Login</TabsTrigger>
              <TabsTrigger value="register" className="flex-1 font-rajdhani font-semibold">Register</TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="p-login-username" className="font-rajdhani font-semibold text-foreground/80">
                    Username
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="p-login-username"
                      value={loginUsername}
                      onChange={e => setLoginUsername(e.target.value)}
                      placeholder="Your username"
                      className="pl-10 bg-input border-border focus:border-accent"
                      disabled={isPending}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="p-login-password" className="font-rajdhani font-semibold text-foreground/80">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="p-login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      className="pl-10 pr-10 bg-input border-border focus:border-accent"
                      disabled={isPending}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {!identity && (
                  <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3 font-rajdhani">
                    <span className="text-accent font-semibold">Note:</span> You'll be prompted to connect via Internet Identity to authenticate securely.
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-rajdhani font-bold"
                  disabled={isPending}
                >
                  {isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Logging in...</>
                  ) : (
                    <><User className="w-4 h-4 mr-2" /> Login</>
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* Register Tab */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="p-reg-username" className="font-rajdhani font-semibold text-foreground/80">
                    Username
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="p-reg-username"
                      value={regUsername}
                      onChange={e => setRegUsername(e.target.value)}
                      placeholder="Choose a username"
                      className="pl-10 bg-input border-border focus:border-accent"
                      disabled={isPending}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="p-reg-password" className="font-rajdhani font-semibold text-foreground/80">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="p-reg-password"
                      type={showPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Create a password"
                      className="pl-10 pr-10 bg-input border-border focus:border-accent"
                      disabled={isPending}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="p-reg-confirm" className="font-rajdhani font-semibold text-foreground/80">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="p-reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={regConfirm}
                      onChange={e => setRegConfirm(e.target.value)}
                      placeholder="Confirm password"
                      className="pl-10 bg-input border-border focus:border-accent"
                      disabled={isPending}
                    />
                  </div>
                </div>

                {!identity && (
                  <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3 font-rajdhani">
                    <span className="text-accent font-semibold">Note:</span> You'll be prompted to connect via Internet Identity to authenticate securely.
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-rajdhani font-bold"
                  disabled={isPending}
                >
                  {isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating Account...</>
                  ) : (
                    <><Sword className="w-4 h-4 mr-2" /> Create Account</>
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-4 pt-4 border-t border-border text-center">
            <button
              onClick={() => navigate({ to: '/' })}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors font-rajdhani"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
