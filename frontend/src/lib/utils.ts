import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PlayerRecordView } from '../backend';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRankColor(rank: number): string {
  if (rank === 1) return 'text-yellow-500';
  if (rank === 2) return 'text-zinc-400';
  if (rank === 3) return 'text-orange-600';
  return 'text-ink-500';
}

export function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
  if (rank === 2) return 'bg-zinc-100 text-zinc-600 border border-zinc-300';
  if (rank === 3) return 'bg-orange-100 text-orange-700 border border-orange-300';
  if (rank <= 10) return 'bg-orange-50 text-orange-600 border border-orange-200';
  return 'bg-ink-50 text-ink-500 border border-ink-200';
}

export function getRankLabel(rank: number): string {
  if (rank === 0) return 'Unranked';
  return `#${rank}`;
}

export function getTierLabel(rank: number): string {
  if (rank === 0) return 'Unranked';
  if (rank === 1) return 'Champion';
  if (rank <= 3) return 'Elite';
  if (rank <= 10) return 'Pro';
  if (rank <= 25) return 'Veteran';
  if (rank <= 50) return 'Skilled';
  return 'Rookie';
}

/** Returns a string alias for the tier based on rank — used by older components */
export function getTierFromRank(rank: number): string {
  return getTierLabel(rank);
}

export function getTierColor(rankOrTier: number | string): string {
  const rank = typeof rankOrTier === 'string' ? parseTierToRank(rankOrTier) : rankOrTier;
  if (rank === 0) return 'bg-ink-50 text-ink-400 border border-ink-100';
  if (rank === 1) return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
  if (rank <= 3) return 'bg-orange-100 text-orange-700 border border-orange-300';
  if (rank <= 10) return 'bg-orange-50 text-orange-600 border border-orange-200';
  if (rank <= 25) return 'bg-amber-50 text-amber-600 border border-amber-200';
  if (rank <= 50) return 'bg-ink-50 text-ink-600 border border-ink-200';
  return 'bg-ink-50 text-ink-400 border border-ink-100';
}

function parseTierToRank(tier: string): number {
  switch (tier) {
    case 'Champion': return 1;
    case 'Elite': return 2;
    case 'Pro': return 5;
    case 'Veteran': return 15;
    case 'Skilled': return 30;
    case 'Rookie': return 60;
    default: return 0;
  }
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

export function formatNumber(n: number | bigint): string {
  const num = typeof n === 'bigint' ? Number(n) : n;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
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
