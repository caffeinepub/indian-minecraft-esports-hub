import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Users, Search, Plus, Edit, Eye, Trophy, Sword, Star, Shield,
  TrendingUp, Crown, ChevronUp, ChevronDown,
} from 'lucide-react';
import { useGetAllPlayers } from '../hooks/useQueries';
import { PlayerRecordView } from '../backend';
import { formatNumber, formatFloat, getTierLabel, getTierColor } from '../lib/utils';
import AddPlayerModal from '../components/AddPlayerModal';
import EditPlayerModal from '../components/EditPlayerModal';
import PlayerProfileModal from '../components/PlayerProfileModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip';

type SortField = 'rank' | 'username' | 'totalWins' | 'kdr' | 'winRate';
type SortDir = 'asc' | 'desc';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { data: players = [], isLoading } = useGetAllPlayers();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editPlayer, setEditPlayer] = useState<PlayerRecordView | null>(null);
  const [viewPlayer, setViewPlayer] = useState<PlayerRecordView | null>(null);

  const filtered = players
    .filter((p) => p.username.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av: number, bv: number;
      switch (sortField) {
        case 'rank': av = Number(a.rank); bv = Number(b.rank); break;
        case 'username': return sortDir === 'asc' ? a.username.localeCompare(b.username) : b.username.localeCompare(a.username);
        case 'totalWins': av = Number(a.totalWins); bv = Number(b.totalWins); break;
        case 'kdr': av = a.kdr; bv = b.kdr; break;
        case 'winRate': av = a.winRate; bv = b.winRate; break;
        default: av = Number(a.rank); bv = Number(b.rank);
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-orange-500" />
      : <ChevronDown className="w-3 h-3 text-orange-500" />;
  };

  const totalWins = players.reduce((s, p) => s + Number(p.totalWins), 0);
  const totalKills = players.reduce((s, p) => s + Number(p.totalKills), 0);
  const totalTournamentWins = players.reduce((s, p) => s + Number(p.tournamentWins), 0);

  const stats = [
    { label: 'Total Players', value: players.length, icon: <Users className="w-5 h-5" />, color: 'text-orange-500' },
    { label: 'Total Wins', value: formatNumber(totalWins), icon: <Trophy className="w-5 h-5" />, color: 'text-yellow-500' },
    { label: 'Total Kills', value: formatNumber(totalKills), icon: <Sword className="w-5 h-5" />, color: 'text-orange-600' },
    { label: 'Tournament Wins', value: formatNumber(totalTournamentWins), icon: <Star className="w-5 h-5" />, color: 'text-amber-500' },
  ];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-ink-950 border-b border-orange-500/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 border border-orange-500/40 rounded-sm flex items-center justify-center">
                  <Crown className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-white">Admin Dashboard</h1>
                  <p className="text-white/50 text-sm">Manage players and stats</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: '/admin-settings' })}
                  className="text-white/60 hover:text-white hover:bg-white/10 rounded-sm"
                >
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white border border-ink-100 rounded-sm shadow-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-ink-500 text-xs font-medium uppercase tracking-wider">{stat.label}</span>
                  <span className={stat.color}>{stat.icon}</span>
                </div>
                <div className="font-display text-2xl font-bold text-ink-900">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Players Table */}
          <div className="bg-white border border-ink-100 rounded-sm shadow-card">
            {/* Table Header */}
            <div className="flex items-center justify-between p-4 border-b border-ink-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" />
                <h2 className="font-heading font-bold text-ink-900">All Players</h2>
                <Badge className="bg-orange-100 text-orange-700 border border-orange-200 text-xs">
                  {players.length}
                </Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <Input
                    placeholder="Search players..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 w-56 border-ink-200 focus:border-orange-400 rounded-sm text-sm"
                  />
                </div>
                <Button
                  onClick={() => setShowAddModal(true)}
                  className="bg-orange-500 hover:bg-orange-600 text-white rounded-sm shadow-orange-sm font-medium"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Player
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-ink-500 text-sm">Loading players...</span>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-ink-50 border-b border-ink-100 hover:bg-ink-50">
                      <TableHead className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider w-16" onClick={() => handleSort('rank')}>
                        <div className="flex items-center gap-1">Rank <SortIcon field="rank" /></div>
                      </TableHead>
                      <TableHead className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider" onClick={() => handleSort('username')}>
                        <div className="flex items-center gap-1">Player <SortIcon field="username" /></div>
                      </TableHead>
                      <TableHead className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider" onClick={() => handleSort('totalWins')}>
                        <div className="flex items-center gap-1">Wins <SortIcon field="totalWins" /></div>
                      </TableHead>
                      <TableHead className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider" onClick={() => handleSort('kdr')}>
                        <div className="flex items-center gap-1">KDR <SortIcon field="kdr" /></div>
                      </TableHead>
                      <TableHead className="cursor-pointer select-none text-ink-600 font-semibold text-xs uppercase tracking-wider" onClick={() => handleSort('winRate')}>
                        <div className="flex items-center gap-1">Win% <SortIcon field="winRate" /></div>
                      </TableHead>
                      <TableHead className="text-ink-600 font-semibold text-xs uppercase tracking-wider">Role</TableHead>
                      <TableHead className="text-ink-600 font-semibold text-xs uppercase tracking-wider">Tier</TableHead>
                      <TableHead className="text-ink-600 font-semibold text-xs uppercase tracking-wider text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((player, idx) => {
                      const rank = Number(player.rank) || idx + 1;
                      return (
                        <TableRow key={player.username} className="border-b border-ink-50 hover:bg-orange-50/40 transition-colors">
                          <TableCell>
                            <span className="font-display font-bold text-sm text-ink-700">#{rank}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2.5">
                              {player.profilePictureUrl ? (
                                <img src={player.profilePictureUrl} alt={player.username} className="w-8 h-8 rounded-sm object-cover border border-ink-100" />
                              ) : (
                                <div className="w-8 h-8 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-500 font-bold text-sm">
                                  {player.username[0].toUpperCase()}
                                </div>
                              )}
                              <span className="font-medium text-ink-900 text-sm">{player.username}</span>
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
                          <TableCell>
                            <Badge className={`text-xs rounded-sm ${player.role === 'admin' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-ink-100 text-ink-600 border border-ink-200'}`}>
                              {player.role === 'admin' ? (
                                <><Shield className="w-3 h-3 mr-1" />Admin</>
                              ) : 'Player'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${getTierColor(rank)}`}>
                              {getTierLabel(rank)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setViewPlayer(player)}
                                    className="w-8 h-8 text-ink-400 hover:text-orange-500 hover:bg-orange-50 rounded-sm"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-ink-900 text-white text-xs">View Profile</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setEditPlayer(player)}
                                    className="w-8 h-8 text-ink-400 hover:text-orange-500 hover:bg-orange-50 rounded-sm"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-ink-900 text-white text-xs">Edit Player</TooltipContent>
                              </Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-ink-400">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No players found</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {showAddModal && (
          <AddPlayerModal
            open={showAddModal}
            onClose={() => setShowAddModal(false)}
          />
        )}
        {editPlayer && (
          <EditPlayerModal
            player={editPlayer}
            open={!!editPlayer}
            onClose={() => setEditPlayer(null)}
          />
        )}
        {viewPlayer && (
          <PlayerProfileModal
            player={viewPlayer}
            open={!!viewPlayer}
            onClose={() => setViewPlayer(null)}
          />
        )}
      </div>
    </TooltipProvider>
  );
}
