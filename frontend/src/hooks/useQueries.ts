import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { PlayerRecordView, UserProfile, UserRole } from '../backend';

// ─── Auth / Session ───────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetCallerUsername() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<string | null>({
    queryKey: ['callerUsername'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUsername();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

// ─── Registration / Login ─────────────────────────────────────────────────────

export function useRegisterAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, passwordHash, secretCode }: { username: string; passwordHash: string; secretCode: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerAdmin(username, passwordHash, secretCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['callerUsername'] });
      queryClient.invalidateQueries({ queryKey: ['isCallerAdmin'] });
    },
  });
}

export function useRegisterPlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, passwordHash }: { username: string; passwordHash: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerPlayer(username, passwordHash);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['callerUsername'] });
    },
  });
}

export function useLinkPrincipalToUsername() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, passwordHash }: { username: string; passwordHash: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.linkPrincipalToUsername(username, passwordHash);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['callerUsername'] });
      queryClient.invalidateQueries({ queryKey: ['isCallerAdmin'] });
    },
  });
}

// ─── Players ──────────────────────────────────────────────────────────────────

export function useGetAllPlayers() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PlayerRecordView[]>({
    queryKey: ['allPlayers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlayers();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

export function useGetPlayer(username: string) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PlayerRecordView>({
    queryKey: ['player', username],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPlayer(username);
    },
    enabled: !!actor && !actorFetching && !!identity && !!username,
    retry: false,
  });
}

export function useUpdatePlayerStats() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      username: string;
      totalWins: bigint;
      totalLosses: bigint;
      totalMatchesPlayed: bigint;
      kdr: number;
      totalKills: bigint;
      totalDeaths: bigint;
      winRate: number;
      currentWinStreak: bigint;
      longestWinStreak: bigint;
      mostPlayedGameMode: string;
      tournamentParticipations: bigint;
      tournamentWins: bigint;
      mvpAwards: bigint;
      averageDamagePerGame: number;
      blocksPlaced: bigint;
      blocksBroken: bigint;
      playtimeHours: number;
      profilePictureUrl: string;
      favouriteGameMode: string;
      bio: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePlayerStats(
        params.username,
        params.totalWins,
        params.totalLosses,
        params.totalMatchesPlayed,
        params.kdr,
        params.totalKills,
        params.totalDeaths,
        params.winRate,
        params.currentWinStreak,
        params.longestWinStreak,
        params.mostPlayedGameMode,
        params.tournamentParticipations,
        params.tournamentWins,
        params.mvpAwards,
        params.averageDamagePerGame,
        params.blocksPlaced,
        params.blocksBroken,
        params.playtimeHours,
        params.profilePictureUrl,
        params.favouriteGameMode,
        params.bio,
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allPlayers'] });
      queryClient.invalidateQueries({ queryKey: ['player', variables.username] });
    },
  });
}

export function useAddPlayerRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, passwordHash, role }: { username: string; passwordHash: string; role: UserRole }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addPlayerRecord(username, passwordHash, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPlayers'] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, profilePictureUrl, favouriteGameMode, bio }: {
      username: string;
      profilePictureUrl: string;
      favouriteGameMode: string;
      bio: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProfile(username, profilePictureUrl, favouriteGameMode, bio);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allPlayers'] });
      queryClient.invalidateQueries({ queryKey: ['player', variables.username] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useSetManualRank() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, rank }: { username: string; rank: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setManualRank(username, rank);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allPlayers'] });
      queryClient.invalidateQueries({ queryKey: ['player', variables.username] });
    },
  });
}

export function useClearManualRank() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username }: { username: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearManualRank(username);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allPlayers'] });
      queryClient.invalidateQueries({ queryKey: ['player', variables.username] });
    },
  });
}

export function useChangeAdminSecretCode() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ currentPassword, newCode }: { currentPassword: string; newCode: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.changeAdminSecretCode(currentPassword, newCode);
    },
  });
}

export function useGetAdminSecretCode() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<string>({
    queryKey: ['adminSecretCode'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAdminSecretCode();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

export function useGetAutoRank(username: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['autoRank', username],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAutoRankViaArray(username);
    },
    enabled: !!actor && !actorFetching && !!username,
    retry: false,
  });
}
