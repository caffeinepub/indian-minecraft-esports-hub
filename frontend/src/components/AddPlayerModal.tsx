import { useState } from 'react';
import { Loader2, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAddPlayerRecord } from '../hooks/useQueries';
import { UserRole } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface AddPlayerModalProps {
  open?: boolean;
  onClose: () => void;
}

export default function AddPlayerModal({ open, onClose }: AddPlayerModalProps) {
  const { mutateAsync: addPlayer, isPending } = useAddPlayerRecord();
  const [form, setForm] = useState({ username: '', password: '', role: UserRole.user });
  const [showPass, setShowPass] = useState(false);

  const isOpen = open !== undefined ? open : true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      await addPlayer({ username: form.username, passwordHash: form.password, role: form.role });
      toast.success(`Player "${form.username}" added successfully!`);
      setForm({ username: '', password: '', role: UserRole.user });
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-white border border-ink-100 rounded-sm shadow-card-hover">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-ink-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-orange-500" />
            Add New Player
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="font-medium text-ink-700 text-sm">
              Username <span className="text-red-500">*</span>
            </Label>
            <Input
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              placeholder="Player username"
              className="border-ink-200 focus:border-orange-400 rounded-sm"
              disabled={isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="font-medium text-ink-700 text-sm">
              Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Initial password"
                className="border-ink-200 focus:border-orange-400 rounded-sm pr-10"
                disabled={isPending}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="font-medium text-ink-700 text-sm">Role</Label>
            <Select
              value={form.role}
              onValueChange={(v) => setForm({ ...form, role: v as UserRole })}
            >
              <SelectTrigger className="border-ink-200 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white border-ink-100 rounded-sm">
                <SelectItem value={UserRole.user}>Player</SelectItem>
                <SelectItem value={UserRole.admin}>Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="border-ink-200 text-ink-600 rounded-sm"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-sm shadow-orange-sm"
            >
              {isPending ? (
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
