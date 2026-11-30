# CHAIN POP: Product strategy and architecture

29 November 2026. Release 1 was approved on 29 November 2026; the demo frontend is built.

**How to read the claims.** Linked facts were looked up today. Anything marked *[estimate]* is my own reasoning, and *[verify]* means it must be confirmed before we depend on it. Most company metrics come from press coverage, not audited data.

---

## Decision, 30 November 2026: Pop Feed is the homepage (overrides Release 1 below)

Founder decision. The home page is Pop Feed (For You, Following, Trending). Navigation is Home, Discover, Pop Court, Wallet Pop, Profile; Token Pop and the leaderboard live under Discover. Following, comments, reposts, bookmarks, image posts and Pop Court cases are **back in scope**; the demo frontend has them, stored on the device only.

Still true: no betting; verdicts never change a token's checks; nothing is ranked by payment; user text is not auto-translated. Deferred: scored verdicts, juror scores, notifications, video.

Needed before real people can post: accounts, a server database, reporting/blocking/moderation (images most of all), spam limits. The 13-week estimate below does **not** include these.

**Open risk:** a feed needs people posting daily. Plan who seeds it before launch.

## Decisions: Release 1 (overrides anything below that conflicts)

Sections 0 to 12 are the original analysis. They put Pop Court first; that was **not** adopted. Court material below is now the design for a later release.

| Topic | Decision | Status |
|---|---|---|
| Priority | 1. Wallet Pop, 2. Token Pop, 3. Pop Court | Founder decision |
| Pop Court | Not in Release 1. A simple vote replaces it. | Founder decision |
| Split verdicts, scored cases, settlement, juror scores | Deferred with Court | Follows from the above |
| Team | Solo founder; full- or part-time not stated | Founder decision |
| Languages | Switchable English and Indonesian | Founder decision |
| Chain | Solana | Accepted ("go") |
| Theme | Dark default; light toggle in Release 1 | Accepted ("go") |

### Release 1 scope
1. **Wallet Pop:** scan, 5 archetypes, share card, claim by signature, friend face-off.
2. **Token Pop:** search, one-screen evidence report, share card.
3. **Pop or Flop vote:** one tap on a token report. One vote per account per token, changeable, results revealed after voting. Sentiment only: no settlement, scores or buy/sell wording.
4. **Around them:** discovery home with one daily token and a daily wallet (owner-claimed or clearly labeled demo), profile, leaderboard, email and wallet login, reporting.

Out: Court pages, arguments, comments, reputation, following, personalized feed, notifications. The leaderboard ranks activity (face-offs and badges), not profit. Court tables in section 8 are not built; one `token_votes` table (user, token, choice, voted_at, changed_at) is, plus vote history so Court can build on it.

### Languages
- Routes `/en` and `/id`; first visit follows the browser, then the saved choice. The switcher keeps the same page.
- Archetypes and jokes are **written natively in both**, not translated. Share cards and link previews match the sharer's language.
- Dates and numbers follow the locale. Token prices stay in USD. User text is not auto-translated.
- Indonesian availability makes the section 12 regulatory review a launch requirement.

### Theme
Dark is the default, as in the brief. Both themes use one token set, so light costs little if built from day one. Share cards always use the dark brand style for recognition.

### Plan *[estimate, full-time weeks]*
Foundation and design 1, data spike 1, Wallet Pop 3, Token Pop 3, vote and accounts 2, hardening and language review 1, closed beta 2: **about 13 weeks full-time, 26 at half-time.** The Telegram/X test of debating is dropped because Court is deferred.

### Accepted trade-off
Wallet Pop is easy to copy and tends to spike then fade. Release 1 tests whether scans lead to a second visit. Gate for starting Court: 15%+ of scanners return within 7 days *[estimate]*.

---

## 0. The short version (original analysis)

**Build it, but build something narrower.** The brief describes three products plus a social network. Launching all of it to zero users produces seven polished, empty pages. I recommend launching one daily ritual with one viral entry point.

