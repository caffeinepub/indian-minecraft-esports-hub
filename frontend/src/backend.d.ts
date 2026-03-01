import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PlayerRecordView {
    bio: string;
    kdr: number;
    username: string;
    mvpAwards: bigint;
    totalDeaths: bigint;
    totalLosses: bigint;
    tournamentWins: bigint;
    rank: bigint;
    role: UserRole;
    tournamentParticipations: bigint;
    blocksBroken: bigint;
    totalWins: bigint;
    blocksPlaced: bigint;
    mostPlayedGameMode: string;
    manualRank?: bigint;
    longestWinStreak: bigint;
    profilePictureUrl: string;
    currentWinStreak: bigint;
    favouriteGameMode: string;
    passwordHash: string;
    averageDamagePerGame: number;
    registrationDate: bigint;
    rankIsManual: boolean;
    playtimeHours: number;
    winRate: number;
    totalKills: bigint;
    totalMatchesPlayed: bigint;
}
export interface UserProfile {
    bio: string;
    username: string;
    role: UserRole;
    profilePictureUrl: string;
    favouriteGameMode: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPlayerRecord(username: string, passwordHash: string, role: UserRole): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    changeAdminSecretCode(currentPassword: string, newCode: string): Promise<void>;
    clearManualRank(username: string): Promise<void>;
    getAdminSecretCode(): Promise<string>;
    getAllPlayers(): Promise<Array<PlayerRecordView>>;
    getAutoRankViaArray(username: string): Promise<bigint>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCallerUsername(): Promise<string | null>;
    getPlayer(username: string): Promise<PlayerRecordView>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeightedScore(username: string): Promise<number>;
    isCallerAdmin(): Promise<boolean>;
    linkPrincipalToUsername(username: string, passwordHash: string): Promise<void>;
    registerAdmin(username: string, passwordHash: string, secretCode: string): Promise<void>;
    registerPlayer(username: string, passwordHash: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setManualRank(username: string, rank: bigint): Promise<void>;
    updatePlayerStats(username: string, totalWins: bigint, totalLosses: bigint, totalMatchesPlayed: bigint, kdr: number, totalKills: bigint, totalDeaths: bigint, winRate: number, currentWinStreak: bigint, longestWinStreak: bigint, mostPlayedGameMode: string, tournamentParticipations: bigint, tournamentWins: bigint, mvpAwards: bigint, averageDamagePerGame: number, blocksPlaced: bigint, blocksBroken: bigint, playtimeHours: number, profilePictureUrl: string, favouriteGameMode: string, bio: string): Promise<void>;
    updateProfile(username: string, profilePictureUrl: string, favouriteGameMode: string, bio: string): Promise<void>;
}
