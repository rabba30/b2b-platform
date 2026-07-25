# DESIGN.md --- B2B

## Complete Product, Web application Mobile, Desktop, Client, Server & Infrastructure Design

**Project:** B2B\
**Platform:** Web application Mobile, Desktop\
**Companion Document:** `AGENT.md`
**Language is persian 
------------------------------------------------------------------------

# 1. Purpose

This document defines the complete design of One Minute from zero to a
production-ready game.

It covers:

-   Game design
-   Android client
-   Backend server
-   Database
-   Authentication
-   Level system
-   Session system
-   Economy
-   Coins and Diamonds
-   Shop and inventory
-   Avatars and cosmetics
-   Player progression
-   Leaderboards
-   Competition
-   Advertisements
-   Payments
-   Anti-cheat
-   Admin Panel
-   Deployment
-   Monitoring
-   Backup
-   Security
-   Scalability
-   UI/UX
-   Development phases

`AGENT.md` defines how AI agents must work.

`DESIGN.md` defines what must be built.

------------------------------------------------------------------------

# 2. Product Vision

One Minute is a fast, lightweight, skill-based Android game.

The core loop is:

``` text
OPEN APP
↓
START QUICKLY
↓
PLAY A SHORT CHALLENGE
↓
GET IMMEDIATE FEEDBACK
↓
EARN REWARDS
↓
IMPROVE RECORD
↓
COMPETE
↓
RETURN
```

The experience must be:

-   Fast
-   Simple
-   Modern
-   Lightweight
-   Easy to learn
-   Difficult to master
-   Competitive
-   Socially engaging
-   Monetizable without Pay-to-Win

------------------------------------------------------------------------

# 3. System Architecture

``` text
                    ┌──────────────────────┐
                    │      ANDROID APP     │
                    │      GAME CLIENT     │
                    └──────────┬───────────┘
                               │
                         HTTPS / WebSocket
                               │
                               ▼
                    ┌──────────────────────┐
                    │     API / BACKEND    │
                    └──────────┬───────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
      PostgreSQL              Redis              Object Storage
      Primary DB              Cache              Assets
          │                    │                    │
          └────────────────────┼────────────────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │     ADMIN PANEL      │
                    └──────────────────────┘
```

------------------------------------------------------------------------

# 4. Recommended Technology Stack

## Android Client

Recommended:

``` text
Kotlin
Jetpack Compose
Clean Architecture + MVVM
Hilt
Retrofit / OkHttp
Room
Coroutines + Flow
Jetpack Navigation
```

For simple mini-games, native Android rendering is preferred where
practical.

A dedicated game engine should only be introduced when it provides a
real benefit.

------------------------------------------------------------------------

## Backend

Recommended:

``` text
Node.js
TypeScript
NestJS or equivalent modular framework
REST API
WebSocket where necessary
```

Modules:

``` text
Auth
Users
Profiles
Game
Levels
Sessions
Scores
Records
Economy
Wallet
Shop
Inventory
Achievements
Leaderboard
Competition
Ads
Payments
Notifications
Admin
Anti-Cheat
```

------------------------------------------------------------------------

## Database

Primary database:

# PostgreSQL

Reasons:

-   Strong consistency
-   Transactions
-   Relational integrity
-   Excellent indexing
-   JSONB support
-   Mature ecosystem
-   Suitable for economy and purchase data
-   Suitable for user records

------------------------------------------------------------------------

## Cache

# Redis

Use Redis for:

-   Cache
-   Rate limiting
-   Temporary challenge state
-   Leaderboard cache
-   Short-lived tokens
-   Distributed locks
-   Queues

Redis must not be the permanent source of truth for:

-   Coins
-   Diamonds
-   Purchases
-   Permanent scores
-   User records

PostgreSQL is authoritative for permanent data.

------------------------------------------------------------------------

## Object Storage

Use S3-compatible storage for:

-   Avatar assets
-   Cosmetic assets
-   Event assets
-   Optional user profile images

Do not store large binary files directly in PostgreSQL.

