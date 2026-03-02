import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Loader2, Crown, RotateCcw } from 'lucide-react';
import { PlayerRecordView } from '../backend';
import { useUpdatePlayerStats, useSetManualRank, useClearManualRank } from '../hooks/useQueries';
import { getDisplayRank, GAME_MODES } from '../lib/utils';
import { toast } from 'sonner';

interface EditPlayerModalProps {
  player: PlayerRecordView | null;
  open?: boolean;
  onClose: () => void;
}

interface FormState {
  totalWins: string;
  totalLosses: string;
  totalMatchesPlayed: string;
  kdr: string;
  totalKills: string;
  totalDeaths: string;
  winRate: string;
  currentWinStreak: string;
  longestWinStreak: string;
  mostPlayedGameMode: string;
  tournamentParticipations: string;
  tournamentWins: string;
  mvpAwards: string;
  averageDamagePerGame: string;
  blocksPlaced: string;
  blocksBroken: string;
  playtimeHours: string;
  profilePictureUrl: string;
  favouriteGameMode: string;
  bio: string;
  manualRank: string;
}

function toFormState(p: PlayerRecordView): FormState {
  return {
    totalWins: String(p.totalWins),
    totalLosses: String(p.totalLosses),
    totalMatchesPlayed: String(p.totalMatchesPlayed),
    kdr: String(p.kdr),
    totalKills: String(p.totalKills),
    totalDeaths: String(p.totalDeaths),
    winRate: String(p.winRate),
    currentWinStreak: String(p.currentWinStreak),
    longestWinStreak: String(p.longestWinStreak),
    mostPlayedGameMode: p.mostPlayedGameMode,
    tournamentParticipations: String(p.tournamentParticipations),
    tournamentWins: String(p.tournamentWins),
    mvpAwards: String(p.mvpAwards),
    averageDamagePerGame: String(p.averageDamagePerGame),
    blocksPlaced: String(p.blocksPlaced),
    blocksBroken: String(p.blocksBroken),
    playtimeHours: String(p.playtimeHours),
    profilePictureUrl: p.profilePictureUrl,
    favouriteGameMode: p.favouriteGameMode,
    bio: p.bio,
    manualRank:
      p.rankIsManual && p.manualRank !== undefined && p.manualRank !== null
        ? String(p.manualRank)
        : '',
  };
}

interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
  placeholder?: string;
}

function Field({ label, id, value, onChange, type = 'text', disabled, placeholder }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="font-medium text-ink-700 text-xs uppercase tracking-wider">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className="border-ink-200 focus:border-orange-400 h-8 text-sm rounded-sm"
      />
    </div>
  );
}

