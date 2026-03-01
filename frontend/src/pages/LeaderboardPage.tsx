import React, { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Search, Filter, X, Trophy, ChevronUp, ChevronDown,
  Sword, Target, TrendingUp, Star, Award, Loader2, AlertCircle, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGetAllPlayers } from '../hooks/useQueries';
import { useAuth } from '../contexts/AuthContext';
import { PlayerRecordView } from '../backend';
import PlayerProfileModal from '../components/PlayerProfileModal';
import {
  formatNumber, formatFloat, getTierFromRank,
  getTierColor, getDisplayRank, getInitials, GAME_MODES
} from '../lib/utils';

type SortKey = 'rank' | 'wins' | 'losses' | 'matches' | 'winRate' | 'kdr' | 'kills' | 'tournamentWins' | 'mvpAwards';
type SortDir = 'asc' | 'desc';

interface Filters {
  search: string;
  gameMode: string;
  minRank: number;
  maxRank: number;
  minWins: number;
  maxWins: number;
  minWinRate: number;
  maxWinRate: number;
  minKdr: number;
  maxKdr: number;
  minTournamentWins: number;
  minMvpAwards: number;
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  gameMode: 'all',
  minRank: 0,
  maxRank: 9999,
  minWins: 0,
  maxWins: 99999,
  minWinRate: 0,
  maxWinRate: 100,
  minKdr: 0,
  maxKdr: 100,
  minTournamentWins: 0,
  minMvpAwards: 0,
};

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: players = [], isLoading, error } = useGetAllPlayers();

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerRecordView | null>(null);

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/' });
    }
  }, [isAuthenticated, navigate]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'rank' ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    let result = [...players];

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(p => p.username.toLowerCase().includes(q));
    }

    if (filters.gameMode && filters.gameMode !== 'all') {
      result = result.filter(p =>
        p.favouriteGameMode.toLowerCase() === filters.gameMode.toLowerCase() ||
        p.mostPlayedGameMode.toLowerCase() === filters.gameMode.toLowerCase()
      );
    }

    result = result.filter(p => {
      const rank = getDisplayRank(p);
      const wins = Number(p.totalWins);
      const winRate = p.winRate;
      const kdr = p.kdr;
      const tournamentWins = Number(p.tournamentWins);
      const mvpAwards = Number(p.mvpAwards);

      return (
        (rank === 0 || (rank >= filters.minRank || filters.minRank === 0)) &&
        (rank === 0 || (rank <= filters.maxRank || filters.maxRank === 9999)) &&
        wins >= filters.minWins &&
        wins <= filters.maxWins &&
        winRate >= filters.minWinRate &&
        winRate <= filters.maxWinRate &&
        kdr >= filters.minKdr &&
        kdr <= filters.maxKdr &&
        tournamentWins >= filters.minTournamentWins &&
        mvpAwards >= filters.minMvpAwards
      );
    });

    result.sort((a, b) => {
      let aVal: number, bVal: number;
      switch (sortKey) {
        case 'rank': aVal = getDisplayRank(a) || 9999; bVal = getDisplayRank(b) || 9999; break;
        case 'wins': aVal = Number(a.totalWins); bVal = Number(b.totalWins); break;
        case 'losses': aVal = Number(a.totalLosses); bVal = Number(b.totalLosses); break;
        case 'matches': aVal = Number(a.totalMatchesPlayed); bVal = Number(b.totalMatchesPlayed); break;
        case 'winRate': aVal = a.winRate; bVal = b.winRate; break;
        case 'kdr': aVal = a.kdr; bVal = b.kdr; break;
        case 'kills': aVal = Number(a.totalKills); bVal = Number(b.totalKills); break;
        case 'tournamentWins': aVal = Number(a.tournamentWins); bVal = Number(b.tournamentWins); break;
        case 'mvpAwards': aVal = Number(a.mvpAwards); bVal = Number(b.mvpAwards); break;
        default: aVal = 0; bVal = 0;
      }
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return result;
  }, [players, filters, sortKey, sortDir]);

  const hasActiveFilters = !!(filters.search || filters.gameMode !== 'all' ||
    filters.minWins > 0 || filters.minWinRate > 0 || filters.minKdr > 0 ||
    filters.minTournamentWins > 0 || filters.minMvpAwards > 0);

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ChevronUp className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-primary" /> : <ChevronDown className="w-3 h-3 text-primary" />;
  };

  if (!isAuthenticated) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-orbitron font-black text-3xl text-foreground mb-2 glow-text">
          <Trophy className="inline w-8 h-8 text-primary mr-3" />
          Leaderboard
        </h1>
        <p className="text-muted-foreground font-rajdhani">
          {players.length} players ranked · Sorted by {sortKey}
        </p>
      </div>

      {/* Search + Filter Bar */}
      <div className="mb-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
              placeholder="Search players by name..."
              className="pl-10 bg-input border-border focus:border-primary"
            />
            {filters.search && (
              <button
                onClick={() => setFilters(f => ({ ...f, search: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`gap-2 border-border ${filtersOpen || hasActiveFilters ? 'border-primary text-primary' : ''}`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <Badge className="bg-primary text-primary-foreground text-xs px-1.5 py-0 h-4">
                ON
              </Badge>
            )}
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" size="icon" onClick={resetFilters} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Advanced Filters Panel */}
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleContent>
            <div className="card-dark rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Game Mode */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">Game Mode</Label>
                <Select value={filters.gameMode} onValueChange={v => setFilters(f => ({ ...f, gameMode: v }))}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="All modes" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="all">All Modes</SelectItem>
                    {GAME_MODES.map(m => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Win Rate */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">
                  Min Win Rate: {filters.minWinRate}%
                </Label>
                <Slider
                  value={[filters.minWinRate]}
                  onValueChange={([v]) => setFilters(f => ({ ...f, minWinRate: v }))}
                  min={0} max={100} step={5}
                  className="w-full"
                />
              </div>

              {/* KDR */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">
                  Min KDR: {filters.minKdr.toFixed(1)}
                </Label>
                <Slider
                  value={[filters.minKdr]}
                  onValueChange={([v]) => setFilters(f => ({ ...f, minKdr: v }))}
                  min={0} max={20} step={0.5}
                  className="w-full"
                />
              </div>

              {/* Min Wins */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">Min Wins</Label>
                <Input
                  type="number"
                  value={filters.minWins}
                  onChange={e => setFilters(f => ({ ...f, minWins: Number(e.target.value) || 0 }))}
                  className="bg-input border-border"
                  min={0}
                />
              </div>

              {/* Min Tournament Wins */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">Min Tournament Wins</Label>
                <Input
                  type="number"
                  value={filters.minTournamentWins}
                  onChange={e => setFilters(f => ({ ...f, minTournamentWins: Number(e.target.value) || 0 }))}
                  className="bg-input border-border"
                  min={0}
                />
              </div>

              {/* Min MVP Awards */}
              <div className="space-y-2">
                <Label className="font-rajdhani font-semibold text-foreground/80 text-sm">Min MVP Awards</Label>
                <Input
                  type="number"
                  value={filters.minMvpAwards}
                  onChange={e => setFilters(f => ({ ...f, minMvpAwards: Number(e.target.value) || 0 }))}
                  className="bg-input border-border"
                  min={0}
                />
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground font-rajdhani">Loading players...</span>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-20 gap-3 text-destructive">
          <AlertCircle className="w-6 h-6" />
          <span className="font-rajdhani">Failed to load players. Please try again.</span>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="text-center py-20">
          <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground font-rajdhani text-lg">No players found</p>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={resetFilters} className="mt-3 text-primary">
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="card-dark rounded-xl overflow-hidden">
          <ScrollArea className="w-full scrollbar-thin">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  {[
                    { key: 'rank' as SortKey, label: 'Rank', icon: <Trophy className="w-3 h-3" /> },
                    { key: null, label: 'Player', icon: null },
                    { key: 'wins' as SortKey, label: 'Wins', icon: <Trophy className="w-3 h-3" /> },
                    { key: 'losses' as SortKey, label: 'Losses', icon: <Shield className="w-3 h-3" /> },
                    { key: 'matches' as SortKey, label: 'Matches', icon: <Sword className="w-3 h-3" /> },
                    { key: 'winRate' as SortKey, label: 'Win%', icon: <TrendingUp className="w-3 h-3" /> },
                    { key: 'kdr' as SortKey, label: 'KDR', icon: <Target className="w-3 h-3" /> },
                    { key: 'kills' as SortKey, label: 'Kills', icon: <Sword className="w-3 h-3" /> },
                    { key: 'tournamentWins' as SortKey, label: 'Tourn.', icon: <Star className="w-3 h-3" /> },
                    { key: 'mvpAwards' as SortKey, label: 'MVP', icon: <Award className="w-3 h-3" /> },
                  ].map(col => (
                    <th
                      key={col.label}
                      className={`px-4 py-3 text-left text-xs font-rajdhani font-semibold text-muted-foreground uppercase tracking-wider ${col.key ? 'cursor-pointer hover:text-foreground select-none' : ''}`}
                      onClick={() => col.key && handleSort(col.key)}
                    >
                      <div className="flex items-center gap-1.5">
                        {col.icon}
                        {col.label}
                        {col.key && <SortIcon k={col.key} />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAndSorted.map((player) => {
                  const displayRank = getDisplayRank(player);
                  const tier = getTierFromRank(displayRank);
                  const tierColor = getTierColor(tier);
                  return (
                    <tr
                      key={player.username}
                      className="border-b border-border/50 hover:bg-secondary/20 cursor-pointer transition-colors group"
                      onClick={() => setSelectedPlayer(player)}
                    >
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-xs font-bold font-orbitron ${
                          displayRank === 1 ? 'rank-badge-gold' :
                          displayRank === 2 ? 'rank-badge-silver' :
                          displayRank === 3 ? 'rank-badge-bronze' :
                          'bg-secondary text-muted-foreground'
                        }`}>
                          {displayRank === 0 ? '-' : displayRank}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 border border-border">
                            <AvatarImage src={player.profilePictureUrl} alt={player.username} />
                            <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                              {getInitials(player.username)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-rajdhani font-semibold text-foreground group-hover:text-primary transition-colors">
                              {player.username}
                            </div>
                            <div className={`text-xs font-rajdhani ${tierColor}`}>{tier}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-rajdhani font-semibold text-green-400">
                        {formatNumber(player.totalWins)}
                      </td>
                      <td className="px-4 py-3 text-sm font-rajdhani text-red-400">
                        {formatNumber(player.totalLosses)}
                      </td>
                      <td className="px-4 py-3 text-sm font-rajdhani text-muted-foreground">
                        {formatNumber(player.totalMatchesPlayed)}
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ScrollArea>
        </div>
      )}

      {/* Player Profile Modal */}
      <PlayerProfileModal
        player={selectedPlayer}
        open={!!selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      />
    </div>
  );
}