------------------------------------------------------------------------

## Reverse Proxy

Use Nginx or equivalent for:

-   TLS termination
-   Reverse proxy
-   Rate limiting
-   Static assets
-   Security headers

------------------------------------------------------------------------

## Containerization

Use Docker.

Use Docker Compose for initial deployment.

The system should later be deployable to:

-   VPS
-   Dedicated Server
-   Cloud VM
-   Kubernetes if scale requires it

Do not introduce Kubernetes prematurely.

------------------------------------------------------------------------

# 5. Deployment Architecture

Initial production:

``` text
INTERNET
    │
    ▼
FIREWALL
    │
    ▼
NGINX
    │
    ▼
API SERVER
    │
 ┌──┴──┐
 ▼     ▼
PostgreSQL Redis
    │
    ▼
BACKUP SYSTEM
```

Initial target:

``` text
1000 Concurrent Users
```

Future:

``` text
Load Balancer
      │
 ┌────┼────┐
 ▼    ▼    ▼
API1 API2 API3
      │
      ▼
PostgreSQL
      │
      ▼
Read Replica
```

Scale only when justified by actual load.

------------------------------------------------------------------------

# 6. Game Core

## Session

A Session contains 10 Levels.

``` text
SESSION
├── LEVEL 1
├── LEVEL 2
├── LEVEL 3
├── LEVEL 4
├── LEVEL 5
├── LEVEL 6
├── LEVEL 7
├── LEVEL 8
├── LEVEL 9
└── LEVEL 10
```

Standard target:

``` text
10 Levels × 6 Seconds ≈ 60 Seconds
```

------------------------------------------------------------------------

## Level

A Level is an independent Challenge.

Each Level has:

``` text
Level ID
Mini Game Type
Chapter
Difficulty
Time Limit
Configuration
Seed Rules
Score Rules
Status
```

Levels must be data-driven.

------------------------------------------------------------------------

## Independent Records

The primary identity is:

``` text
USER_ID + LEVEL_ID
```

A user's record for Level 284 is independent of Level 731.

Each record tracks:

``` text
Best Time
Best Score
Attempts
Wins
Losses
First Played
Last Played
Personal Best Date
```

------------------------------------------------------------------------

# 7. Mini-Game Engine

The engine must support multiple challenge types through a common
interface.

``` text
MiniGame
├── prepare()
├── start()
├── handleInput()
├── update()
├── finish()
├── calculateResult()
└── dispose()
```

The common system handles:

-   Timer
-   Session
-   Result
-   Score
-   Sound
-   Vibration
-   Analytics
-   State transitions

------------------------------------------------------------------------

# 8. Initial Mini-Games

``` text
REACTION
MEMORY
FIND_DIFFERENT
QUICK_MATH
PATTERN
SORT
COLOR_MATCH
PATH
COUNT
FINAL_CHALLENGE
```

Example configuration:

``` json
{
  "gameType": "REACTION",
  "difficulty": 28,
  "timeLimit": 6,
  "targetCount": 3,
  "targetSize": 0.18,
  "falseTargetCount": 2,
  "seed": 483920
}
```

------------------------------------------------------------------------

# 9. Level Content System

Levels must not be hard-coded into UI screens.

Example:

``` json
{
  "levelId": 284,
  "chapter": 3,
  "gameType": "REACTION",
  "difficulty": 28,
  "timeLimitMs": 6000,
  "configuration": {
    "targetCount": 3,
    "falseTargets": true
  },
  "scoreMultiplier": 1.4,
  "status": "ACTIVE"
}
```

------------------------------------------------------------------------

# 10. 1000-Level Plan

Minimum:

``` text
10 Mini Games × 100 Levels = 1000 Levels
```

Difficulty:

``` text
1-100       BEGINNER
101-200     EASY
201-300     NORMAL
301-400     INTERMEDIATE
401-500     ADVANCED
501-600     HARD
601-700     EXPERT
701-800     MASTER
801-900     EXTREME
901-1000    LEGENDARY
```

Difficulty increases through:

