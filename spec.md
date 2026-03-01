# Specification

## Summary
**Goal:** Build a full-stack Indian Minecraft eSports Hub platform with player stats tracking, leaderboard, admin management, and role-based authentication — styled with a dark purple/black Minecraft-eSports aesthetic.

**Planned changes:**

### Theme & UI
- Apply a consistent deep black (#0a0a0f) and purple (#7c3aed, #a855f7) theme with neon-purple highlights, dark card surfaces, bold typography, and Minecraft-inspired pixelated accents across all pages
- Display the IMEH logo in the navbar/header

### Authentication & Entry Screen
- Landing page with full-screen hero background and two entry options: "Admin" and "Player"
- Admin registration/login flow requires a secret code (default: `20141560`)
- Player registration/login requires only username and password
- Pre-register `Seaperplayz` (password: `20252158`, role: admin) at backend init
- Admin secret code is never exposed to player accounts

### Backend Data Model
- Player schema includes: username, password hash, role, profile picture URL, favourite gamemode, bio, rank (manual override + auto-calculated), total wins, losses, matches played, KDR, kills, deaths, win rate (auto), current win streak, longest win streak, most played gamemode, tournament participations, tournament wins, MVP awards, avg damage per game, blocks placed, blocks broken, playtime hours, registration date

### Automatic Rank Calculation
- Auto-rank formula: `wins × 3 + kills × 0.5 + tournament wins × 10 + MVP awards × 5 − losses × 1`
- Manual rank override takes precedence; admin can clear override to restore auto-rank

### Public Leaderboard & Search
- Search bar to find players by username
- Leaderboard table sorted by rank showing key stats (rank, username, wins, losses, matches, win rate, KDR)
- Advanced filters: rank range, wins/losses/matches range, win rate range, KDR range, favourite gamemode, tournament wins, MVP awards
- Clicking a player opens a full profile card with all stats, bio, profile picture, gamemode, and rank badge

### Admin Dashboard
- Protected route; only accessible with admin session
- View all registered players
- Edit any player's full stat set, set/clear manual rank override, set profile picture URL, favourite gamemode, and bio
- Add new player records manually

### Admin Settings Page
- Admin-only page to change the global secret code
- Requires current admin password confirmation before saving new code
- Not visible or accessible to player accounts

### Player Profile Page
- Accessible after player login; shows all own stats (read-only for performance stats)
- Player can update bio, favourite gamemode, and profile picture URL

**User-visible outcome:** Admins can manage and track full Minecraft player stats, override ranks, and configure the platform. Players can register, view their own profile, and update cosmetic info. Anyone can browse the public leaderboard and search for players by name with advanced filtering.