export default function EditPlayerModal({ player, open, onClose }: EditPlayerModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const updateStats = useUpdatePlayerStats();
  const setManualRank = useSetManualRank();
  const clearManualRank = useClearManualRank();

  useEffect(() => {
    if (player) setForm(toFormState(player));
  }, [player]);

  if (!player || !form) return null;

  const isOpen = open !== undefined ? open : true;

  const set = (key: keyof FormState) => (v: string) =>
    setForm(f => (f ? { ...f, [key]: v } : f));

  const handleSave = async () => {
    if (!form) return;
    try {
      await updateStats.mutateAsync({
        username: player.username,
        totalWins: BigInt(parseInt(form.totalWins) || 0),
        totalLosses: BigInt(parseInt(form.totalLosses) || 0),
        totalMatchesPlayed: BigInt(parseInt(form.totalMatchesPlayed) || 0),
        kdr: parseFloat(form.kdr) || 0,
        totalKills: BigInt(parseInt(form.totalKills) || 0),
        totalDeaths: BigInt(parseInt(form.totalDeaths) || 0),
        winRate: parseFloat(form.winRate) || 0,
        currentWinStreak: BigInt(parseInt(form.currentWinStreak) || 0),
        longestWinStreak: BigInt(parseInt(form.longestWinStreak) || 0),
        mostPlayedGameMode: form.mostPlayedGameMode,
        tournamentParticipations: BigInt(parseInt(form.tournamentParticipations) || 0),
        tournamentWins: BigInt(parseInt(form.tournamentWins) || 0),
        mvpAwards: BigInt(parseInt(form.mvpAwards) || 0),
        averageDamagePerGame: parseFloat(form.averageDamagePerGame) || 0,
        blocksPlaced: BigInt(parseInt(form.blocksPlaced) || 0),
        blocksBroken: BigInt(parseInt(form.blocksBroken) || 0),
        playtimeHours: parseFloat(form.playtimeHours) || 0,
        profilePictureUrl: form.profilePictureUrl,
        favouriteGameMode: form.favouriteGameMode,
        bio: form.bio,
      });

      if (form.manualRank.trim()) {
        const rankNum = parseInt(form.manualRank);
        if (!isNaN(rankNum) && rankNum > 0) {
          await setManualRank.mutateAsync({ username: player.username, rank: BigInt(rankNum) });
        }
      }

      toast.success(`${player.username}'s stats updated!`);
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update stats');
    }
  };

  const handleClearRank = async () => {
    try {
      await clearManualRank.mutateAsync({ username: player.username });
      setForm(f => (f ? { ...f, manualRank: '' } : f));
      toast.success('Manual rank cleared — auto-rank restored');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to clear rank');
    }
  };

  const isPending =
    updateStats.isPending || setManualRank.isPending || clearManualRank.isPending;
  const displayRank = getDisplayRank(player);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white border border-ink-100 p-0 overflow-hidden rounded-sm shadow-card-hover">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-ink-100 bg-ink-950">
          <DialogTitle className="font-display text-xl text-white flex items-center gap-3">
            <Crown className="w-5 h-5 text-orange-400" />
            <span>Edit:</span>
            <span className="text-orange-400">{player.username}</span>
            {player.rankIsManual && (
              <Badge variant="outline" className="text-yellow-400 border-yellow-400/50 text-xs">
                Manual Rank #{displayRank}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] scrollbar-thin">
          <div className="px-6 py-4 bg-gray-50">
            <Tabs defaultValue="stats">
              <TabsList className="w-full mb-5 bg-white border border-ink-100 rounded-sm p-1">
                {['stats', 'tournament', 'world', 'profile', 'rank'].map((tab) => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="flex-1 text-xs font-medium rounded-sm capitalize data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-none text-ink-600"
                  >
                    {tab === 'stats' ? 'Combat' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* Combat Stats */}
              <TabsContent value="stats">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Total Wins" id="totalWins" value={form.totalWins} onChange={set('totalWins')} type="number" />
                  <Field label="Total Losses" id="totalLosses" value={form.totalLosses} onChange={set('totalLosses')} type="number" />
                  <Field label="Matches Played" id="totalMatchesPlayed" value={form.totalMatchesPlayed} onChange={set('totalMatchesPlayed')} type="number" />
                  <Field label="Win Rate (%)" id="winRate" value={form.winRate} onChange={set('winRate')} type="number" placeholder="0.00" />
                  <Field label="Total Kills" id="totalKills" value={form.totalKills} onChange={set('totalKills')} type="number" />
                  <Field label="Total Deaths" id="totalDeaths" value={form.totalDeaths} onChange={set('totalDeaths')} type="number" />
                  <Field label="KDR" id="kdr" value={form.kdr} onChange={set('kdr')} type="number" placeholder="0.00" />
                  <Field label="Avg Damage/Game" id="averageDamagePerGame" value={form.averageDamagePerGame} onChange={set('averageDamagePerGame')} type="number" placeholder="0.00" />
                  <Field label="Current Win Streak" id="currentWinStreak" value={form.currentWinStreak} onChange={set('currentWinStreak')} type="number" />
                  <Field label="Longest Win Streak" id="longestWinStreak" value={form.longestWinStreak} onChange={set('longestWinStreak')} type="number" />
                  <div className="col-span-2 space-y-1.5">
                    <Label className="font-medium text-ink-700 text-xs uppercase tracking-wider">Most Played Game Mode</Label>
                    <Select value={form.mostPlayedGameMode} onValueChange={set('mostPlayedGameMode')}>
                      <SelectTrigger className="border-ink-200 h-8 text-sm rounded-sm">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-ink-100 rounded-sm">
                        <SelectItem value="">None</SelectItem>
                        {GAME_MODES.map(m => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>

              {/* Tournament */}
              <TabsContent value="tournament">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Tournament Participations" id="tournamentParticipations" value={form.tournamentParticipations} onChange={set('tournamentParticipations')} type="number" />
                  <Field label="Tournament Wins" id="tournamentWins" value={form.tournamentWins} onChange={set('tournamentWins')} type="number" />
                  <Field label="MVP Awards" id="mvpAwards" value={form.mvpAwards} onChange={set('mvpAwards')} type="number" />
                </div>
              </TabsContent>

              {/* World */}
              <TabsContent value="world">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Blocks Placed" id="blocksPlaced" value={form.blocksPlaced} onChange={set('blocksPlaced')} type="number" />
                  <Field label="Blocks Broken" id="blocksBroken" value={form.blocksBroken} onChange={set('blocksBroken')} type="number" />
                  <Field label="Playtime (hours)" id="playtimeHours" value={form.playtimeHours} onChange={set('playtimeHours')} type="number" placeholder="0.0" />
                </div>
              </TabsContent>

              {/* Profile */}
              <TabsContent value="profile">
                <div className="space-y-3">
                  <Field
                    label="Profile Picture URL"
                    id="profilePictureUrl"
                    value={form.profilePictureUrl}
                    onChange={set('profilePictureUrl')}
                    placeholder="https://..."
                  />
                  <div className="space-y-1.5">
                    <Label className="font-medium text-ink-700 text-xs uppercase tracking-wider">Favourite Game Mode</Label>
                    <Select value={form.favouriteGameMode} onValueChange={set('favouriteGameMode')}>
                      <SelectTrigger className="border-ink-200 h-8 text-sm rounded-sm">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-ink-100 rounded-sm">
                        <SelectItem value="">None</SelectItem>
                        {GAME_MODES.map(m => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-medium text-ink-700 text-xs uppercase tracking-wider">Bio</Label>
                    <Textarea
                      value={form.bio}
                      onChange={e => set('bio')(e.target.value)}
                      placeholder="Player bio..."
                      className="border-ink-200 focus:border-orange-400 text-sm resize-none rounded-sm"
                      rows={4}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Rank Override */}
              <TabsContent value="rank">
                <div className="space-y-4">
                  <div className="bg-orange-50 border border-orange-200 rounded-sm p-4 text-sm text-orange-700">
                    <p className="mb-1 font-semibold">
                      Current rank: {displayRank === 0 ? 'Unranked' : `#${displayRank}`}
                      {player.rankIsManual && (
                        <span className="ml-2 text-yellow-600">(Manual Override)</span>
                      )}
                    </p>
                    <p className="text-orange-600 text-xs">
                      Set a manual rank to override the auto-calculated position. Leave blank to use auto-rank.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="font-medium text-ink-700 text-xs uppercase tracking-wider">
                      Manual Rank Override
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={form.manualRank}
                        onChange={e => set('manualRank')(e.target.value)}
                        placeholder="e.g. 1"
                        className="border-ink-200 focus:border-orange-400 h-8 text-sm rounded-sm"
                        min={1}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearRank}
                        disabled={!player.rankIsManual || clearManualRank.isPending}
                        className="gap-1.5 border-ink-200 text-ink-600 hover:text-ink-900 whitespace-nowrap rounded-sm"
                      >
                        {clearManualRank.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <RotateCcw className="w-3 h-3" />
                        )}
                        Clear Override
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t border-ink-100 bg-white gap-2">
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
            onClick={handleSave}
            disabled={isPending}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-sm shadow-orange-sm"
          >
            {isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