-   More elements
-   Less time
-   Smaller targets
-   Similar options
-   Complex rules
-   More memory
-   More precision
-   Combined mechanics

------------------------------------------------------------------------

# 11. Session Flow

``` text
HOME
↓
PLAY
↓
SESSION CREATED
↓
LEVEL 1
↓
RESULT
↓
REWARD
↓
LEVEL 2
↓
...
↓
LEVEL 10
↓
SESSION SUMMARY
```

Session Summary shows:

-   Total Score
-   Levels Completed
-   Best Performance
-   Coins Earned
-   XP Earned
-   New Records
-   Achievements
-   Ranking Changes

------------------------------------------------------------------------

# 12. Client Architecture

``` text
Presentation
    │
    ▼
ViewModel
    │
    ▼
Use Cases
    │
    ▼
Repositories
    │
 ┌──┴──┐
 ▼     ▼
Local Remote
Data    API
```

Recommended Android structure:

``` text
app/
├── core/
│   ├── network/
│   ├── database/
│   ├── security/
│   ├── analytics/
│   └── design-system/
│
├── feature/
│   ├── auth/
│   ├── home/
│   ├── game/
│   ├── profile/
│   ├── shop/
│   ├── leaderboard/
│   ├── competition/
│   └── settings/
│
├── game-engine/
│   ├── core/
│   ├── reaction/
│   ├── memory/
│   ├── pattern/
│   └── ...
│
└── MainActivity
```

------------------------------------------------------------------------

# 13. Local Storage

Use Room for:

-   Cached Levels
-   Local Game State
-   Pending Sync Results
-   Profile Cache
-   Cosmetic Inventory Cache

Use encrypted storage for:

-   Authentication tokens
-   Sensitive local values

------------------------------------------------------------------------

# 14. Offline Mode

The client should support:

-   Playing available Levels
-   Local progress
-   Local Session state

When offline:

-   Do not permanently grant unverified premium currency.
-   Mark competitive scores as pending.
-   Do not simulate completed purchases.
-   Synchronize safely when online.

------------------------------------------------------------------------

# 15. Backend Architecture

Recommended:

``` text
src/
├── modules/
│   ├── auth/
│   ├── users/
│   ├── profiles/
│   ├── game/
│   ├── levels/
│   ├── sessions/
│   ├── scores/
│   ├── records/
│   ├── economy/
│   ├── wallet/
│   ├── shop/
│   ├── inventory/
│   ├── achievements/
│   ├── leaderboard/
│   ├── competition/
│   ├── ads/
│   ├── payments/
│   ├── notifications/
│   ├── admin/
│   └── anti-cheat/
│
├── common/
│   ├── guards/
│   ├── middleware/
│   ├── validators/
│   ├── errors/
│   └── logging/
│
└── main.ts
```

------------------------------------------------------------------------

# 16. API Design

Use:

``` text
/api/v1/
```

Examples:

``` text
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/me
GET  /api/v1/levels
POST /api/v1/sessions
POST /api/v1/sessions/{id}/results
GET  /api/v1/levels/{id}/leaderboard
GET  /api/v1/wallet
GET  /api/v1/shop
POST /api/v1/purchases/verify
```

Every endpoint requires:

-   Authentication rules
-   Authorization rules
-   Input validation
-   Error format
-   Rate limiting where necessary

------------------------------------------------------------------------

# 17. Database Design

Primary database:

# PostgreSQL

Core tables:

``` text
users
user_profiles
user_settings
user_stats

levels
mini_games
level_configurations
chapters

game_sessions
session_levels
level_results
user_level_records

wallets
coin_transactions
diamond_transactions

shop_items
purchases
payment_transactions

avatars
user_avatars
themes
user_themes
frames
user_frames
titles
user_titles

player_xp
player_levels
achievements
user_achievements

leaderboards
competitions
competition_participants

daily_challenges
streaks
notifications

ad_rewards
support_tickets
audit_logs
```

Important indexes:

