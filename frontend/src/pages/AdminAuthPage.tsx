import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Shield, Eye, EyeOff, Lock, User, KeyRound, Loader2 } from 'lucide-react';
import { useRegisterAdmin, useLinkPrincipalToUsername } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function AdminAuthPage() {
  const navigate = useNavigate();
  const { login, loginStatus, identity } = useInternetIdentity();
  const { mutateAsync: registerAdmin, isPending: isRegistering } = useRegisterAdmin();
  const { mutateAsync: linkPrincipal, isPending: isLinking } = useLinkPrincipalToUsername();

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', password: '', secretCode: '' });
  const [showPassLogin, setShowPassLogin] = useState(false);
  const [showPassReg, setShowPassReg] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const isAuthenticated = !!identity;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.username || !loginForm.password) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      if (!isAuthenticated) await login();
      await linkPrincipal({ username: loginForm.username, passwordHash: loginForm.password });
      toast.success('Logged in successfully!');
      navigate({ to: '/admin-dashboard' });
    } catch (err: any) {
      toast.error(err?.message || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerForm.username || !registerForm.password || !registerForm.secretCode) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      if (!isAuthenticated) await login();
      await registerAdmin({ username: registerForm.username, passwordHash: registerForm.password, secretCode: registerForm.secretCode });
      toast.success('Admin account created!');
      navigate({ to: '/admin-dashboard' });
    } catch (err: any) {
      toast.error(err?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-ink-950 border border-orange-500/40 rounded-sm flex items-center justify-center mx-auto mb-4 shadow-orange-sm">
            <Shield className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-950">Admin Access</h1>
          <p className="text-ink-500 text-sm mt-1">Restricted to authorized administrators only</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-ink-100 rounded-sm shadow-card p-6">
          <Tabs defaultValue="login">
            <TabsList className="w-full mb-6 bg-ink-50 border border-ink-100 rounded-sm p-1">
              <TabsTrigger
                value="login"
                className="flex-1 rounded-sm text-sm font-medium data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-none text-ink-600"
              >
                Login
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="flex-1 rounded-sm text-sm font-medium data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-none text-ink-600"
              >
                Register
              </TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Username</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <Input
                      placeholder="Admin username"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      className="pl-9 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <Input
                      type={showPassLogin ? 'text' : 'password'}
                      placeholder="Password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassLogin(!showPassLogin)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                    >
                      {showPassLogin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={isLinking || loginStatus === 'logging-in'}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-sm shadow-orange-sm"
                >
                  {(isLinking || loginStatus === 'logging-in') ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Logging in...</>
                  ) : (
                    <><Shield className="w-4 h-4 mr-2" />Login as Admin</>
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* Register Tab */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Username</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <Input
                      placeholder="Choose a username"
                      value={registerForm.username}
                      onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                      className="pl-9 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <Input
                      type={showPassReg ? 'text' : 'password'}
                      placeholder="Choose a password"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                      className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassReg(!showPassReg)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                    >
                      {showPassReg ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Admin Secret Code</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <Input
                      type={showSecret ? 'text' : 'password'}
                      placeholder="Enter secret code"
                      value={registerForm.secretCode}
                      onChange={(e) => setRegisterForm({ ...registerForm, secretCode: e.target.value })}
                      className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={isRegistering || loginStatus === 'logging-in'}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-sm shadow-orange-sm"
                >
                  {(isRegistering || loginStatus === 'logging-in') ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account...</>
                  ) : (
                    <><Shield className="w-4 h-4 mr-2" />Create Admin Account</>
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        <p className="text-center text-ink-400 text-xs mt-4">
          Player?{' '}
          <button onClick={() => navigate({ to: '/player-auth' })} className="text-orange-500 hover:text-orange-600 font-medium">
            Login here
          </button>
        </p>
      </div>
    </div>
  );
}
