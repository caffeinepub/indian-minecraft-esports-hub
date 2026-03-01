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
  open: boolean;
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
      <Label htmlFor={id} className="font-rajdhani font-semibold text-foreground/80 text-xs">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className="bg-input border-border focus:border-primary h-8 text-sm"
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
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="font-orbitron text-xl text-foreground flex items-center gap-3">
            <span>Edit Player:</span>
            <span className="text-primary">{player.username}</span>
            {player.rankIsManual && (
              <Badge variant="outline" className="text-yellow-400 border-yellow-400/50 text-xs">
                Manual Rank #{displayRank}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] scrollbar-thin">
          <div className="px-6 py-4">
            <Tabs defaultValue="stats">
              <TabsList className="w-full bg-secondary mb-5">
                <TabsTrigger value="stats" className="flex-1 font-rajdhani font-semibold text-xs">
                  Combat Stats
                </TabsTrigger>
                <TabsTrigger value="tournament" className="flex-1 font-rajdhani font-semibold text-xs">
                  Tournament
                </TabsTrigger>
                <TabsTrigger value="world" className="flex-1 font-rajdhani font-semibold text-xs">
                  World
                </TabsTrigger>
                <TabsTrigger value="profile" className="flex-1 font-rajdhani font-semibold text-xs">
                  Profile
                </TabsTrigger>
                <TabsTrigger value="rank" className="flex-1 font-rajdhani font-semibold text-xs">
                  Rank
                </TabsTrigger>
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
                    <Label className="font-rajdhani font-semibold text-foreground/80 text-xs">Most Played Game Mode</Label>
                    <Select value={form.mostPlayedGameMode} onValueChange={set('mostPlayedGameMode')}>
                      <SelectTrigger className="bg-input border-border h-8 text-sm">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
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
                    <Label className="font-rajdhani font-semibold text-foreground/80 text-xs">Favourite Game Mode</Label>
                    <Select value={form.favouriteGameMode} onValueChange={set('favouriteGameMode')}>
                      <SelectTrigger className="bg-input border-border h-8 text-sm">
                        <SelectValue placeholder="Select mode" />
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
                    <Label className="font-rajdhani font-semibold text-foreground/80 text-xs">Bio</Label>
                    <Textarea
                      value={form.bio}
                      onChange={e => set('bio')(e.target.value)}
                      placeholder="Player bio..."
                      className="bg-input border-border focus:border-primary text-sm resize-none"
                      rows={4}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Rank Override */}
              <TabsContent value="rank">
                <div className="space-y-4">
                  <div className="bg-secondary/30 rounded-lg p-4 text-sm font-rajdhani text-muted-foreground">
                    <p className="mb-1">
                      <span className="text-foreground font-semibold">Current rank:</span>{' '}
                      {displayRank === 0 ? 'Unranked' : `#${displayRank}`}
                      {player.rankIsManual && (
                        <span className="ml-2 text-yellow-400">(Manual Override)</span>
                      )}
                    </p>
                    <p>
                      Set a manual rank to override the auto-calculated position. Leave blank to use auto-rank.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="font-rajdhani font-semibold text-foreground/80 text-xs">
                      Manual Rank Override
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={form.manualRank}
                        onChange={e => set('manualRank')(e.target.value)}
                        placeholder="e.g. 1"
                        className="bg-input border-border focus:border-primary h-8 text-sm"
                        min={1}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearRank}
                        disabled={!player.rankIsManual || clearManualRank.isPending}
                        className="gap-1.5 border-border text-muted-foreground hover:text-foreground whitespace-nowrap"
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

                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-rajdhani">
                    <Crown className="w-3 h-3 text-yellow-400" />
                    Manual rank takes precedence over auto-calculated rank.
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t border-border gap-2">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isPending}
            className="font-rajdhani"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isPending}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-rajdhani font-bold glow-purple-sm"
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