``` text
user_level_records(user_id, level_id)
leaderboards(level_id, score)
coin_transactions(user_id, created_at)
diamond_transactions(user_id, created_at)
game_sessions(user_id, created_at)
```

All schema changes use migrations.

------------------------------------------------------------------------

# 18. Economy

``` text
USER
 │
 ▼
WALLET
 ├── COINS
 └── DIAMONDS
       │
       ▼
TRANSACTION LEDGER
```

Every balance change must have an auditable transaction.

------------------------------------------------------------------------

## Coins

Sources:

-   Gameplay
-   Daily Rewards
-   Achievements
-   Streaks
-   Competitions
-   Rewarded Ads

Uses:

-   Continue
-   Retry
-   Hint
-   Cosmetics

------------------------------------------------------------------------

## Diamonds

Sources:

-   Real-money purchases
-   Special Events
-   Achievements
-   Competition rewards

Uses:

-   Premium cosmetics
-   Limited items
-   Special offers

------------------------------------------------------------------------

# 19. Shop and Inventory

Categories:

``` text
COINS
DIAMONDS
AVATARS
FRAMES
THEMES
BACKGROUNDS
TITLES
SPECIAL OFFERS
```

The shop must be data-driven.

Inventory:

``` text
Owned Avatars
Owned Frames
Owned Themes
Owned Titles
```

Cosmetics must not create unfair competitive advantage.

------------------------------------------------------------------------

# 20. Player Progression

Game Level and Player Level are different.

``` text
Game Level: 284
Player Level: 24
```

XP sources:

-   Playing
-   New Records
-   Competition Wins
-   Achievements
-   Daily Challenges

------------------------------------------------------------------------

# 21. Leaderboards

Support:

``` text
PER LEVEL
DAILY
WEEKLY
MONTHLY
GLOBAL
MINI GAME
EVENT
```

Authoritative results are stored permanently.

Frequently requested rankings may be cached in Redis.

------------------------------------------------------------------------

# 22. Competition

## Phase 1 --- Asynchronous

Users play the same Challenge.

Results are compared.

## Phase 2 --- Live

Real-time competition using WebSocket.

Only implement after core gameplay is stable.

------------------------------------------------------------------------

# 23. Advertising

Reserved UI area:

``` text
┌────────────────────────┐
│      GAME CONTENT      │
├────────────────────────┤
│        AD AREA         │
└────────────────────────┘
```

Supported:

-   Banner
-   Interstitial
-   Rewarded
-   Native

Rewarded Ads:

``` text
Ad Request
↓
Provider Confirmation
↓
Server Verification
↓
Reward Transaction
```

------------------------------------------------------------------------

# 24. Payments

``` text
USER
↓
PLATFORM PURCHASE
↓
PURCHASE TOKEN
↓
BACKEND
↓
PLATFORM VERIFICATION
↓
TRANSACTION
↓
ENTITLEMENT
```

Never grant purchased Diamonds solely from a client callback.

------------------------------------------------------------------------

# 25. Anti-Cheat

Detect:

-   Impossible times
-   Impossible scores
-   Excessive request rate
-   Replay
-   Duplicate results
-   Modified payloads
-   Suspicious device behavior

Possible result data:

``` text
Session ID
Level ID
Challenge ID
Seed
Start Time
End Time
Client Result
Server Validation
```

------------------------------------------------------------------------

# 26. Visual Design Direction

The visual identity must be:

# LIGHTWEIGHT + MODERN + DISTINCTIVE

Recommended concept:

## Dynamic Minimalism

Characteristics:

-   Clean background
-   Large typography
-   Strong hierarchy
-   Soft rounded surfaces
-   Subtle motion
-   Few visual elements
-   Bold interaction areas
-   Clear feedback

The game should feel:

``` text
FAST
SMART
CLEAN
ENERGETIC
MODERN
```

Avoid:

-   Heavy visual clutter
-   Too many colors
-   Excessive gradients
-   Slow animations
-   Generic casino-like design

------------------------------------------------------------------------

# 27. Design System

Define:

