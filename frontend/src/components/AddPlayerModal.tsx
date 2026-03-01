import React, { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserPlus, Eye, EyeOff } from 'lucide-react';
import { UserRole } from '../backend';
import { useAddPlayerRecord } from '../hooks/useQueries';
import { toast } from 'sonner';

interface AddPlayerModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddPlayerModal({ open, onClose }: AddPlayerModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [showPassword, setShowPassword] = useState(false);

  const addPlayer = useAddPlayerRecord();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const userRole: UserRole = role === 'admin' ? UserRole.admin : UserRole.user;
      await addPlayer.mutateAsync({ username, passwordHash: password, role: userRole });
      toast.success(`Player "${username}" added successfully!`);
      setUsername('');
      setPassword('');
      setRole('user');
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add player';
      if (msg.includes('already exists')) {
        toast.error('Username already exists');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-orbitron text-xl text-foreground flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            Add New Player
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="add-username" className="font-rajdhani font-semibold text-foreground/80">
              Username <span className="text-destructive">*</span>
            </Label>
            <Input
              id="add-username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Player username"
              className="bg-input border-border focus:border-primary"
              disabled={addPlayer.isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-password" className="font-rajdhani font-semibold text-foreground/80">
              Password <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Input
                id="add-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Initial password"
                className="bg-input border-border focus:border-primary pr-10"
                disabled={addPlayer.isPending}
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

          <div className="space-y-1.5">
            <Label className="font-rajdhani font-semibold text-foreground/80">Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as 'admin' | 'user')}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="user">Player</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={addPlayer.isPending}
              className="font-rajdhani"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={addPlayer.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm"
            >
              {addPlayer.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...</>
              ) : (
                <><UserPlus className="w-4 h-4 mr-2" /> Add Player</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
