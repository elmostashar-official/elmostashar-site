# خطة الاشتراكات - اقتراح للمراجعة

**DRAFT - not approved, not published, no numbers live.** Everything here is a proposal for the owner
to accept, change or reject. Nothing on the site should show these prices or limits until he approves.

## The economic logic (short)

Static hosting on our stack costs almost nothing per site: storage and bandwidth at 20-100MB are
rounding errors, and Cloudflare's free tier carries it. So cost per site is **not** what we should
charge for. What is genuinely scarce is:

1. **Our attention** - support, review, fixing what a customer breaks. Every extra site costs us
   minutes, not megabytes.
2. **Ad inventory** - the revenue we earn depends on traffic and on how much of the ad share we keep.
3. **Trust surface** - each hosted site is a page under our name and a moderation risk.

That means: price on **support level, ad share and how many sites you run**, and meter **storage
strictly** because it is the one number we can enforce cheaply and it stops abuse (someone parking
500MB of video on a free plan).

## Ten names is too many - merge to four

His list: Free, Plus, Premium, Pro, برونزي, فضي, ذهبي, بلاتينيوم, ياقوتي, ماسي.

Ten tiers means ten sets of limits to enforce, ten support policies, and a customer who cannot decide.
Wix and WordPress both sell four to six plans for the same reason. Proposal:

| Tier | Arabic | Role |
|---|---|---|
| Free | مجاني | Try it, and the community projects that we host as a favour |
| Plus | بلس | The individual: one real site, own domain |
| Premium | بريميوم | The small business: more storage, bigger ad share, faster support |
| Pro | برو | Agencies and heavy users: several sites, top share, priority line |

The metal and gem names (برونزي، فضي، ذهبي، بلاتينيوم، ياقوتي، ماسي) are **retired** as customer
tiers. Two options if he wants to keep them:

- **Option A (recommended):** drop them. Cleaner story, fewer things to enforce.
- **Option B:** keep them as *annual commitment levels* (bronze = 12 months paid up front, silver = 24,
  etc.) - same four feature sets, different commitment and discount. Only worth it if we want long
  prepayments.

## Proposed tiers

Prices in EGP, per month, annual paid up front gets two months free. Payment by Vodafone Cash / InstaPay
as the store already works.

| | Free - مجاني | Plus - بلس | Premium - بريميوم | Pro - برو |
|---|---|---|---|---|
| Price / month | 0 | 149 EGP | 349 EGP | 749 EGP |
| Price / year | 0 | 1,490 EGP | 3,490 EGP | 7,490 EGP |
| Sites included | 1 | 1 | 1 | 3 |
| Storage per site | 20 MB | 50 MB | 100 MB | 100 MB |
| Our domain (subdomain) | yes | yes | yes | yes |
| Own custom domain | no | yes | yes | yes |
| Platform ads on the site | yes | yes | yes | optional |
| Owner's ad revenue share | 20% | 30% | 40% | 45% |
| Admin panel | yes | yes | yes | yes |
| Forms product - submissions / month | 50 | 500 | 5,000 | 20,000 |
| Store seller account | no | one | one | three |
| AI credits (the listen button, the AI page) | light | normal | high | highest |
| Support | docs only | email, 48h | email, 24h | priority, same day |
| Backup / restore | no | monthly | weekly | daily |

Notes on the columns:

- **Storage** is the hard meter: 20 / 50 / 100 MB, matching the 50MB target and 100MB ceiling. Over the
  limit we do not force an upgrade; we sell **add-on packs** (+50MB for 99 EGP/month). Overage packs are
  better than a bigger tier because they charge the person who actually costs us something.
- **Ad share** keeps the platform in the majority at every tier, per his rule: we keep 80 / 70 / 60 / 55.
  The share is the lever that makes upgrading feel worth it.
- **Pro can switch our ads off** on its own pages, because it pays the most and probably brings its own
  sponsors. We still keep the platform credit badge.
- **Free** exists to seed the community projects (اثرها, مدار, نوتيار) and to let a student try before
  paying. It is deliberately too small for a real business.

## Competitiveness

Wix and WordPress-style plans in Egypt sit roughly in the few-hundred-EGP-per-month band for a personal
plan and climb past 1,000 EGP for business tiers, usually without an Arabic-first admin, without a local
payment method, and without an ad revenue share back to the customer. Our pitch is not "cheaper than
Wix": it is **Arabic-first, paid in Vodafone Cash, and we share ad revenue with you**. That is the line
the pricing page should lead with.

**Before publishing:** competitor prices must be checked live, not quoted from memory. The comparison
above is a band, not a claim.

## What I need from him

1. Approve four tiers, or tell me which of the metal/gem names must survive.
2. Approve the price points, or give me a ceiling per tier.
3. Confirm the ad share numbers (he has only confirmed "platform keeps the majority" so far).
4. Confirm whether Free is open to everyone or invitation-only for the community projects.