``` text
Background
Surface
Primary
Secondary
Success
Warning
Error
Text Primary
Text Secondary
```

Use a limited palette.

Color should communicate:

-   State
-   Success
-   Failure
-   Progress
-   Rarity

------------------------------------------------------------------------

# 28. Typography

Typography must be:

-   Highly readable
-   Large enough for fast interaction
-   Suitable for numbers
-   Suitable for leaderboards

Scores and times must have strong visual emphasis.

------------------------------------------------------------------------

# 29. Game Screen

``` text
┌────────────────────────┐
│  7/10        00:04.21  │
│                        │
│                        │
│      GAME AREA         │
│                        │
│                        │
├────────────────────────┤
│        AD AREA         │
└────────────────────────┘
```

The gameplay area has maximum focus.

------------------------------------------------------------------------

# 30. Result Screen

``` text
        GREAT!

          940
         SCORE

    NEW PERSONAL BEST

  +120 COINS   +50 XP

      [NEXT LEVEL]
```

Failure:

``` text
FAILED
↓
RETRY
CONTINUE
END SESSION
```

------------------------------------------------------------------------

# 31. Home Screen

The Home Screen prioritizes the next action.

``` text
┌────────────────────────┐
│ 👤        🪙  💎       │
│                        │
│     DAILY STREAK       │
│          🔥 7          │
│                        │
│      [ PLAY NOW ]      │
│                        │
│  DAILY CHALLENGE       │
│                        │
│  RECENT RECORD         │
│                        │
│  RANKING PREVIEW       │
│                        │
├────────────────────────┤
│ HOME PLAY RANK SHOP ME │
└────────────────────────┘
```

------------------------------------------------------------------------

# 32. Navigation

``` text
HOME
PLAY
RANK
SHOP
PROFILE
```

The main action must always be easy to reach.

------------------------------------------------------------------------

# 33. Animation, Audio and Haptics

Animations must be:

-   Short
-   Responsive
-   Meaningful

Use:

-   Tap feedback
-   Score animation
-   Progress animation
-   New Record effect
-   Victory effect
-   Failure effect

Audio:

-   Music
-   Sound Effects
-   Haptic Feedback

Each must be independently configurable.

------------------------------------------------------------------------

# 34. Accessibility

Where practical:

-   Sufficient contrast
-   Readable text
-   Clear state indicators
-   Do not rely only on color
-   Adequate touch targets
-   Reduced motion option

------------------------------------------------------------------------

# 35. Admin Panel

The Admin Panel is a web application.

``` text
ADMIN WEB CLIENT
        │
        ▼
ADMIN API
        │
        ▼
BACKEND
        │
        ▼
POSTGRESQL
```

Features:

``` text
Dashboard
Users
Levels
Mini Games
Challenges
Shop
Economy
Transactions
Achievements
Leaderboards
Competitions
Events
Ads
Reports
System Settings
Audit Logs
```

------------------------------------------------------------------------

# 36. Level Administration

Admin must be able to:

-   Create Level
-   Edit Level
-   Duplicate Configuration
-   Change Difficulty
-   Set Time Limit
-   Enable/Disable Level
-   Preview Level
-   Publish Level
-   Schedule Level

------------------------------------------------------------------------

# 37. Live Operations

Support:

-   Daily Challenges
-   Weekly Events
-   Seasonal Events
-   Limited Cosmetics
-   Special Leaderboards
-   Sponsored Challenges

These should be configurable without requiring a full client update
whenever possible.

------------------------------------------------------------------------

# 38. Monitoring

Monitor:

-   API errors
-   Response time
-   Database performance
-   Redis performance
-   CPU
-   RAM
-   Disk
-   Active users
-   Failed payments
-   Suspicious gameplay
-   Reward errors

Logs must not contain:

-   Passwords
-   Tokens
-   Private keys
-   Sensitive personal information

------------------------------------------------------------------------

# 39. Backup

Minimum:

``` text
Daily Database Backup
+
Backup Verification
+
Off-Server Backup
```

A backup must be tested by restoration.

