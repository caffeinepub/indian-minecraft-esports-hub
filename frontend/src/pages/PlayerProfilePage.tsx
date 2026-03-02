import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  User, Edit2, Save, X, Trophy, Sword, Star, Target, Clock,
  TrendingUp, Award, Shield, Loader2, Blocks,
} from 'lucide-react';
import { useGetCallerUsername, useGetPlayer, useUpdateProfile } from '../hooks/useQueries';
import { formatNumber, formatFloat, getTierLabel, getTierColor } from '../lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function PlayerProfilePage() {
  const navigate = useNavigate();
  const { data: username, isLoading: usernameLoading } = useGetCallerUsername();
  // Only call useGetPlayer with a valid string — empty string disables the query via `enabled`
  const { data: player, isLoading: playerLoading } = useGetPlayer(username ?? '');
  const { mutateAsync: updateProfile, isPending: isSaving } = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ profilePictureUrl: '', favouriteGameMode: '', bio: '' });

  useEffect(() => {
    if (player) {
      setForm({
        profilePictureUrl: player.profilePictureUrl,
        favouriteGameMode: player.favouriteGameMode,
        bio: player.bio,
      });
    }
  }, [player]);

  const handleSave = async () => {
    if (!username) return;
    try {
      await updateProfile({ username, ...form });
      toast.success('Profile updated!');
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update profile');
    }
  };

  const isLoading = usernameLoading || playerLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-ink-500 text-sm">Loading profile...</span>
        </div>
      </div>
    );
  }

  if (!username || !player) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-ink-300 mx-auto mb-4" />
          <h2 className="font-heading text-xl font-bold text-ink-700 mb-2">Not Logged In</h2>
          <p className="text-ink-500 text-sm mb-4">Please login to view your profile</p>
          <Button
            onClick={() => navigate({ to: '/player-auth' })}
            className="bg-orange-500 hover:bg-orange-600 text-white rounded-sm"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  const rank = Number(player.rank) || 0;

  const statCards = [
    { label: 'Total Wins', value: formatNumber(player.totalWins), icon: <Trophy className="w-4 h-4" />, color: 'text-yellow-500' },
    { label: 'Total Losses', value: formatNumber(player.totalLosses), icon: <X className="w-4 h-4" />, color: 'text-red-500' },
    { label: 'KDR', value: formatFloat(player.kdr), icon: <Sword className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Win Rate', value: `${formatFloat(player.winRate, 1)}%`, icon: <Target className="w-4 h-4" />, color: 'text-orange-600' },
    { label: 'Total Kills', value: formatNumber(player.totalKills), icon: <Sword className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Total Deaths', value: formatNumber(player.totalDeaths), icon: <X className="w-4 h-4" />, color: 'text-red-400' },
    { label: 'Win Streak', value: formatNumber(player.currentWinStreak), icon: <TrendingUp className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Best Streak', value: formatNumber(player.longestWinStreak), icon: <Star className="w-4 h-4" />, color: 'text-yellow-500' },
    { label: 'Tournaments', value: formatNumber(player.tournamentParticipations), icon: <Award className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Tourn. Wins', value: formatNumber(player.tournamentWins), icon: <Trophy className="w-4 h-4" />, color: 'text-yellow-500' },
    { label: 'MVP Awards', value: formatNumber(player.mvpAwards), icon: <Star className="w-4 h-4" />, color: 'text-amber-500' },
    { label: 'Avg Damage', value: formatFloat(player.averageDamagePerGame, 1), icon: <Target className="w-4 h-4" />, color: 'text-orange-600' },
    { label: 'Blocks Placed', value: formatNumber(player.blocksPlaced), icon: <Blocks className="w-4 h-4" />, color: 'text-orange-400' },
    { label: 'Blocks Broken', value: formatNumber(player.blocksBroken), icon: <Blocks className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Playtime (hrs)', value: formatFloat(player.playtimeHours, 1), icon: <Clock className="w-4 h-4" />, color: 'text-orange-500' },
    { label: 'Matches', value: formatNumber(player.totalMatchesPlayed), icon: <TrendingUp className="w-4 h-4" />, color: 'text-orange-400' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-ink-950 border-b border-orange-500/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {player.profilePictureUrl ? (
                <img
                  src={player.profilePictureUrl}
                  alt={player.username}
                  className="w-20 h-20 rounded-sm object-cover border-2 border-orange-500/40"
                />
              ) : (
                <div className="w-20 h-20 rounded-sm bg-orange-500/20 border-2 border-orange-500/40 flex items-center justify-center">
                  <User className="w-10 h-10 text-orange-400" />
                </div>
              )}
              <div className="absolute -bottom-2 -right-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${getTierColor(rank)}`}>
                  {getTierLabel(rank)}
                </span>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display text-2xl font-bold text-white">{player.username}</h1>
                <Badge className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs">
                  #{rank}
                </Badge>
                {player.role === 'admin' && (
                  <Badge className="bg-orange-100 text-orange-700 border border-orange-200 text-xs">
                    <Shield className="w-3 h-3 mr-1" />Admin
                  </Badge>
                )}
              </div>
              {player.bio && (
                <p className="text-white/60 text-sm mt-1 line-clamp-2">{player.bio}</p>
              )}
              {player.favouriteGameMode && (
                <p className="text-orange-400/80 text-xs mt-1">
                  Favourite: {player.favouriteGameMode}
                </p>
              )}
            </div>

            {/* Edit Button */}
            <Button
              onClick={() => setIsEditing(!isEditing)}
              variant="outline"
              className="border-orange-500/40 text-orange-400 hover:bg-orange-500/10 hover:border-orange-400 rounded-sm flex-shrink-0"
            >
              {isEditing ? <X className="w-4 h-4 mr-1.5" /> : <Edit2 className="w-4 h-4 mr-1.5" />}
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Edit Form */}
        {isEditing && (
          <div className="bg-white border border-ink-100 rounded-sm shadow-card p-6 mb-6">
            <h2 className="font-heading font-bold text-ink-900 mb-4 flex items-center gap-2">
              <Edit2 className="w-4 h-4 text-orange-500" />
              Edit Profile
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Profile Picture URL</Label>
                <Input
                  placeholder="https://..."
                  value={form.profilePictureUrl}
                  onChange={(e) => setForm({ ...form, profilePictureUrl: e.target.value })}
                  className="border-ink-200 focus:border-orange-400 rounded-sm"
                />
              </div>
              <div>
                <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Favourite Game Mode</Label>
                <Input
                  placeholder="e.g. Survival, PvP, Creative..."
                  value={form.favouriteGameMode}
                  onChange={(e) => setForm({ ...form, favouriteGameMode: e.target.value })}
                  className="border-ink-200 focus:border-orange-400 rounded-sm"
                />
              </div>
              <div className="md:col-span-2">
                <Label className="text-ink-700 text-sm font-medium mb-1.5 block">Bio</Label>
                <Textarea
                  placeholder="Tell us about yourself..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="border-ink-200 focus:border-orange-400 rounded-sm resize-none"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() => setIsEditing(false)}
                className="border-ink-200 text-ink-600 rounded-sm"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-sm shadow-orange-sm"
              >
                {isSaving ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" />Save Changes</>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {statCards.map((stat, i) => (
            <div key={i} className="bg-white border border-ink-100 rounded-sm shadow-card p-4 hover:border-orange-200 hover:shadow-card-hover transition-all duration-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-ink-400 text-xs font-medium uppercase tracking-wider">{stat.label}</span>
                <span className={stat.color}>{stat.icon}</span>
              </div>
              <div className="font-display text-xl font-bold text-ink-900">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
