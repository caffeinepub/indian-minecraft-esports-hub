import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Settings, Lock, Eye, EyeOff, Save, ArrowLeft, Loader2, Shield } from 'lucide-react';
import { useChangeAdminSecretCode } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const { mutateAsync: changeCode, isPending } = useChangeAdminSecretCode();

  const [form, setForm] = useState({ currentPassword: '', newCode: '', confirmCode: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newCode || !form.confirmCode) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.newCode !== form.confirmCode) {
      toast.error('New codes do not match');
      return;
    }
    if (form.newCode.length < 4) {
      toast.error('Secret code must be at least 4 characters');
      return;
    }
    try {
      await changeCode({ currentPassword: form.currentPassword, newCode: form.newCode });
      toast.success('Admin secret code updated successfully!');
      setForm({ currentPassword: '', newCode: '', confirmCode: '' });
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update secret code');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-ink-950 border-b border-orange-500/20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => navigate({ to: '/admin-dashboard' })}
              className="text-white/60 hover:text-white hover:bg-white/10 rounded-sm -ml-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back
            </Button>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-10 h-10 bg-orange-500/20 border border-orange-500/40 rounded-sm flex items-center justify-center">
              <Settings className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">Admin Settings</h1>
              <p className="text-white/50 text-sm">Manage admin secret code</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border border-ink-100 rounded-sm shadow-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-orange-500" />
            <h2 className="font-heading font-bold text-ink-900">Change Admin Secret Code</h2>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-sm p-4 mb-6">
            <p className="text-orange-700 text-sm">
              <strong>Warning:</strong> The admin secret code is used for new admin registrations.
              Make sure to share the new code with authorized administrators only.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Current Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                <Input
                  type={showCurrent ? 'text' : 'password'}
                  placeholder="Your current admin password"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                  className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label className="text-ink-700 text-sm font-medium mb-1.5 block">New Secret Code</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                <Input
                  type={showNew ? 'text' : 'password'}
                  placeholder="New secret code"
                  value={form.newCode}
                  onChange={(e) => setForm({ ...form, newCode: e.target.value })}
                  className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Confirm New Code</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                <Input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm new secret code"
                  value={form.confirmCode}
                  onChange={(e) => setForm({ ...form, confirmCode: e.target.value })}
                  className="pl-9 pr-10 border-ink-200 focus:border-orange-400 focus:ring-orange-400/20 rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/admin-dashboard' })}
                className="border-ink-200 text-ink-600 rounded-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-sm shadow-orange-sm"
              >
                {isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" />Update Secret Code</>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
