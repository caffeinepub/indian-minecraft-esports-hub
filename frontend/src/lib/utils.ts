import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PlayerRecordView } from '../backend';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: bigint | number): string {
  const num = typeof n === 'bigint' ? Number(n) : n;
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return num.toString();
}

export function formatFloat(n: number, decimals = 2): string {
  return n.toFixed(decimals);
}

export function formatPlaytime(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  const days = Math.floor(hours / 24);
  const remaining = hours % 24;
  return `${days}d ${remaining.toFixed(0)}h`;
}

export function getRankBadgeClass(rank: bigint | number): string {
  const r = typeof rank === 'bigint' ? Number(rank) : rank;
  if (r === 1) return 'rank-badge-gold';
  if (r === 2) return 'rank-badge-silver';
  if (r === 3) return 'rank-badge-bronze';
  return 'rank-badge-purple';
}

export function getRankLabel(rank: bigint | number): string {
  const r = typeof rank === 'bigint' ? Number(rank) : rank;
  if (r === 0) return 'Unranked';
  return `#${r}`;
}

export function getTierFromRank(rank: bigint | number): string {
  const r = typeof rank === 'bigint' ? Number(rank) : rank;
  if (r === 0) return 'Unranked';
  if (r <= 3) return 'Legend';
  if (r <= 10) return 'Diamond';
  if (r <= 25) return 'Platinum';
  if (r <= 50) return 'Gold';
  if (r <= 100) return 'Silver';
  return 'Bronze';
}

export function getTierColor(tier: string): string {
  switch (tier) {
    case 'Legend': return 'text-yellow-400';
    case 'Diamond': return 'text-cyan-400';
    case 'Platinum': return 'text-purple-300';
    case 'Gold': return 'text-yellow-500';
    case 'Silver': return 'text-gray-300';
    case 'Bronze': return 'text-orange-400';
    default: return 'text-muted-foreground';
  }
}

export function computeWeightedScore(player: PlayerRecordView): number {
  return (
    Number(player.totalWins) * 3 +
    Number(player.totalKills) * 0.5 +
    Number(player.tournamentWins) * 10 +
    Number(player.mvpAwards) * 5 -
    Number(player.totalLosses)
  );
}

export function getDisplayRank(player: PlayerRecordView): number {
  if (player.rankIsManual && player.manualRank !== undefined && player.manualRank !== null) {
    return Number(player.manualRank);
  }
  return Number(player.rank);
}

export function getInitials(username: string): string {
  return username.slice(0, 2).toUpperCase();
}

export function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const GAME_MODES = [
  'Survival',
  'Bedwars',
  'SkyWars',
  'UHC',
  'PvP',
  'Factions',
  'Hunger Games',
  'Creative',
  'Hardcore',
  'Minigames',
  'Skyblock',
  'Prison',
  'Parkour',
  'Build Battle',
  'Murder Mystery',
];
