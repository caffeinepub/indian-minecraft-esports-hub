import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Trophy, Sword, Shield, Star, Zap, Clock, Blocks,
  Target, TrendingUp, Award, Flame, Crown
} from 'lucide-react';
import { PlayerRecordView } from '../backend';
import {
  formatNumber, formatFloat, formatPlaytime, formatDate,
  getRankLabel, getTierFromRank, getTierColor, getDisplayRank, getInitials
} from '../lib/utils';

interface PlayerProfileModalProps {
  player: PlayerRecordView | null;
  open: boolean;
  onClose: () => void;
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  highlight?: boolean;
}

function StatItem({ icon, label, value, highlight }: StatItemProps) {
  return (
    <div className={`stat-card flex items-center gap-3 ${highlight ? 'border-primary/40' : ''}`}>
      <div className={`${highlight ? 'text-primary' : 'text-muted-foreground'}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-muted-foreground font-rajdhani">{label}</div>
        <div className={`font-bold font-rajdhani text-sm ${highlight ? 'text-primary' : 'text-foreground'}`}>
          {value}
        </div>
      </div>
    </div>
  );
}

export default function PlayerProfileModal({ player, open, onClose }: PlayerProfileModalProps) {
  if (!player) return null;

  const displayRank = getDisplayRank(player);
  const tier = getTierFromRank(displayRank);
  const tierColor = getTierColor(tier);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border p-0 overflow-hidden">
        {/* Header Banner */}
        <div className="relative bg-gradient-to-br from-primary/20 via-card to-accent/10 p-6 pb-4">
          <div className="absolute inset-0 bg-grid-pattern opacity-30" />
          <DialogHeader className="relative z-10">
            <div className="flex items-start gap-4">
              <Avatar className="w-20 h-20 border-2 border-primary/50 glow-purple-sm">
                <AvatarImage src={player.profilePictureUrl} alt={player.username} />
                <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold font-orbitron">
                  {getInitials(player.username)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <DialogTitle className="font-orbitron text-2xl text-foreground glow-text mb-1">
                  {player.username}
                </DialogTitle>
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
                  {player.favouriteGameMode && (
                    <Badge variant="secondary" className="text-xs font-rajdhani">
                      {player.favouriteGameMode}
                    </Badge>
                  )}
                </div>
                {player.bio && (
                  <p className="text-sm text-muted-foreground font-rajdhani leading-relaxed line-clamp-2">
                    {player.bio}
                  </p>
                )}
              </div>
            </div>
          </DialogHeader>
        </div>

        <ScrollArea className="max-h-[60vh] scrollbar-thin">
          <div className="p-6 space-y-6">
            {/* Core Stats */}
            <div>
              <h3 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4" /> Core Performance
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Trophy className="w-4 h-4" />} label="Total Wins" value={formatNumber(player.totalWins)} highlight />
                <StatItem icon={<Shield className="w-4 h-4" />} label="Total Losses" value={formatNumber(player.totalLosses)} />
                <StatItem icon={<Sword className="w-4 h-4" />} label="Matches Played" value={formatNumber(player.totalMatchesPlayed)} />
                <StatItem icon={<TrendingUp className="w-4 h-4" />} label="Win Rate" value={`${formatFloat(player.winRate)}%`} highlight />
                <StatItem icon={<Target className="w-4 h-4" />} label="KDR" value={formatFloat(player.kdr)} highlight />
                <StatItem icon={<Zap className="w-4 h-4" />} label="Avg Damage" value={formatFloat(player.averageDamagePerGame)} />
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Kill Stats */}
            <div>
              <h3 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
                <Sword className="w-4 h-4" /> Combat Stats
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Sword className="w-4 h-4" />} label="Total Kills" value={formatNumber(player.totalKills)} highlight />
                <StatItem icon={<Shield className="w-4 h-4" />} label="Total Deaths" value={formatNumber(player.totalDeaths)} />
                <StatItem icon={<Flame className="w-4 h-4" />} label="Win Streak" value={formatNumber(player.currentWinStreak)} highlight />
                <StatItem icon={<Crown className="w-4 h-4" />} label="Best Streak" value={formatNumber(player.longestWinStreak)} highlight />
                <StatItem icon={<Target className="w-4 h-4" />} label="Most Played" value={player.mostPlayedGameMode || 'N/A'} />
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Tournament Stats */}
            <div>
              <h3 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
                <Star className="w-4 h-4" /> Tournament & Awards
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Trophy className="w-4 h-4" />} label="Tournament Wins" value={formatNumber(player.tournamentWins)} highlight />
                <StatItem icon={<Star className="w-4 h-4" />} label="Participations" value={formatNumber(player.tournamentParticipations)} />
                <StatItem icon={<Award className="w-4 h-4" />} label="MVP Awards" value={formatNumber(player.mvpAwards)} highlight />
              </div>
            </div>

            <Separator className="bg-border" />

            {/* World Stats */}
            <div>
              <h3 className="font-orbitron text-sm text-primary mb-3 flex items-center gap-2">
                <Blocks className="w-4 h-4" /> World Stats
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Blocks className="w-4 h-4" />} label="Blocks Placed" value={formatNumber(player.blocksPlaced)} />
                <StatItem icon={<Blocks className="w-4 h-4" />} label="Blocks Broken" value={formatNumber(player.blocksBroken)} />
                <StatItem icon={<Clock className="w-4 h-4" />} label="Playtime" value={formatPlaytime(player.playtimeHours)} highlight />
              </div>
            </div>

            {/* Registration */}
            <div className="text-xs text-muted-foreground font-rajdhani text-center pt-2">
              Member since {formatDate(player.registrationDate)}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