| | Brief | Recommendation |
|---|---|---|
| **Core** | Three equal pillars | Pop Court is the product. Wallet Pop brings people in. Token Pop is the evidence inside a case. |
| **Daily habit** | Feed, streaks, trending, rivalries | **The Daily Docket:** the same 3 cases for everyone, about 60 seconds to play, with results revealed later |
| **Verdict** | Community vote | **Split verdict:** holders vs. non-holders, shown separately |
| **Credibility** | "Argument quality and historical accuracy" | Only cases with an objective on-chain outcome affect accuracy |
| **What is on trial** | The token | A specific **claim** about the token |
| **Featured wallets** | Any wallet | Owner-claimed wallets only |
| **Sponsored cases** | Yes, disclosed | **No.** Sponsor a season, never a case. |
| **Chain** | One chain | Solana |

**The one-line pitch:** *See what holders say, see what everyone else says, then see who was right.*

---

## 1. Business opportunity

**Demand for crypto-as-a-feed is proven.** Fomo raised [$75M at a $550M valuation](https://crypto.news/fomo-secures-75m-after-turning-crypto-trading-into-a-feed/) in June 2026. Press reports put its first year at 625,000+ users, $4B in volume and 110M social interactions.

**Social without a transaction is not.** Farcaster's protocol revenue (including Clanker) fell from about [$27.9M in Q1 to $3.9M in Q2 2026](https://crypto.news/farcaster-seeks-new-operator-seven-months-after-sale/). In August its new owner began looking for another operator. The stated cause was not revenue, but it should still sober us: a crypto social graph alone has not been a durable business.

**Paying people to post is closed off.** In January 2026, X [revoked API access](https://www.theblock.co/post/385805/kaito-token-plummets-x-revises-api-policies-ban-infofi-crypto-projects) for apps that reward posting, and [Kaito wound down Yaps](https://www.tradingview.com/news/cointelegraph:15b1d1de4094b:0-kaito-winds-down-crypto-backed-yaps-as-x-bans-payments-for-ai-slop/). Two rules follow: never reward posts, and never depend on the X API.

**The gap.** Trading apps profit when users trade, so they have little reason to host a fair argument against a token. Nobody I found combines public debate, visible conflicts of interest and scored outcomes. My search was not exhaustive, and an empty niche can also mean weak demand. That is why section 11 starts with a test that needs no code.

**Uncomfortable truth about revenue.** The money in this category comes from trading fees. Choosing not to trade makes us more credible and much harder to monetize. Treat this as an audience business for 12 months; it is not venture-shaped until retention is proven.

## 2. Competitors

| Group | Examples | What they own | Implication for us |
|---|---|---|---|
| Social trading | [Fomo](https://cointelegraph.com/news/fomo-raise-series-b-trading-app-550m-valuation), [Pump.fun app](https://cryptobriefing.com/fomo-pumpfun-solana-memecoin-competition/), [Axiom](https://madeonsol.com/compare/axiom-vs-fomo) | Trade feed, copy trading | Do not compete on "see what wallets buy" |
| Caller/wallet rankings | [MadeOnSol](https://madeonsol.com/leaderboard), [Kaizen](https://kaizen-labs.gitbook.io/kaizen-labs-docs/platform-overview/kol-intelligence), [Kolscan](https://kalkinemedia.com/education/guides/kolscan-how-solanas-smart-money-gets-ranked) | PnL and win-rate tables | Leaderboards by PnL are taken. Ours rank judgment. |
| Wallet personality toys | [WRAP](https://github.com/vowctminibro/wrap), [BakaBags](https://hnshowcase.com/post/47698059/bakabags-a-tsundere-ai-that-roasts-yours-solana-wallets), [On-Chain Personality](https://ethglobal.com/showcase/on-chain-personality-5nir5) | Cards, roasts, even wallet battles | **Wallet Pop is not novel and not a moat** |
| Token safety | [GoPlus](https://gopluslabs.io/security-api), [RugCheck](https://fluxbeam.gitbook.io/fluxrpc-docs/rugcheck-api/introduction) | Contract risk flags | Commodity. Buy it, do not rebuild it. |
| Screeners, wallet intelligence | DexScreener, Birdeye, Arkham, Nansen | Data depth | Data suppliers or out of scope |
| Prediction markets | Polymarket, Kalshi | Money-backed forecasts | We are free, on-chain behavior only, no price targets |
| Conversation | X, Telegram, Reddit | Attention | The real competitor. We must be a reason to post there. |

The largest threat is Fomo adding a vote button. The defense is neutrality and a scored history that cannot be backfilled.

## 3. What actually differentiates CHAIN POP

1. **The split verdict.** For voters who link a wallet, we record whether they held the token when they voted. *"Holders: 91% Overruled. Non-holders: 34%."* It is screenshot-ready, hard for conflicted platforms to copy, and turns brigading into content: if bagholders flood a case, the split shows it.
   - Linking stays optional. Voters without a wallet are a third group, "undisclosed".
   - We publish only group totals, never an individual's holdings, unless they opt in.
   - A holder can use a second wallet. The label therefore reads "holds in linked wallet", never "unbiased".
2. **Scored outcomes.** Cases close on a date and settle from chain data.
3. **Facts and reads never mix.** A visible system-wide distinction, described in section 9.
4. **No position to sell you.** No trading, no token, no paid verdicts.

Wallet personalities, AI summaries and token dashboards are not differentiators. They are table stakes.

### Where I disagree with the brief

**Most of the example cases cannot be scored.** "Is this overvalued?" never resolves, so it cannot produce "historical accuracy".

| Your example | Type | Scorable version |
|---|---|---|
| Is the team accumulating or distributing? | **Scored** | "Will these 5 publicly disclosed team wallets hold less on Friday?" |
| Is the liquidity healthy? | **Scored** | "Will pooled liquidity stay above $2M for 7 days?" |
| Genuinely decentralized? | **Scored**, partly | "Will the top 10 holders, excluding pools, exchanges and burns, own under 25% on the 30th?" |
| Overhyped? | **Scored**, proxy | "Will daily unique buyers fall by half within 7 days?" |
| Overvalued? | Debate | No objective outcome |
| Sustainable? | Debate | No objective outcome |

So there are two visible formats. **Scored cases** have a settlement rule, date and data source fixed before voting opens. **Debates** are pure opinion and never affect accuracy.

**"Guilty token" is a legal and tone problem.** Put a *claim* on trial. Verdicts are **Sustained**, **Overruled** or **Hung Jury**. No accusations against named private people.

**Publicly branding strangers "Exit Liquidity" invites harassment.** Anyone can scan any address, but third-party results are unlisted, not indexed and never trend. Only a signature from the owner makes a card public and rankable.

**Streaks can be manipulative.** Use a weekly "4 of 7 days" streak, with no guilt notifications.

**Follower counts should be small.** The brief wants credibility over popularity, so accuracy is the headline number.

**Ranking wallets by profit recreates every copy-trading site** and its survivorship bias. Wallet Pop celebrates behavior, not returns.

## 4. Strongest initial experience

### First visit, no account
1. A shared link opens on one case: claim, two best arguments, three evidence facts.
2. The visitor presses and holds a bubble to commit a verdict; it pops. **Results are hidden until they vote**, which prevents herding and creates curiosity.
3. Split verdict reveals. "Holders disagree with you."
4. "Two more on today's Docket." Guest votes live on the device and count only after sign-up and integrity checks.
5. After the third: "Save your record" (email or wallet).

Goal: first vote in under 15 seconds, all three in about 60.

### Main journeys
- **Curious:** shared case → vote → split → Docket → account
- **Ego:** shared card → paste wallet → personality → sign to claim → share → "Your type usually votes…" → Docket
- **Researcher:** search token → report → open a case from a suspicious fact
- **Advocate:** submit argument with evidence → readers of the other side mark it "made me think" → advocate record

### Navigation
Mobile tabs: **Docket · Discover · Scan · Alerts · You.** "Scan" takes a wallet address, token address or token name in a single box and decides which it is. Leaderboard sits inside Discover; case creation is a button on token reports. All seven requested pages remain, with fewer doors.

## 5. Retention

Wallet Pop is a one-time thrill. The return reason is an **open loop**: you committed to something and the answer arrives later.

| Priority | Mechanic | Why it works |
|---|---|---|
| 1 | Daily Docket, one fixed release time | Shared ritual. Everyone discusses the same three. |
| 2 | Scheduled settlement | Honest reason to return: your case closed |
| 3 | Juror record and calibration | Grows with use, hard to leave |
| 4 | Two-week seasons, small leagues of about 30 | Beatable rivals; a global board demotivates nearly everyone |
| 5 | Friend face-offs | "We disagree on 2 of 3" |
| 6 | Argument replies | Social pull once there is density |
| Later | Followed-wallet updates, personalized feed | Needs volume. Wallet alerts are also a commodity. |

Notifications allowed: case settled, someone replied, daily Docket (opt-in). Nothing else.

### Scoring
- Scored cases take a probability through five steps: 10, 30, 50, 70, 90%.
- Score = crowd's Brier error minus yours, where the crowd is the final average excluding you. You gain only by being better than consensus.
- Rank needs 20 settled cases. Small samples are shrunk toward zero, and voting closes before the measurement window.
- **Argument reputation is separate.** The only upvote that counts comes from someone who voted the *other* way.
- Neither score can be bought or reduced by a mob downvote.

## 6. Viral growth

Ranked by expected strength *[estimate]*:

1. **Split verdict card:** inherently provocative, useful to a stranger. A result image and link.
2. **Docket score:** spoiler-free, e.g. `CHAIN POP #41 🟢🔴🟢 beat the crowd by 8`.
3. **Personality card and head-to-head:** strong spike, fast decay.
4. **Badges:** only people who already care share these. Lowest priority.

Rules:
- Server-rendered Open Graph images (X, Telegram, Farcaster all preview them). Web share sheet and intent links. No X API.
- Every card carries its data timestamp and a link to a page that works without an account.
- **Never** reward sharing with points.
- **Case seeding:** publish cases on topics already being argued about, then reply with data in those threads. Human, disclosed, never automated.
- **Telegram** group polls linking to the day's case are the natural second channel.

Simple model *[estimate]*: new visitors per active user = share rate × views per share × click rate. At 8% × 120 × 1.5%, that is about 0.14 visitors per user per day. **Virality alone will not carry it**, so retention comes first.

## 7. MVP scope

**Must (launch)**
- Daily Docket, case page, split verdict, settlement
- Arguments with evidence, cross-side upvotes, flat comments
- Wallet Pop: 5 archetypes, share card, claim by signature
- Token report: a one-screen evidence sheet
- Profile and juror record, season leaderboard
- Email and wallet login, reporting and moderation console
- Share images

**Should (4 to 8 weeks after launch):** user-created cases (via review queue), friend face-offs, remaining archetypes, replies, following.

**Won't, for now:** personalized feed, insider detection, wallet relationship graphs, image uploads (moderation cost), multi-chain, DMs, native apps, betting, a token.

The seven-page visual MVP can still be built with mock data as you asked. Every mock screen carries a "DEMO DATA" label.

### Wallet archetypes: rules, not AI
Deterministic, versioned rules choose the type; AI may only write the joke around given numbers.

| Archetype | Signal *[thresholds to calibrate]* | Data difficulty | Phase |
|---|---|---|---|
| Diamond Hands | Median hold over 90 days, enough closed positions | Medium | MVP |
| Degen | High swap rate, most tokens under 7 days old | Medium | MVP |
| Swing Trader | Median hold 2 to 30 days, repeated round trips | Medium | MVP |
| Whale | Portfolio value above threshold | Easy | MVP |
| Ghost Wallet | 6+ months silent after real activity | Easy | MVP |
| Early Hunter | Repeatedly buys soon after pool creation | Hard | Later |
| Exit Liquidity | Often buys shortly before large drawdowns | Hard, sensitive | Later, owner-only until shared |
| Serial Farmer | Many protocols, short deposits | Needs protocol labels | Later |

"Not enough history" is a valid result, and distinct from Ghost. Every card states its coverage ("last 2,000 swaps") and confidence. Historical PnL is incomplete where transfers, exchange deposits or unpriced tokens are involved, so we show "unknown" and never zero.

## 8. Database schema

Supabase Postgres, RLS on every table. Wallet-holding links and raw votes are never client-readable.

```text
IDENTITY
profiles            id→auth.users, handle uq, display_name, avatar, bio, created_at, status
user_wallets        id, user_id, chain, address, verified_at, is_public; uq(chain,address)
auth_nonces         nonce, address, purpose, expires_at, used_at

CHAIN DATA (written by workers only)
tokens              id, chain, address, name, symbol, decimals, metadata; uq(chain,address)
token_snapshots     id, token_id, price, mcap, fdv, liquidity, vol_24h, supply_total,
                    supply_circ, top10_pct, source, observed_at, raw_hash
token_risk_checks   id, token_id, check_key, result(pass|warn|fail|unknown),
                    evidence jsonb, source, observed_at
wallets             id, chain, address, first_seen_at, visibility(unlisted|public); uq(chain,address)
wallet_analyses     id, wallet_id, metrics jsonb, coverage jsonb, archetype, confidence,
                    rules_version, source, observed_at, expires_at
wallet_achievements wallet_id, achievement_key, evidence jsonb, earned_at

COURT
cases               id, token_id, author_id, kind(scored|debate), claim, description, status
                    (draft|review|open|locked|settling|sustained|overruled|hung|void),
                    opens_at, closes_at, settles_at
case_rules          case_id pk, template_key, params jsonb, metric, operator, threshold,
                    source, fallback_source, frozen_at      -- immutable once open
evidence            id, case_id, kind(snapshot|link|tx), ref, added_by, observed_at
arguments           id, case_id, author_id, side(prosecution|defense), body, parent_id, status
argument_evidence   argument_id, evidence_id
votes               id, case_id, user_id, probability|side, voted_at; uq(case_id,user_id)
vote_disclosures    vote_id pk, holder_state(holder|non_holder|undisclosed),
                    balance_checked_at                      -- service role only
case_tallies        case_id, cohort, count, mean_probability, computed_at   -- public aggregate
settlements         case_id pk, outcome, observed_value, source, observed_at,
                    raw_payload_ref, reviewed_by, disputed_until
dockets / docket_items   date uq / docket_id, case_id, position

SOCIAL
comments            id, case_id, author_id, parent_id, body, status
reactions           user_id, subject_type, subject_id, kind; uq
follows             follower_id, subject_type(user|case|wallet), subject_id; uq

REPUTATION (append-only ledger; totals are derived)
reputation_events   id, user_id, kind(accuracy|argument), season_id, case_id, delta, formula_version
seasons / season_standings / badges / user_badges

TRUST AND OPS
reports, moderation_actions (append-only), notifications, notification_prefs,
share_links, jobs, provider_usage, ai_outputs(input_hash, model, prompt_version, text, checked)
```

Important constraints:
- `case_rules` becomes read-only in a trigger when the case opens.
- Small cohorts (under 10 voters) are not published, because a tally would reveal individuals.
- Reputation is a ledger so a voided case can be reversed.
- Votes are insert-only through a server function that checks the deadline.

## 9. Design identity (brief)

- **Signature gesture:** press, hold, *pop* to commit. It makes the name mean something.
- **Two-tone truth system:** "On-chain" is a solid chip with source and time; "Our read" is a dashed chip, tappable for the rule; "Opinion" carries an author. Never identified by color alone.
- **Dark ink base with flat, saturated color blocks** and one character per archetype. Avoid the neon-gradient, glass-card crypto look.
- **Court with no gavels or wood.** Two colored bubbles swelling against each other as arguments land.
- Expressive display type for claims, tabular numerals for data, reduced-motion support, no red/green-only meaning.

## 10. Data providers and architecture

### Why Solana
Retail social trading is concentrated there: Fomo, Axiom and Pump.fun all compete for it, and memecoins reached [$5.2B weekly volume](https://solanacompass.com/news/solana-memecoin-spot-volume-hits-52b-in-a-week-the-highest-reading-since-november-2025) in late August 2026. I did not find November figures. The counterpoint: it is also the noisiest chain. [About 79% of 8.98M Pump.fun tokens](https://www.kucoin.com/news/flash/solana-memecoin-frenzy-leaves-79-of-tokens-stopped-after-day-one) had no trades after day one. So the Docket uses a **minimum age and liquidity threshold**, and is curated.

### Providers

| Need | Choice | Verified today | Watch out |
|---|---|---|---|
| Wallet history, balances, webhooks | **Helius** | [Free 1M credits; Developer $49 / 10M; Business $499 / 100M](https://www.helius.dev/pricing.md). [History 10 credits per 100 transactions; Wallet API 100 per call; webhooks 1 per event](https://www.helius.dev/docs/billing/credits) | Enhanced Transactions is being replaced; build on Parsed Events |
| Wallet PnL, token market data | **Birdeye** | [Lite $39 / 2.5M CU; Premium $199 / 20M](https://data.birdeye.so/docs/guides/payment/pricing). [PnL summary 30 CU, details 40](https://docs.birdeye.so/docs/compute-unit-cost) | Plan access to PnL and display rights *[verify]* |
| Token risk flags | **GoPlus**, RugCheck as cross-check | Free GoPlus tier [listed at 150K CU/month](https://gopluslabs.io/security-api) | Solana coverage and RugCheck terms *[verify]* |
| Market cap, supply | **CoinGecko** later | [Basic and above carry a commercial license; Demo requires attribution](https://www.coingecko.com/en/api/pricing.md) | Budget it only when needed |
| **Avoid as a core dependency** | DexScreener | [Terms bar products primarily competing with it](https://docs.dexscreener.com/api/api-terms-and-conditions) and making the API available to third parties | Legal review first |

Settlement needs two independent readings. If they disagree beyond tolerance, a human reviews; if unresolved, the case is void.

### Cost of going viral *[estimate]*
One wallet scan ≈ 190 Birdeye CU (a summary plus four detail pages) and up to 500 Helius credits (5,000 transactions).

| Scans/month | Birdeye CU | Helius credits | Plans needed |
|---|---|---|---|
| 10,000 | 1.9M | 5M | $39 + $49 |
| 100,000 | 19M | 50M | $199 + $249 (Developer plus $5/M overage) |

Controls: cap history, cache 24 hours, queue, per-IP limits, a bot challenge and a hard daily spend ceiling with a friendly "we're popping" screen. Hosting, database, email and AI are extra, and quoted before Phase 3.

### Architecture

```text
Browser (mobile-first PWA)
   │
Next.js App Router ── public SSR pages, OG image routes, server actions
   │        │
   │        └── Route handlers: rate limit → validate (Zod) → domain service
   │
Domain modules:  court · settlement · wallet-pop · token-pop · reputation · social · moderation
   │                     │
Supabase                 └── ChainDataProvider interface
  Postgres + RLS                 ├ MockProvider (labeled DEMO)
  Auth                           ├ HeliusAdapter
  Realtime (tallies only)        ├ BirdeyeAdapter
  Queue + Cron                   └ GoPlusAdapter
   │
Workers: scan wallet · snapshot token · lock case · settle case · score jurors · notify
   │
AI gateway (server only): strict JSON facts in → text out → number checker → store
```

Choices:
- **One Next.js app with module boundaries.** No microservices.
- Tailwind, shadcn/ui as behavior primitives, heavily restyled. Lightweight Charts for price, small custom SVG for the rest.
- Every chain value is a `{ value, source, observedAt, status }` object. The UI component refuses to render one without a source, so fabricating data is structurally hard.
- Supabase Auth for email; wallet linking by signed nonce. We never request a transaction signature.
- **AI:** receives only stored facts, and any number in its output not found in the input fails the check and falls back to a template. User text is treated as untrusted (prompt injection). AI never chooses archetypes, outcomes, verdicts or "safe" labels. Arguments on both sides get equal summary length.
- Integrity: account age, linked-wallet age, device and timing signals; suspect votes are excluded from the headline but the exclusion count is shown.

## 11. Roadmap

Assumes one full-time engineer with AI help *[estimate]*. Double it for part-time.

| Stage | Time | Deliverable | Gate to continue |
|---|---|---|---|
| **0. Prove it, no product** | 2 weeks | Run a daily case by hand on Telegram/X with polls. Ask voters whether they hold. Post split and settlement. | 100+ distinct voters, and 25%+ of week-1 voters vote in week 2 |
| 1. Data spike | 1 week | 50 real wallets through providers, compared by hand | Facts right on 90%+, and scan cost within estimate |
| 2. Frontend MVP | 3 weeks | Seven pages, labeled demo data | 8 of 10 testers vote unprompted within 30 seconds |
| 3. Backend | 4 weeks | Auth, court, votes, reputation, moderation | Vote-integrity and RLS tests pass |
| 4. Solana live | 3 weeks | Scans, reports, automated settlement | 20 consecutive correct settlements |
| 5. Closed beta | 4 weeks | 200 to 500 users | Targets below |
| 6. AI and public launch | 3 weeks | Summaries, share push | |

Stage 0 and Stage 2 can overlap if you want momentum. That gets to public launch in **about 20 weeks**.

**North-star metric:** weekly jurors who vote on 3+ different days.

**Beta targets** *[estimate]*: D1 35%, D7 20%, D30 12%. Published benchmarks are weak and inconsistent: one table puts social apps at [40/18/12](https://uxcam.com/blog/mobile-app-retention-benchmarks/), while finance D30 is reported near [3%](https://www.blockchain-ads.com/post/app-retention-benchmarks).

**Stop or rethink if**, after two beta seasons, D30 is below 5%, or fewer than 1 in 20 voters ever writes an argument.

### Monetization, revised
Free for 12 months. Then, in order: **Pro** (calibration analytics, advanced reports), **season sponsorship** (no say over case selection, shown on the season only), and a **B2B sentiment feed** of split-verdict aggregates. I would drop sponsored cases permanently: disclosure does not help if the customer is paying to be judged.

## 12. Risks and how this fails

| # | Failure | Likelihood | Response |
|---|---|---|---|
| 1 | **Nobody argues without money or status at stake** | High | Stage 0 tests it. Founder-written opening arguments, labeled as staff. |
| 2 | **Wallet Pop spikes, then the graph goes flat** | High | Every card leads to a case. Judge success by votes, not scans. |
| 3 | **Empty room** | High | Three cases concentrate everyone. One market and language first. |
| 4 | Brigading, bots, multi-accounts | High | Blind vote, split verdict, integrity weighting. Cannot be eliminated. |
| 5 | Settlement error destroys trust | Medium | Frozen rules, two sources, 24-hour dispute window, public corrections |
| 6 | Projects manipulate the measured metric | Medium | Size thresholds, time-averaged metrics, right to void |
| 7 | Defamation or harassment | Medium | Claims only, named-person rule, evidence needed, takedown and reply rights |
| 8 | Regulation | Medium | See below |
| 9 | Fomo or Pump.fun copies it | Medium | Neutral brand and accumulated record |
| 10 | Market downturn empties the category | Medium | Fixed costs low. Cases about decay work in bear markets. |
| 11 | Provider price or terms change | Medium | Adapters, stored snapshots |
| 12 | Scope: this brief is several years of work for a small team | **Very high** | The scope list in section 7 |

**Regulation.** If you operate from or target Indonesia, [POJK 6/2026](https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/POJK-6-Tahun-2026-Perilaku-Penyampai-Informasi-Sektor-Jasa-Keuangan-Financial-Influencer.aspx) covers people who educate about, market or recommend financial products. [Reports](https://cointelegraph.com/news/indonesia-certification-rules-influencers-recommending-crypto?rand=6792) say those recommending digital assets need certification, and [OJK can have content taken down](https://finansial.bisnis.com/read/20260624/563/1982989/resmi-ojk-kini-punya-kuasa-take-down-konten-financial-influencer). Whether a debate platform or its users fall within it is a question for a lawyer, before public launch. Avoiding buy/sell verdicts and price targets helps but is not legal advice. Wallet-to-account links are also personal data in many places.

**Name.** A web search found no identical crypto mark, but that is not a trademark search, and marks containing "POP" do exist. Check the USPTO, DJKI, domain and handles before paying for branding.

---

## Next step

Done: own Git repository and the Release 1 frontend with labeled demo data. Next: data spike with real wallets (needs Helius and Birdeye keys), then Supabase accounts and votes.
