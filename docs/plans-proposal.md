# خطة الاشتراكات - اقتراح للمراجعة (نسخة 2)

**DRAFT - not approved, not published, no numbers live.** Revision 2, after the owner's feedback that
revision 1 was priced far too high.

## What the competition actually charges (checked live, 4 December 2026)

WordPress.com, from https://wordpress.com/pricing/ (fetched today). Prices per month, four columns are
monthly billing / annual / 2-year / 3-year:

| Plan | Monthly | Annual | 2-year | 3-year | Storage |
|---|---|---|---|---|---|
| Personal | US$ 9 | US$ 4 | US$ 3.25 | US$ 2.75 | 6 GB |
| Premium | US$ 18 | US$ 8 | US$ 6.50 | US$ 5.50 | 13 GB |
| Business | US$ 40 | US$ 25 | US$ 20 | US$ 17.50 | - |
| Commerce | US$ 70 | US$ 45 | US$ 36 | US$ 31.50 | - |

Wix, from https://www.wix.com/plans (fetched today): **Light = US$ 17/month**, 2 GB storage, free domain
for a year. Wix's higher tiers render their prices client-side and the numbers did not come through the
fetch, so this proposal only cites the Light tier rather than guessing the rest.

Exchange rate used: **US$ 1 = EGP 54.00** (exchangerate-api.com, updated 3 December 2026). So the numbers
we are competing with, in EGP per month:

- WordPress Personal, annual: **~216 EGP/month**
- WordPress Premium, annual: **~432 EGP/month**
- WordPress Business, annual: **~1,350 EGP/month**
- Wix Light: **~918 EGP/month**

The owner's instinct was right: revision 1 asked 349 EGP for 100MB when WordPress sells 6GB for ~216
EGP. That was not competitive, it was a different order of magnitude.

## The pricing principle, corrected

Revision 1 charged for storage. That is backwards: storage is the thing that costs us almost nothing,
and it is the thing the customer can compare in one glance against 6 GB at WordPress. Charging a lot for
the cheap thing and capping it low is the worst of both.

So: **give storage away generously, charge for support, sites and ad share.**

- Storage allowances go up a lot (100MB -> 250MB on Free, up to 15GB on Pro). The real ceiling is not
  bytes, it is Cloudflare Pages' 20,000 files per deployment, so the plan limits on files, not GB.
- Prices come down to sit **at or below** WordPress and Wix for equal or better value.
- The ad revenue share stays the upgrade lever, and the platform stays in the majority at every tier.

## Proposed tiers (revision 2)

| | Free - مجاني | Plus - بلس | Premium - بريميوم | Pro - برو |
|---|---|---|---|---|
| Price, monthly billing | 0 | 199 EGP | 349 EGP | 699 EGP |
| Price, annual (2 months free) | 0 | 1,990 EGP | 3,490 EGP | 6,990 EGP |
| Effective per month, annual | 0 | ~166 EGP | ~291 EGP | ~583 EGP |
| Sites included | 1 | 1 | 1 | 3 |
| Storage per site | 250 MB | 1 GB | 5 GB | 15 GB |
| Files per site | 2,000 | 5,000 | 10,000 | 20,000 |
| Our subdomain | yes | yes | yes | yes |
| Own custom domain | no | yes | yes | yes |
| Platform ads on the site | yes | yes | yes | optional |
| Owner's ad revenue share | 20% | 30% | 40% | 45% |
| Admin panel | yes | yes | yes | yes |
| Forms submissions / month | 100 | 1,000 | 10,000 | 50,000 |
| Store seller account | no | one | one | three |
| Support | docs only | email, 48h | email, 24h | priority, same day |

Where we land against the market:

- Our **Plus at ~166 EGP/month annual** is below WordPress Personal (~216) and gives a custom domain and
  an ad revenue share, which Personal does not.
- Our **Premium at ~291 EGP/month annual** is below WordPress Premium (~432) and far below Wix Light
  (~918).
- Our **Pro at ~583 EGP/month annual** is less than half of WordPress Business (~1,350) and includes
  three sites.
- **Free** stays a real product, not a teaser: 250MB and a working site, with our ads and a 20% share.
  It seeds the community projects and lets a student launch something.

## Ten names is still too many - keep four

His list: Free, Plus, Premium, Pro, برونزي, فضي, ذهبي, بلاتينيوم, ياقوتي, ماسي.

Recommendation: **four customer tiers**. The metal and gem names are retired, or kept only as annual
commitment badges (bronze = one year paid, silver = two, gold = three) on top of the same four feature
sets. Ten enforced tiers means ten support policies and a customer who cannot choose.

## Open questions for him

1. Approve four tiers, or say which metal/gem names must survive.
2. Approve these price points, or set a ceiling per tier.
3. Confirm the four ad-share numbers. He has only confirmed "the platform keeps the majority".
4. Is Free open to everyone, or invitation-only for the community projects?

## Sources

- https://wordpress.com/pricing/ - fetched 4 December 2026, prices as tabulated above.
- https://www.wix.com/plans - fetched 4 December 2026, Light US$ 17/month, 2 GB storage.
- https://open.er-api.com/v6/latest/USD - USD/EGP 54.002676, updated 3 December 2026.

Re-check all three before anything is published; prices and rates move.
