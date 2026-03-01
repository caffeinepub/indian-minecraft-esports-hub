import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Settings, KeyRound, Lock, Eye, EyeOff, Loader2, Shield, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '../contexts/AuthContext';
import { useChangeAdminSecretCode } from '../hooks/useQueries';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated, session } = useAuth();
  const changeCode = useChangeAdminSecretCode();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newCode, setNewCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewCode, setShowNewCode] = useState(false);
  const [success, setSuccess] = useState(false);

  React.useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate({ to: '/' });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  if (!isAuthenticated || !isAdmin) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim() || !newCode.trim() || !confirmCode.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    if (newCode !== confirmCode) {
      toast.error('New codes do not match');
      return;
    }
    if (newCode.length < 6) {
      toast.error('New secret code must be at least 6 characters');
      return;
    }

    try {
      await changeCode.mutateAsync({ currentPassword, newCode });
      setSuccess(true);
      setCurrentPassword('');
      setNewCode('');
      setConfirmCode('');
      toast.success('Admin secret code updated successfully!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update secret code';
      if (msg.includes('incorrect') || msg.includes('password')) {
        toast.error('Current password is incorrect');
      } else if (msg.includes('principal') || msg.includes('linked')) {
        toast.error('Your account is not linked to a principal. Please log out and log in again.');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-orbitron font-black text-3xl text-foreground mb-2 glow-text flex items-center gap-3">
          <Settings className="w-8 h-8 text-primary" />
          Admin Settings
        </h1>
        <p className="text-muted-foreground font-rajdhani">
          Manage global admin configuration
        </p>
      </div>

      {/* Admin Info Card */}
      <div className="card-dark rounded-xl p-5 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <div className="font-rajdhani font-bold text-foreground">{session?.username}</div>
          <div className="text-xs text-muted-foreground font-rajdhani">Administrator Account</div>
        </div>
        <div className="ml-auto">
          <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded font-rajdhani font-semibold">
            ADMIN
          </span>
        </div>
      </div>

      {/* Change Secret Code */}
      <div className="card-dark rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-orbitron font-bold text-lg text-foreground">Change Admin Secret Code</h2>
            <p className="text-xs text-muted-foreground font-rajdhani">
              This code is required for new admin registrations
            </p>
          </div>
        </div>

        {success && (
          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-5">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div>
              <p className="text-green-400 font-rajdhani font-semibold text-sm">Secret code updated!</p>
              <p className="text-green-400/70 font-rajdhani text-xs">
                New admins must use the updated code to register.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current Password */}
          <div className="space-y-2">
            <Label htmlFor="current-password" className="font-rajdhani font-semibold text-foreground/80">
              Current Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="current-password"
                type={showCurrentPw ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="Your current admin password"
                className="pl-10 pr-10 bg-input border-border focus:border-primary"
                disabled={changeCode.isPending}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground font-rajdhani">
              Enter your account password to confirm this change.
            </p>
          </div>

          {/* New Secret Code */}
          <div className="space-y-2">
            <Label htmlFor="new-code" className="font-rajdhani font-semibold text-foreground/80">
              New Secret Code
            </Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="new-code"
                type={showNewCode ? 'text' : 'password'}
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                placeholder="New admin secret code"
                className="pl-10 pr-10 bg-input border-border focus:border-primary"
                disabled={changeCode.isPending}
              />
              <button
                type="button"
                onClick={() => setShowNewCode(!showNewCode)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showNewCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Code */}
          <div className="space-y-2">
            <Label htmlFor="confirm-code" className="font-rajdhani font-semibold text-foreground/80">
              Confirm New Secret Code
            </Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="confirm-code"
                type={showNewCode ? 'text' : 'password'}
                value={confirmCode}
                onChange={e => setConfirmCode(e.target.value)}
                placeholder="Confirm new secret code"
                className="pl-10 bg-input border-border focus:border-primary"
                disabled={changeCode.isPending}
              />
            </div>
          </div>

          <div className="bg-secondary/30 rounded-lg p-3 text-xs text-muted-foreground font-rajdhani">
            <span className="text-yellow-400 font-semibold">⚠ Warning:</span> Changing the secret code will immediately affect all future admin registrations. Existing admin accounts are not affected.
          </div>

          <Button
            type="submit"
            disabled={changeCode.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm"
          >
            {changeCode.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating...</>
            ) : (
              <><KeyRound className="w-4 h-4 mr-2" /> Update Secret Code</>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
