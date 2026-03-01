import React, { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  User, Edit, Save, X, Loader2, Trophy, Sword, Target,
  TrendingUp, Star, Award, Clock, Blocks, Flame, Crown, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '../contexts/AuthContext';
import { useGetCallerUsername, useGetPlayer, useUpdateProfile } from '../hooks/useQueries';
import {
  formatNumber, formatFloat, formatPlaytime, formatDate,
  getRankLabel, getTierFromRank, getTierColor, getDisplayRank,
  getInitials, GAME_MODES
} from '../lib/utils';
import { toast } from 'sonner';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  highlight?: boolean;
}

function StatCard({ icon, label, value, highlight }: StatCardProps) {
  return (
    <div className={`stat-card ${highlight ? 'border-primary/40' : ''}`}>
      <div className={`mb-1 ${highlight ? 'text-primary' : 'text-muted-foreground'}`}>
        {icon}
      </div>
      <div className={`font-bold font-rajdhani text-lg ${highlight ? 'text-primary' : 'text-foreground'}`}>
        {value}
      </div>
      <div className="text-xs text-muted-foreground font-rajdhani">{label}</div>
    </div>
  );
}

export default function PlayerProfilePage() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, session } = useAuth();

  const { data: username, isLoading: usernameLoading } = useGetCallerUsername();
  const { data: player, isLoading: playerLoading } = useGetPlayer(username ?? '');
  const updateProfile = useUpdateProfile();

  const [editing, setEditing] = useState(false);
  const [pfpUrl, setPfpUrl] = useState('');
  const [favGameMode, setFavGameMode] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/' });
    }
    if (isAdmin) {
      navigate({ to: '/admin-dashboard' });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    if (player) {
      setPfpUrl(player.profilePictureUrl);
      setFavGameMode(player.favouriteGameMode);
      setBio(player.bio);
    }
  }, [player]);

  if (!isAuthenticated || isAdmin) return null;

  const isLoading = usernameLoading || playerLoading;

  const handleSave = async () => {
    if (!username) return;
    try {
      await updateProfile.mutateAsync({
        username,
        profilePictureUrl: pfpUrl,
        favouriteGameMode: favGameMode,
        bio,
      });
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    if (player) {
      setPfpUrl(player.profilePictureUrl);
      setFavGameMode(player.favouriteGameMode);
      setBio(player.bio);
    }
    setEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground font-rajdhani">Loading profile...</span>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <AlertCircle className="w-12 h-12 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground font-rajdhani text-lg">Profile not found</p>
          <p className="text-muted-foreground font-rajdhani text-sm text-center">
            Your account may not be fully set up yet. Contact an admin if this persists.
          </p>
        </div>
      </div>
    );
  }

  const displayRank = getDisplayRank(player);
  const tier = getTierFromRank(displayRank);
  const tierColor = getTierColor(tier);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Profile Header */}
      <div className="card-dark rounded-xl overflow-hidden mb-6">
        <div className="relative bg-gradient-to-br from-primary/20 via-card to-accent/10 p-6">
          <div className="absolute inset-0 bg-grid-pattern opacity-20" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <Avatar className="w-24 h-24 border-2 border-primary/50 glow-purple-sm">
                <AvatarImage src={editing ? pfpUrl : player.profilePictureUrl} alt={player.username} />
                <AvatarFallback className="bg-primary/20 text-primary text-3xl font-bold font-orbitron">
                  {getInitials(player.username)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <h1 className="font-orbitron font-black text-2xl text-foreground glow-text mb-2">
                {player.username}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge className={`font-orbitron text-xs px-2 py-0.5 ${
                  displayRank === 1 ? 'rank-badge-gold' :
                  displayRank === 2 ? 'rank-badge-silver' :
                  displayRank === 3 ? 'rank-badge-bronze' :
                  'rank-badge-purple'
                }`}>
                  {getRankLabel(displayRank)}
                </Badge>
                <Badge variant="outline" className={`font-rajdhani text-xs ${tierColor} border-current`}>
                  {tier}
                </Badge>
                {player.rankIsManual && (
                  <Badge variant="outline" className="text-xs text-yellow-400 border-yellow-400/50 font-rajdhani">
                    Manual Rank
                  </Badge>
                )}
                {(editing ? favGameMode : player.favouriteGameMode) && (
                  <Badge variant="secondary" className="text-xs font-rajdhani">
                    {editing ? favGameMode : player.favouriteGameMode}
                  </Badge>
                )}
              </div>
              {!editing && player.bio && (
                <p className="text-sm text-muted-foreground font-rajdhani leading-relaxed">
                  {player.bio}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {editing ? (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCancel}
                    disabled={updateProfile.isPending}
                    className="gap-1.5 font-rajdhani"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={updateProfile.isPending}
                    className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani glow-purple-sm"
                  >
                    {updateProfile.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(true)}
                  className="gap-1.5 border-border hover:border-primary hover:text-primary font-rajdhani"
                >
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        {editing && (
          <div className="px-6 pb-6 pt-4 border-t border-border space-y-4">
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">
                Profile Picture URL
              </Label>
              <Input
                value={pfpUrl}
                onChange={e => setPfpUrl(e.target.value)}
                placeholder="https://example.com/avatar.png"
                className="bg-input border-border focus:border-primary"
                disabled={updateProfile.isPending}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">
                Favourite Game Mode
              </Label>
              <Select value={favGameMode} onValueChange={setFavGameMode} disabled={updateProfile.isPending}>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select your favourite mode" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="">None</SelectItem>
                  {GAME_MODES.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">Bio</Label>
              <Textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Tell the community about yourself..."
                className="bg-input border-border focus:border-primary resize-none font-rajdhani"
                rows={3}
                disabled={updateProfile.isPending}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <ScrollArea className="scrollbar-thin">
        <div className="space-y-6">
          {/* Core Performance */}
          <div>
            <h2 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4" /> Core Performance
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={<Trophy className="w-4 h-4" />} label="Total Wins" value={formatNumber(player.totalWins)} highlight />
              <StatCard icon={<X className="w-4 h-4" />} label="Total Losses" value={formatNumber(player.totalLosses)} />
              <StatCard icon={<Sword className="w-4 h-4" />} label="Matches Played" value={formatNumber(player.totalMatchesPlayed)} />
              <StatCard icon={<TrendingUp className="w-4 h-4" />} label="Win Rate" value={`${formatFloat(player.winRate)}%`} highlight />
              <StatCard icon={<Target className="w-4 h-4" />} label="KDR" value={formatFloat(player.kdr)} highlight />
              <StatCard icon={<Sword className="w-4 h-4" />} label="Avg Damage" value={formatFloat(player.averageDamagePerGame)} />
            </div>
          </div>

          <Separator className="bg-border" />

          {/* Combat */}
          <div>
            <h2 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
              <Sword className="w-4 h-4" /> Combat Stats
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={<Sword className="w-4 h-4" />} label="Total Kills" value={formatNumber(player.totalKills)} highlight />
              <StatCard icon={<User className="w-4 h-4" />} label="Total Deaths" value={formatNumber(player.totalDeaths)} />
              <StatCard icon={<Flame className="w-4 h-4" />} label="Win Streak" value={formatNumber(player.currentWinStreak)} highlight />
              <StatCard icon={<Crown className="w-4 h-4" />} label="Best Streak" value={formatNumber(player.longestWinStreak)} highlight />
              <StatCard icon={<Target className="w-4 h-4" />} label="Most Played" value={player.mostPlayedGameMode || 'N/A'} />
            </div>
          </div>

          <Separator className="bg-border" />

          {/* Tournament */}
          <div>
            <h2 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
              <Star className="w-4 h-4" /> Tournament & Awards
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={<Trophy className="w-4 h-4" />} label="Tournament Wins" value={formatNumber(player.tournamentWins)} highlight />
              <StatCard icon={<Star className="w-4 h-4" />} label="Participations" value={formatNumber(player.tournamentParticipations)} />
              <StatCard icon={<Award className="w-4 h-4" />} label="MVP Awards" value={formatNumber(player.mvpAwards)} highlight />
            </div>
          </div>

          <Separator className="bg-border" />

          {/* World */}
          <div>
            <h2 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
              <Blocks className="w-4 h-4" /> World Stats
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={<Blocks className="w-4 h-4" />} label="Blocks Placed" value={formatNumber(player.blocksPlaced)} />
              <StatCard icon={<Blocks className="w-4 h-4" />} label="Blocks Broken" value={formatNumber(player.blocksBroken)} />
              <StatCard icon={<Clock className="w-4 h-4" />} label="Playtime" value={formatPlaytime(player.playtimeHours)} highlight />
            </div>
          </div>

          <div className="text-xs text-muted-foreground font-rajdhani text-center pb-4">
            Member since {formatDate(player.registrationDate)}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
