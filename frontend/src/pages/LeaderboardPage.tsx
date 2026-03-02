import { useState, useMemo } from 'react';
import { Search, Trophy, ChevronUp, ChevronDown, Filter, X, Shield, Sword, Star, Target } from 'lucide-react';
import { useGetAllPlayers } from '../hooks/useQueries';
import { PlayerRecordView } from '../backend';
import { getRankBadgeClass, getTierLabel, getTierColor, formatNumber, formatFloat } from '../lib/utils';
import PlayerProfileModal from '../components/PlayerProfileModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

type SortField = 'rank' | 'username' | 'totalWins' | 'kdr' | 'totalKills' | 'winRate' | 'tournamentWins' | 'mvpAwards';
type SortDir = 'asc' | 'desc';

export default function LeaderboardPage() {
  const { data: players = [], isLoading, error } = useGetAllPlayers();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filterGameMode, setFilterGameMode] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerRecordView | null>(null);

  const gameModes = useMemo(() => {
    const modes = new Set<string>();
    players.forEach((p) => {
      if (p.mostPlayedGameMode) modes.add(p.mostPlayedGameMode);
    });
    return Array.from(modes);
  }, [players]);

  const sorted = useMemo(() => {
    let list = [...players];
    if (search) {
      list = list.filter((p) => p.username.toLowerCase().includes(search.toLowerCase()));
    }
    if (filterGameMode !== 'all') {
      list = list.filter((p) => p.mostPlayedGameMode === filterGameMode);
    }
    list.sort((a, b) => {
      let av: number, bv: number;
      switch (sortField) {
        case 'rank': av = Number(a.rank); bv = Number(b.rank); break;
        case 'username': return sortDir === 'asc' ? a.username.localeCompare(b.username) : b.username.localeCompare(a.username);
        case 'totalWins': av = Number(a.totalWins); bv = Number(b.totalWins); break;
        case 'kdr': av = a.kdr; bv = b.kdr; break;
        case 'totalKills': av = Number(a.totalKills); bv = Number(b.totalKills); break;
        case 'winRate': av = a.winRate; bv = b.winRate; break;
        case 'tournamentWins': av = Number(a.tournamentWins); bv = Number(b.tournamentWins); break;
        case 'mvpAwards': av = Number(a.mvpAwards); bv = Number(b.mvpAwards); break;
        default: av = Number(a.rank); bv = Number(b.rank);
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });
    return list;
  }, [players, search, sortField, sortDir, filterGameMode]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir(field === 'rank' ? 'asc' : 'desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-orange-500" />
      : <ChevronDown className="w-3 h-3 text-orange-500" />;
  };

  const top3 = sorted.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-ink-950 border-b border-orange-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-7 h-7 text-orange-500" />
            <h1 className="font-display text-3xl font-bold text-white">Leaderboard</h1>
          </div>
          <p className="text-white/60 text-sm">
            Rankings based on wins, kills, tournament victories, and MVP awards.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top 3 Podium */}
        {!isLoading && top3.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-10">
            {[top3[1], top3[0], top3[2]].map((player, idx) => {
              const podiumRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              const isFirst = podiumRank === 1;
              return (
                <div
                  key={player.username}
                  onClick={() => setSelectedPlayer(player)}
                  className={`cursor-pointer rounded-sm border text-center p-4 transition-all duration-200 hover:shadow-card-hover ${
                    isFirst
                      ? 'bg-white border-yellow-300 shadow-card'
                      : 'bg-white border-ink-100 shadow-card mt-4'
                  }`}
                >
                  <div className={`text-2xl font-display font-black mb-1 ${
                    podiumRank === 1 ? 'text-yellow-500' : podiumRank === 2 ? 'text-zinc-400' : 'text-orange-600'
                  }`}>
                    #{podiumRank}
                  </div>
                  {player.profilePictureUrl ? (
                    <img
                      src={player.profilePictureUrl}
                      alt={player.username}
                      className="w-14 h-14 rounded-sm object-cover mx-auto mb-2 border-2 border-orange-200"
                    />
                  ) : (
                    <div className={`w-14 h-14 rounded-sm mx-auto mb-2 flex items-center justify-center text-xl font-bold border-2 ${
                      isFirst ? 'bg-yellow-50 border-yellow-200 text-yellow-600' : 'bg-orange-50 border-orange-200 text-orange-500'
                    }`}>
                      {player.username[0].toUpperCase()}
                    </div>
                  )}
                  <div className="font-heading font-bold text-ink-900 text-sm truncate">{player.username}</div>
                  <div className="text-xs text-ink-500 mt-1">{formatNumber(player.totalWins)} wins</div>
                  <div className={`text-xs mt-1.5 px-2 py-0.5 rounded-sm inline-block font-medium ${getTierColor(podiumRank)}`}>
                    {getTierLabel(podiumRank)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white border border-ink-100 rounded-sm shadow-card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <Input
                placeholder="Search players..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 border-ink-200 focus:border-orange-400 rounded-sm"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 border-ink-200 rounded-sm ${showFilters ? 'bg-orange-50 border-orange-300 text-orange-600' : 'text-ink-600'}`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {filterGameMode !== 'all' && (
                <Badge className="bg-orange-500 text-white text-xs ml-1 px-1.5 py-0">1</Badge>
              )}
            </Button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-ink-100 flex flex-wrap gap-3 items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink-600 font-medium">Game Mode:</span>
                <Select value={filterGameMode} onValueChange={setFilterGameMode}>
                  <SelectTrigger className="w-40 border-ink-200 rounded-sm text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-ink-100 rounded-sm">
                    <SelectItem value="all">All Modes</SelectItem>
                    {gameModes.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {filterGameMode !== 'all' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilterGameMode('all')}
                  className="text-ink-500 hover:text-ink-700 rounded-sm"
                >
                  <X className="w-3 h-3 mr-1" /> Clear
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white border border-ink-100 rounded-sm shadow-card overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-ink-500 text-sm">Loading leaderboard...</span>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Shield className="w-10 h-10 text-ink-300 mx-auto mb-3" />
                <p className="text-ink-500 font-medium">Failed to load leaderboard</p>
                <p className="text-ink-400 text-sm mt-1">Please try again later</p>
              </div>
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Trophy className="w-10 h-10 text-ink-200 mx-auto mb-3" />
                <p className="text-ink-500 font-medium">No players found</p>
                <p className="text-ink-400 text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-ink-50 border-b border-ink-100 hover:bg-ink-50">
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider w-16"
                      onClick={() => handleSort('rank')}
                    >
                      <div className="flex items-center gap-1">Rank <SortIcon field="rank" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('username')}
                    >
                      <div className="flex items-center gap-1">Player <SortIcon field="username" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('totalWins')}
                    >
                      <div className="flex items-center gap-1"><Trophy className="w-3 h-3" /> Wins <SortIcon field="totalWins" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('kdr')}
                    >
                      <div className="flex items-center gap-1"><Sword className="w-3 h-3" /> KDR <SortIcon field="kdr" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('winRate')}
                    >
                      <div className="flex items-center gap-1"><Target className="w-3 h-3" /> Win% <SortIcon field="winRate" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('tournamentWins')}
                    >
                      <div className="flex items-center gap-1"><Star className="w-3 h-3" /> Tourn. <SortIcon field="tournamentWins" /></div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider"
                      onClick={() => handleSort('mvpAwards')}
                    >
                      <div className="flex items-center gap-1">MVP <SortIcon field="mvpAwards" /></div>
                    </TableHead>
                    <TableHead className="text-ink-600 font-semibold text-xs uppercase tracking-wider">Tier</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sorted.map((player, idx) => {
                    const rank = Number(player.rank) || idx + 1;
                    return (
                      <TableRow
                        key={player.username}
                        className="cursor-pointer border-b border-ink-50 hover:bg-orange-50/50 transition-colors"
                        onClick={() => setSelectedPlayer(player)}
                      >
                        <TableCell>
                          <span className={`font-display font-bold text-sm ${getRankBadgeClass(rank)} rank-badge`}>
                            #{rank}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            {player.profilePictureUrl ? (
                              <img
                                src={player.profilePictureUrl}
                                alt={player.username}
                                className="w-8 h-8 rounded-sm object-cover border border-ink-100"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-500 font-bold text-sm">
                                {player.username[0].toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-medium text-ink-900 text-sm">{player.username}</div>
                              {player.mostPlayedGameMode && (
                                <div className="text-xs text-ink-400">{player.mostPlayedGameMode}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-ink-800 text-sm">{formatNumber(player.totalWins)}</TableCell>
                        <TableCell className="text-sm">
                          <span className={`font-semibold ${player.kdr >= 2 ? 'text-orange-600' : player.kdr >= 1 ? 'text-amber-600' : 'text-ink-500'}`}>
                            {formatFloat(player.kdr)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className={`font-semibold ${player.winRate >= 60 ? 'text-orange-600' : player.winRate >= 40 ? 'text-amber-600' : 'text-ink-500'}`}>
                            {formatFloat(player.winRate, 1)}%
                          </span>
                        </TableCell>
                        <TableCell className="font-medium text-ink-700 text-sm">{formatNumber(player.tournamentWins)}</TableCell>
                        <TableCell className="font-medium text-ink-700 text-sm">{formatNumber(player.mvpAwards)}</TableCell>
                        <TableCell>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${getTierColor(rank)}`}>
                            {getTierLabel(rank)}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Count */}
        {!isLoading && sorted.length > 0 && (
          <p className="text-center text-ink-400 text-sm mt-4">
            Showing {sorted.length} of {players.length} players
          </p>
        )}
      </div>

      {/* Player Profile Modal */}
      {selectedPlayer && (
        <PlayerProfileModal
          player={selectedPlayer}
          open={!!selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </div>
  );
}