------------------------------------------------------------------------

# 40. Security

Mandatory:

-   HTTPS
-   Secure Authentication
-   Password Hashing
-   Token Security
-   Rate Limiting
-   Input Validation
-   Authorization
-   Audit Logging
-   Payment Verification
-   Secret Management

------------------------------------------------------------------------

# 41. Scalability

Initial target:

``` text
1000 Concurrent Users
```

Scale in this order:

``` text
Optimize Code
↓
Optimize Database
↓
Add Redis Caching
↓
Add API Instances
↓
Add Load Balancer
↓
Database Scaling
```

Do not prematurely introduce complex distributed architecture.

------------------------------------------------------------------------

# 42. Development Phases

## Phase 0 --- Foundation

Create:

-   Repository
-   AGENT.md
-   DESIGN.md
-   CHANGELOG.md
-   Development standards

## Phase 1 --- Core Game

Build:

-   Android Client
-   Game Engine
-   One Mini Game
-   Timer
-   Score
-   Result
-   Session

Goal:

> A user can play a real game.

## Phase 2 --- Content System

Build:

-   Level Data Model
-   Level Configuration
-   10 Mini Game Types
-   Initial 1000-Level Plan

## Phase 3 --- User System

Build:

-   Registration
-   Login
-   Profile
-   Settings
-   Player Level
-   XP
-   Statistics

## Phase 4 --- Economy

Build:

-   Wallet
-   Coins
-   Transactions
-   Diamonds
-   Inventory
-   Shop
-   Cosmetics

## Phase 5 --- Social

Build:

-   Leaderboards
-   Daily Challenge
-   Achievements
-   Streaks

## Phase 6 --- Monetization

Build:

-   Banner Ads
-   Rewarded Ads
-   Purchase Verification
-   Coin/Diamond Packages
-   Premium

## Phase 7 --- Competition

Build:

-   Asynchronous Competition
-   Competition Rewards
-   Anti-Cheat Improvements

## Phase 8 --- Admin and Live Operations

Build:

-   Admin Panel
-   Content Management
-   Events
-   Seasons
-   Limited Items

------------------------------------------------------------------------

# 43. Definition of Done

A feature is complete only when:

``` text
IMPLEMENTED
+
TESTED
+
SECURED
+
DOCUMENTED
+
INTEGRATED
```

A UI placeholder is not a completed feature.

A database table without business logic is not a completed feature.

An API without validation is not a completed feature.

A client-side purchase without server verification is not a completed
feature.

------------------------------------------------------------------------

# 44. Complete User Journey

``` text
INSTALL APP
↓
OPEN APP
↓
REGISTER / LOGIN
↓
CREATE PROFILE
↓
RECEIVE STARTER AVATAR
↓
SEE HOME SCREEN
↓
PLAY FIRST SESSION
↓
COMPLETE LEVELS
↓
RECEIVE SCORE
↓
RECEIVE XP
↓
RECEIVE COINS
↓
SET PERSONAL RECORD
↓
VIEW RANKING
↓
RETURN HOME
↓
DAILY REWARD
↓
PLAY AGAIN
↓
UNLOCK CONTENT
↓
CUSTOMIZE PROFILE
↓
COMPETE
↓
RETURN DAILY
```

------------------------------------------------------------------------

# 45. Final Principle

The project must be:

``` text
SIMPLE FOR THE PLAYER
+
DISCIPLINED FOR THE ARCHITECTURE
```

The player sees:

``` text
PLAY
SCORE
REWARD
COMPETE
```

The system internally manages:

``` text
CLIENT
SERVER
DATABASE
CACHE
ECONOMY
SECURITY
ANTI-CHEAT
PAYMENTS
ADS
LEADERBOARDS
ADMIN
BACKUPS
MONITORING
```

The architecture must remain modular so that new:

-   Mini Games
-   Levels
-   Events
-   Cosmetics
-   Currencies
-   Competition Modes

can be added without rewriting the entire system.

------------------------------------------------------------------------

# END OF DESIGN.md
