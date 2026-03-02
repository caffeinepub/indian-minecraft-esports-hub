import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Trophy, Sword, Shield, Star, Zap, Clock,
  Target, TrendingUp, Award, Flame, Crown, User, Blocks,
} from 'lucide-react';
import { PlayerRecordView } from '../backend';
import {
  formatNumber, formatFloat, formatPlaytime, formatDate,
  getRankLabel, getTierFromRank, getTierColor, getDisplayRank, getInitials,
} from '../lib/utils';

interface PlayerProfileModalProps {
  player: PlayerRecordView | null;
  open?: boolean;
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
    <div className={`flex items-center gap-3 bg-white border rounded-sm p-3 transition-colors ${highlight ? 'border-orange-200 bg-orange-50/50' : 'border-ink-100'}`}>
      <div className={`${highlight ? 'text-orange-500' : 'text-ink-400'}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-ink-400 font-medium uppercase tracking-wider">{label}</div>
        <div className={`font-bold text-sm mt-0.5 ${highlight ? 'text-orange-600' : 'text-ink-800'}`}>
          {value}
        </div>
      </div>
    </div>
  );
}

export default function PlayerProfileModal({ player, open, onClose }: PlayerProfileModalProps) {
  if (!player) return null;

  const isOpen = open !== undefined ? open : true;
  const displayRank = getDisplayRank(player);
  const tier = getTierFromRank(displayRank);
  const tierColorClass = getTierColor(displayRank);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white border border-ink-100 p-0 overflow-hidden rounded-sm shadow-card-hover">
        {/* Header */}
        <div className="bg-ink-950 p-6 pb-5">
          <DialogHeader>
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-sm border-2 border-orange-500/40 overflow-hidden flex-shrink-0 bg-orange-500/20 flex items-center justify-center">
                {player.profilePictureUrl ? (
                  <img src={player.profilePictureUrl} alt={player.username} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-orange-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <DialogTitle className="font-display text-xl text-white mb-2">
                  {player.username}
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-bold text-orange-400 text-sm">
                    {getRankLabel(displayRank)}
                  </span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${tierColorClass}`}>
                    {tier}
                  </span>
                  {player.rankIsManual && (
                    <Badge variant="outline" className="text-xs text-yellow-400 border-yellow-400/50">
                      Manual Rank
                    </Badge>
                  )}
                  {player.favouriteGameMode && (
                    <span className="text-xs bg-white/10 text-white/70 px-2 py-0.5 rounded-sm">
                      {player.favouriteGameMode}
                    </span>
                  )}
                </div>
                {player.bio && (
                  <p className="text-sm text-white/60 mt-2 line-clamp-2 leading-relaxed">
                    {player.bio}
                  </p>
                )}
              </div>
            </div>
          </DialogHeader>
        </div>

        <ScrollArea className="max-h-[60vh] scrollbar-thin">
          <div className="p-6 space-y-5 bg-gray-50">
            {/* Core Stats */}
            <div>
              <h3 className="font-heading font-bold text-ink-700 text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                <Trophy className="w-4 h-4 text-orange-500" /> Core Performance
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Trophy className="w-4 h-4" />} label="Total Wins" value={formatNumber(player.totalWins)} highlight />
                <StatItem icon={<Shield className="w-4 h-4" />} label="Total Losses" value={formatNumber(player.totalLosses)} />
                <StatItem icon={<Sword className="w-4 h-4" />} label="Matches" value={formatNumber(player.totalMatchesPlayed)} />
                <StatItem icon={<TrendingUp className="w-4 h-4" />} label="Win Rate" value={`${formatFloat(player.winRate)}%`} highlight />
                <StatItem icon={<Target className="w-4 h-4" />} label="KDR" value={formatFloat(player.kdr)} highlight />
                <StatItem icon={<Zap className="w-4 h-4" />} label="Avg Damage" value={formatFloat(player.averageDamagePerGame)} />
              </div>
            </div>

            <Separator className="bg-ink-100" />

            {/* Combat Stats */}
            <div>
              <h3 className="font-heading font-bold text-ink-700 text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                <Sword className="w-4 h-4 text-orange-500" /> Combat Stats
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Sword className="w-4 h-4" />} label="Total Kills" value={formatNumber(player.totalKills)} highlight />
                <StatItem icon={<Shield className="w-4 h-4" />} label="Total Deaths" value={formatNumber(player.totalDeaths)} />
                <StatItem icon={<Flame className="w-4 h-4" />} label="Win Streak" value={formatNumber(player.currentWinStreak)} highlight />
                <StatItem icon={<Crown className="w-4 h-4" />} label="Best Streak" value={formatNumber(player.longestWinStreak)} highlight />
                <StatItem icon={<Target className="w-4 h-4" />} label="Most Played" value={player.mostPlayedGameMode || 'N/A'} />
              </div>
            </div>

            <Separator className="bg-ink-100" />

            {/* Tournament Stats */}
            <div>
              <h3 className="font-heading font-bold text-ink-700 text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                <Star className="w-4 h-4 text-orange-500" /> Tournament & Awards
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Trophy className="w-4 h-4" />} label="Tournament Wins" value={formatNumber(player.tournamentWins)} highlight />
                <StatItem icon={<Star className="w-4 h-4" />} label="Participations" value={formatNumber(player.tournamentParticipations)} />
                <StatItem icon={<Award className="w-4 h-4" />} label="MVP Awards" value={formatNumber(player.mvpAwards)} highlight />
              </div>
            </div>

            <Separator className="bg-ink-100" />

            {/* World Stats */}
            <div>
              <h3 className="font-heading font-bold text-ink-700 text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                <Blocks className="w-4 h-4 text-orange-500" /> World Stats
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <StatItem icon={<Blocks className="w-4 h-4" />} label="Blocks Placed" value={formatNumber(player.blocksPlaced)} />
                <StatItem icon={<Blocks className="w-4 h-4" />} label="Blocks Broken" value={formatNumber(player.blocksBroken)} />
                <StatItem icon={<Clock className="w-4 h-4" />} label="Playtime" value={formatPlaytime(player.playtimeHours)} highlight />
              </div>
            </div>

            {/* Registration */}
            <div className="text-xs text-ink-400 text-center pt-1">
              Member since {formatDate(player.registrationDate)}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
