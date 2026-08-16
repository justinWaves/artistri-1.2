# Artistrí — Product Doctrine

> What Artistrí is, what it isn't, and how that shapes every product
> decision. Pair with `docs/PRODUCT_ARCHITECTURE.md`.

## What Artistrí is

Artistrí is a **relationship layer for serious culture.**

It is the place where:

- Creators publish work *with* its story (Journey).
- Collectors build a real cultural library — not a list of likes.
- Curators shape taste, scenes, and discovery — DJs, magazines,
  critics, gallerists, label heads, scene builders. They are the
  human signal layer, not a recommendation algorithm.
- Venues host the offline counterpart — rooms with taste.
- Fans support directly through credits and intentional ownership.

The product is **commerce, library, narrative, and venue** in one
warm surface.

## What Artistrí is not

### Artistrí is not just a feed

A feed implies infinite scroll, recency bias, engagement
optimization. Artistrí surfaces work as **objects** worth returning
to, not as moments worth swiping past.

### Artistrí is not just a store

Stores reduce work to SKUs, prices, and conversion funnels.
Artistrí treats work as **culture**: the maker, the process, the
context, and the artifact ship together.

### Artistrí is not a streaming clone

Streaming reduces music (and increasingly video, books, art) to
plays — passive consumption optimized for catalog scale and
margins. Artistrí makes saving, owning, and supporting feel **more
meaningful**, not less.

### Artistrí is not a social network

Social networks reward volume, virality, and parasocial loops.
Artistrí is comfortable being smaller, slower, and more
deliberate. There are no like counts, no follower counts shown
publicly, no algorithm-promoted virality.

### Artistrí is not a creator-economy hustle platform

We do not say "monetize", "10x your audience", or "unlock revenue
streams". We say collected, supported, released, archived. Money
is a downstream consequence of relationship, not the upstream
motivator.

### Artistrí is not Web3

No mints, no wallets, no NFT lockups, no token gates. "Drops" is
allowed only when it means a curated release, not a token sale.

## What this means in practice

### Story and process are part of the product

A release without its Journey is incomplete. Creators who don't
share process are still welcome — but the platform treats process
as first-class content, not as a marketing footnote.

### Commerce comes after connection

Buying, supporting, owning, downloading — all of these are surfaced
*after* the user has had a chance to feel the work and read the
story. We do not lead with checkout.

### Curation protects signal

Creator accounts are reviewed (lightweight, not gatekept). Featured
collections are editorial, not algorithmic. The featured / discover
surfaces have human curatorial input visible in the UI.

### Saves should feel collectible, not disposable

A "save" places a work in the user's **Collector library**, which
is treated as a real cultural shelf — bookshelf, listening room,
print archive — with its own design language. Not a generic
"bookmarks" page.

### Selection is welcoming, not exclusionary

"Selective" means we protect signal. It does not mean we
gate on follower count, prestige, or aesthetic conformity. Any
serious maker — emerging or established, established style or
not — should be able to apply, be seen, and be respected.

### Premium does not mean expensive

Premium is the brand quality (warm gallery, soft grain, large
radius, slow motion). It is not a price tier. Free use of
Artistrí is welcome and respected.

## How doctrine shapes the surface


| Doctrine                  | Surface consequence                                          |
| ------------------------- | ------------------------------------------------------------ |
| Story creates value       | Every Work has a Journey shelf, even if empty                |
| Saves are acquisitions    | Library uses object-grid layout, not feed cards              |
| Commerce after connection | Buy / Support / Download lives below the fold of a Work page |
| Curation protects signal  | "Featured" surfaces show curator credit                      |
| Slow over fast            | No infinite scroll on Discover; deliberate pagination        |
| Gallery over feed         | The Channel browse state is a curated 2-column gallery / masonry grid — scan many works, not full-screen swipe |
| Snap only when focused    | Vertical scroll-snap lives **only inside the Work Viewer**, never on the Channel gallery itself |
| Suppression is intentional | "Not interested" sits behind an explicit `…` menu, never a swipe gesture — destructive preference data should not be accidental |
| Save vs. Collect          | Save is a free private bookmark; Collect uses credits, unlocks media, and supports the creator. Two distinct verbs, two distinct tables |
| Warm over neutral         | Default backgrounds are paper / canvas, never pure white     |
| Cinematic over SaaS       | Dark mode is ink + ember + forest, never a purple gradient   |
| Editorial over social     | Public profile pages don't show like / follower counts       |
| Small surface, deliberate | Launch ships 5 content verticals (Music, Visual Art, Physical Art, Food, Events). Film + Writing wait as `FutureContentVertical` |


## Anti-patterns we explicitly reject

- "For you" auto-generated feeds with no human input
- Like buttons with public counts on works
- Public follower counts on profiles
- Streak / gamification mechanics
- Notification badges designed to pull attention
- "Trending now" sections sorted by velocity
- Comments on work with no moderation model
- Tagging a creator's work to drive discovery (creator opts in or it doesn't happen)
- Email digests of "popular work this week"
- Push notifications for activity (only for releases / Journey updates the user opted into)
- TikTok-style full-screen scroll-snap on the discovery surface (snap belongs *inside* a focused work, not on the gallery)
- Hidden destructive gestures (e.g. swipe-right == "not interested") that conflict with platform muscle memory

## When in doubt

Ask: **"Does this make a serious maker feel respected, and a
serious collector feel like they're building a real library?"**

If yes, ship it. If no, redesign it.