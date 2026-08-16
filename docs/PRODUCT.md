# Product — Artistrí

> The thesis, the MVP scope, and the guardrails. For the longer-form
> *what Artistrí is / isn't* and the anti-patterns we explicitly
> reject, see [`PRODUCT_DOCTRINE.md`](./PRODUCT_DOCTRINE.md).

## Thesis

The internet is being flooded with generic, AI-generated, algorithmically optimized content. There is more of it every day, and almost none of it has a person on the other end you can name.

Artistrí is built on the opposite assumption: **art that means something has a real maker, a real process, and a real story behind it.** Our job is to make that visible, beautifully.

We are not anti-AI. We are pro-authorship, pro-story, pro-process, pro-human signal. AI may show up in a creator's process — we simply ask that it be disclosed, and that the human author remains the author.

## What we are building

A premium, web-first discovery and commerce platform for human-authored art. The current product surface is:

- **The Channel** — a curated, gallery-style discovery surface that lets a serious browser scan many works fast and tap into any one for an immersive view. Not a feed; not a recommendation engine. See `PRODUCT_DOCTRINE.md` § Gallery over feed.
- **The Work Viewer** — a full-screen, focused view of a single work with its creator, story, snippet (for music), and explicit Save / Collect / dismiss controls.
- **Journey** — process and context attached to the work itself. Video, image+text, or text. Renders as a horizontal strip inside the Work Viewer; first-class content, not marketing footnote.
- **Save vs. Collect** — two distinct verbs.
  - **Save** is free, private, lightweight ("I want to remember this").
  - **Collect** is meaningful — uses credits in the future, supports the creator, may unlock full media ("I want to own / support / unlock this").
- **Credits (scaffolded)** — a top-bar chip and a wallet placeholder. Real charging lands in M7; today it's visible but inert so the mental model is legible.
- **Five launch content verticals** — Music, Visual Art, Physical Art, Food, Events.
- **Invite-only creators, curators, and venues.** Collectors can sign up; everything else flows through `/invite`.

## The core product object

```
Work + Maker + Story + Process + Optional Purchase
```

Every other surface (Channel discovery, Collection, creator profile, admin curation) exists to bring a person to a single Work — with its Journey — in the right state of mind.

## Why music and visual art (plus food + physical art + events) first

- Music and visual art produce the cleanest mental model of "the work" — a song, a painting, a record.
- Both have well-defined commerce vectors (digital album, signed print).
- Food, physical art, and events round out the launch palette because Lauren's curator network already maps to those scenes — and because they share the same "object + maker + story" mental model.
- Film, writing, design, fashion, and architecture remain `FutureContentVertical` entries — defined in code, held back from UI until the brand decides to promote them.

## Why curated discovery first, algorithm later

Algorithms surface the average. Curators surface the surprising. Until we have a meaningful catalogue and a meaningful audience, the highest-leverage thing the Channel can do is *hand-pick a small set of works the user is likely to feel something about*. We will introduce algorithmic surfaces only when we have enough behavior (via the `work_signals` table) to build something better than ranking-by-recency. Until then: curation is the product.

## What we are deliberately not building (yet)

- Public comments or a noisy social feed.
- A "for you" recommendation engine driven only by engagement metrics.
- Marketplace payouts beyond simple Stripe Connect.
- Video transcoding pipeline at scale (Cloudflare Stream handles the small slice we need).
- A consumer-facing native app (Phase 4 mobile is a *creator companion*, not a consumer app — see `ROADMAP.md`).
- Real credit charging — credits are scaffolded but free during private beta.
- Likes, followers, or any public engagement counters.

## Product guardrails

The short list. The longer-form versions of each, with their
surface consequences and the anti-patterns they explicitly reject,
live in [`PRODUCT_DOCTRINE.md`](./PRODUCT_DOCTRINE.md).

- **The work page is the product.** Every surface routes here.
- **Story is part of the work's meaning, not extra content.** Journey ships with the work.
- **Authorship, not anti-AI.** Disclosure beats prohibition.
- **Curation before algorithm.** Editorial signal beats engagement signal.
- **Save vs. Collect.** Two verbs, two tables. Save is free; Collect carries weight.
- **Commerce after connection.** Buy / Support / Download lives below the fold of a Work page.
- **Gallery over feed.** The Channel is a curated wall, not a doom-scroll.
- **Snap only when focused.** Vertical scroll-snap lives inside the Work Viewer; never on the Channel.
- **Suppression is intentional.** "Not interested" is an explicit menu, never a swipe gesture.
- **Premium means restraint.** Warm gallery materials, not a dashboard.
- **Selective, not exclusionary.** The door is open to any serious maker.
- **Rights and trust must be explicit from the beginning.**
