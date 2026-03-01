import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Shield, UserPlus, Edit, Search, Trophy, Sword, Target,
  TrendingUp, Star, Award, Loader2, AlertCircle, Crown, Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useGetAllPlayers } from '../hooks/useQueries';
import { useAuth } from '../contexts/AuthContext';
import { PlayerRecordView } from '../backend';
import EditPlayerModal from '../components/EditPlayerModal';
import AddPlayerModal from '../components/AddPlayerModal';
import PlayerProfileModal from '../components/PlayerProfileModal';
import {
  formatNumber, formatFloat, getTierFromRank, getTierColor,
  getDisplayRank, getInitials, formatPlaytime
} from '../lib/utils';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated } = useAuth();
  const { data: players = [], isLoading, error } = useGetAllPlayers();

  const [search, setSearch] = useState('');
  const [editPlayer, setEditPlayer] = useState<PlayerRecordView | null>(null);
  const [viewPlayer, setViewPlayer] = useState<PlayerRecordView | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  React.useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate({ to: '/' });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  if (!isAuthenticated || !isAdmin) return null;

  const filtered = players.filter(p =>
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  const totalWins = players.reduce((sum, p) => sum + Number(p.totalWins), 0);
  const totalMatches = players.reduce((sum, p) => sum + Number(p.totalMatchesPlayed), 0);
  const totalMvps = players.reduce((sum, p) => sum + Number(p.mvpAwards), 0);

  return (
    <TooltipProvider>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-orbitron font-black text-3xl text-foreground mb-1 glow-text flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground font-rajdhani">
              Manage all players, stats, and rankings
            </p>
          </div>
          <Button
            onClick={() => setAddOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Add Player
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Players', value: players.length, icon: <Users className="w-5 h-5" />, color: 'text-primary' },
            { label: 'Total Wins', value: formatNumber(totalWins), icon: <Trophy className="w-5 h-5" />, color: 'text-green-400' },
            { label: 'Total Matches', value: formatNumber(totalMatches), icon: <Sword className="w-5 h-5" />, color: 'text-accent' },
            { label: 'Total MVPs', value: formatNumber(totalMvps), icon: <Award className="w-5 h-5" />, color: 'text-yellow-400' },
          ].map(stat => (
            <div key={stat.label} className="card-dark rounded-xl p-4">
              <div className={`${stat.color} mb-2`}>{stat.icon}</div>
              <div className="font-orbitron font-bold text-xl text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground font-rajdhani">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search players..."
            className="pl-10 bg-input border-border focus:border-primary"
          />
        </div>

        {/* Players Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground font-rajdhani">Loading players...</span>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20 gap-3 text-destructive">
            <AlertCircle className="w-6 h-6" />
            <span className="font-rajdhani">Failed to load players.</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground font-rajdhani text-lg">No players found</p>
          </div>
        ) : (
          <div className="card-dark rounded-xl overflow-hidden">
            <ScrollArea className="w-full scrollbar-thin">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    {['Rank', 'Player', 'Role', 'W/L', 'Win%', 'KDR', 'Kills', 'Tourn.W', 'MVP', 'Playtime', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-rajdhani font-semibold text-muted-foreground uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(player => {
                    const displayRank = getDisplayRank(player);
                    const tier = getTierFromRank(displayRank);
                    const tierColor = getTierColor(tier);
                    return (
                      <tr
                        key={player.username}
                        className="border-b border-border/50 hover:bg-secondary/10 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded text-xs font-bold font-orbitron ${
                              displayRank === 1 ? 'rank-badge-gold' :
                              displayRank === 2 ? 'rank-badge-silver' :
                              displayRank === 3 ? 'rank-badge-bronze' :
                              'bg-secondary text-muted-foreground'
                            }`}>
                              {displayRank === 0 ? '-' : displayRank}
                            </span>
                            {player.rankIsManual && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="cursor-default">
                                    <Crown className="w-3 h-3 text-yellow-400" />
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent className="bg-card border-border text-foreground text-xs font-rajdhani">
                                  Manual rank override
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-7 h-7 border border-border">
                              <AvatarImage src={player.profilePictureUrl} alt={player.username} />
                              <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                                {getInitials(player.username)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <button
                                onClick={() => setViewPlayer(player)}
                                className="font-rajdhani font-semibold text-foreground hover:text-primary transition-colors text-sm"
                              >
                                {player.username}
                              </button>
                              <div className={`text-xs font-rajdhani ${tierColor}`}>{tier}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={player.role === 'admin' ? 'default' : 'secondary'}
                            className={`text-xs font-rajdhani ${player.role === 'admin' ? 'bg-primary/20 text-primary border-primary/30' : ''}`}
                          >
                            {player.role === 'admin' ? 'Admin' : 'Player'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani">
                          <span className="text-green-400">{formatNumber(player.totalWins)}</span>
                          <span className="text-muted-foreground mx-1">/</span>
                          <span className="text-red-400">{formatNumber(player.totalLosses)}</span>
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani font-semibold text-primary">
                          {formatFloat(player.winRate)}%
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani font-semibold text-accent">
                          {formatFloat(player.kdr)}
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani text-muted-foreground">
                          {formatNumber(player.totalKills)}
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani text-yellow-400">
                          {formatNumber(player.tournamentWins)}
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani text-orange-400">
                          {formatNumber(player.mvpAwards)}
                        </td>
                        <td className="px-4 py-3 text-sm font-rajdhani text-muted-foreground">
                          {formatPlaytime(player.playtimeHours)}
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditPlayer(player)}
                            className="gap-1.5 border-border hover:border-primary hover:text-primary text-xs font-rajdhani h-7"
                          >
                            <Edit className="w-3 h-3" />
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ScrollArea>
          </div>
        )}

        {/* Modals */}
        <EditPlayerModal
          player={editPlayer}
          open={!!editPlayer}
          onClose={() => setEditPlayer(null)}
        />
        <AddPlayerModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
        />
        <PlayerProfileModal
          player={viewPlayer}
          open={!!viewPlayer}
          onClose={() => setViewPlayer(null)}
        />
      </div>
    </TooltipProvider>
  );
}
