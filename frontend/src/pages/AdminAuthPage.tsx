import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Shield, Eye, EyeOff, Loader2, Lock, User, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useRegisterAdmin, useLinkPrincipalToUsername } from '../hooks/useQueries';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export default function AdminAuthPage() {
  const navigate = useNavigate();
  const { login, loginStatus, identity } = useInternetIdentity();
  const { setSession } = useAuth();
  const registerAdmin = useRegisterAdmin();
  const linkPrincipal = useLinkPrincipalToUsername();

  const [showPassword, setShowPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  // Login form
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSecret, setRegSecret] = useState('');

  const isLoggingIn = loginStatus === 'logging-in';

  const ensureIdentity = async (): Promise<boolean> => {
    if (!identity) {
      login();
      return false;
    }
    return true;
  };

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
      setSession({ username: loginUsername, role: 'admin', linkedAt: Date.now() });
      toast.success(`Welcome back, ${loginUsername}!`);
      navigate({ to: '/admin-dashboard' });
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
    if (!regUsername.trim() || !regPassword.trim() || !regSecret.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      if (!identity) {
        toast.info('Connecting to Internet Identity...');
        login();
        return;
      }

      await registerAdmin.mutateAsync({ username: regUsername, passwordHash: regPassword, secretCode: regSecret });
      setSession({ username: regUsername, role: 'admin', linkedAt: Date.now() });
      toast.success(`Admin account created! Welcome, ${regUsername}!`);
      navigate({ to: '/admin-dashboard' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      if (msg.includes('Invalid secret code')) {
        toast.error('Invalid secret code. Access denied.');
      } else if (msg.includes('already exists')) {
        toast.error('Username already taken. Try logging in instead.');
      } else {
        toast.error(msg);
      }
    }
  };

  const isPending = registerAdmin.isPending || linkPrincipal.isPending || isLoggingIn;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 glow-purple-sm">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-orbitron font-bold text-2xl text-foreground mb-2">Admin Portal</h1>
          <p className="text-muted-foreground text-sm font-rajdhani">
            Restricted access — admin credentials required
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
                  <Label htmlFor="login-username" className="font-rajdhani font-semibold text-foreground/80">
                    Username
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-username"
                      value={loginUsername}
                      onChange={e => setLoginUsername(e.target.value)}
                      placeholder="Admin username"
                      className="pl-10 bg-input border-border focus:border-primary"
                      disabled={isPending}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="font-rajdhani font-semibold text-foreground/80">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      className="pl-10 pr-10 bg-input border-border focus:border-primary"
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
                    <span className="text-primary font-semibold">Note:</span> You'll be prompted to connect via Internet Identity to authenticate securely.
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm"
                  disabled={isPending}
                >
                  {isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Authenticating...</>
                  ) : (
                    <><Shield className="w-4 h-4 mr-2" /> Login as Admin</>
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* Register Tab */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-username" className="font-rajdhani font-semibold text-foreground/80">
                    Username
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="reg-username"
                      value={regUsername}
                      onChange={e => setRegUsername(e.target.value)}
                      placeholder="Choose a username"
                      className="pl-10 bg-input border-border focus:border-primary"
                      disabled={isPending}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-password" className="font-rajdhani font-semibold text-foreground/80">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Create a password"
                      className="pl-10 pr-10 bg-input border-border focus:border-primary"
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
                  <Label htmlFor="reg-secret" className="font-rajdhani font-semibold text-foreground/80">
                    Admin Secret Code
                  </Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="reg-secret"
                      type={showSecret ? 'text' : 'password'}
                      value={regSecret}
                      onChange={e => setRegSecret(e.target.value)}
                      placeholder="Enter secret code"
                      className="pl-10 pr-10 bg-input border-border focus:border-primary"
                      disabled={isPending}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground font-rajdhani">
                    Contact the hub owner for the admin secret code.
                  </p>
                </div>

                {!identity && (
                  <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3 font-rajdhani">
                    <span className="text-primary font-semibold">Note:</span> You'll be prompted to connect via Internet Identity to authenticate securely.
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm"
                  disabled={isPending}
                >
                  {isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating Account...</>
                  ) : (
                    <><Shield className="w-4 h-4 mr-2" /> Register as Admin</>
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
