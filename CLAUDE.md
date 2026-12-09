# Budgeto — project memory

> Stop wondering where your paycheck went.
> Upload a PDF bank statement → AI finds your money leaks (forgotten subscriptions, recurring fees) → you cancel them and track the savings.

The full owner brief (method, rules, Kwop API, build order) is in `docs/BUILD-SPEC.md` (key redacted; the real key lives only in `.env.local` / Vercel as `KWOP_API`). Read it before changing the funnel. Rules there are **literal**: no prices on the landing page, value before price, paywall at the peak, checkout inside the page, honest copy, phones first.

## RESULT
**RESULT = "your leak report"** (short: "leak report").
- Main button everywhere: **"Find my leaks"** (+ arrow).
- Creating screen: "Scanning your statement…" → "Your leak report is ready."
- Paywall title: **"Your leak report is ready."** Personal line: "We found {n} recurring charges in {bank or 'your statement'} — {first leak} is just one of them."
- Unlock button: **"See my full leak report"**.
- Notifications/emails: "Your leak report is ready", "New leak spotted".

## Step 0 — what already converts (market study, Nov 2026)
YNAB and Copilot are budgeting apps that connect to bank accounts; neither scans a PDF statement nor is built around "find the forgotten subscription". **Copilot kept for price reference only; Rocket Money replaces it as the job-match competitor** (its core hook is finding and cancelling subscriptions).

| | YNAB | Copilot Money | Rocket Money |
|---|---|---|---|
| Hero headline | "Stop living paycheck to paycheck" style: a method promise ("give every dollar a job") | "The smartest way to track your money" — design-led, product screenshot | "Take control of your financial life" — subscriptions + savings |
| Sections (order) | Hero → method (4 rules) → testimonials → features → education/workshops → pricing → FAQ | Hero → app screenshots per feature (budgets, categories, investments) → reviews/press → pricing → FAQ | Hero → "cancel subscriptions" → budgets → bill negotiation → credit score → reviews → CTA |
| Button words | "Start your free trial" | "Download" / "Start free trial" | "Get started" / app-store badges |
| Sign-up | Email (+ Google/Apple), no card | App Store / web, card for trial | Email or Google, then bank link (Plaid) |
| Steps to first result | Sign up → link bank or manual accounts → assign dollars (minutes–days) | Download → card trial → link bank → categories fill in | Sign up → link bank via Plaid → subscriptions list appears |
| Paywall | Trial ends after 34 days | Before use (trial needs card) | After first subscription list: "Premium" upsell to cancel for you |
| Plans | $14.99/mo or $109/yr, 34-day trial | $13/mo or $95/yr, 30-day trial | Free + Premium "pay what you want" ~$6–$14/mo; Premium+ ~$15/mo |

**Model picked: Rocket Money** (structure and flow: value = the list of your subscriptions, then upsell), with Kwop rules on top: no bank link needed (PDF upload, zero manual entry, no Plaid), result in seconds on the landing page, paywall over their own blurred report, no prices on the landing page. Nothing copied (brand, text, images, code).

Our edge to say on the page: no bank login required, works with the PDF you already have, 5 seconds instead of a weekend of setup.

## Step 0b — Blueprint

### Funnel: TRY FIRST (and why)
The upload IS the product: a PDF can be analysed with no account in ~5–15 s. Every competitor asks for a bank login first; Budgeto shows the money first.

### Hero (first 10 seconds)
- Dark hero, dot grid, soft lime glow. Mono label `[ AI STATEMENT SCAN ]`.
- Title (≤ 8 words): **"Find the subscriptions you forgot you pay."** second line in gradient: "In 5 seconds."
- Sub: "Drop your bank statement PDF. Budgeto's AI flags **recurring charges** and **hidden fees** — no bank login."
- **Drop zone** (big, dashed, lime on hover): "Drop your statement PDF" / "or tap to choose a file" (on phones `accept="application/pdf,image/*"` so camera/photos also work). Under it: **"Try a sample statement →"** (one tap, a real bundled sample PDF processed by the same real engine).
- Fact line (mono): "Free to try · No bank login · No card · Ready in seconds".
- Privacy line: "Your file is read once, never sold. Delete it anytime."

### Funnel screens (in place, never leaving the page)
1. **Scanning** (≥ 3 s, real Gemini call): the statement page in a scan frame with a lime line sweeping down, transaction rows lighting up, a progress ring 0→99 %. Steps tick: "Reading your statement" → "Finding transactions" → "Spotting recurring charges" → "Checking for hidden fees" → "Adding up your leaks". Hold at 99 % until done. Fail → retry once → "We couldn't read this file. Try again" (+ try sample).
2. **Teaser / RESULT locked**: "Your leak report is ready." with success tick.
   - CLEAR: the file name + bank/period, transactions count, and **leak #1** (merchant, amount, cadence, why it's flagged).
   - BLURRED: the big total **"$___ / month in leaks"** (+ yearly), leaks #2…n, category breakdown, the hidden-fee list.
   - Button: **"See my full leak report"**.
3. **Sign-up sheet** (no account): title **"Save your leak report"**, "Continue with Google", or email + password.
4. **Paywall sheet** right away over the blurred report: "Your leak report is ready." + personal line.
5. **Checkout sheet** inside the page (Whop embed via Kwop).
6. **Unlock film** (3 scenes) → report unblurs in place.

### Plans (filled after the owner picks prices — see "Plans & quotas")
Units: statement scans a month, leaks tracked, months of history, exports, comparisons over time.

### Magic moment on the landing page
The live product itself (try-first drop zone) + under it a device frame showing a finished leak report with a phone notification "Budgeto · Leak found: Hulu $17.99/mo — not used in 94 days" (example values, labelled as an example).

### Visual direction (trust and precision)
- Ink `#0A0B0A` text / near-black backgrounds `#060606`; paper `#FAFAFA` light sections; white cards `#FFFFFF`.
- Brand/accent **lime `#C8FF3D`** (buttons, scan line, focus) — on light backgrounds lime is used as a fill with ink text, never as text.
- Gains green `#16A34A` (light) / `#4ADE80` (dark); losses red `#E11D48` (light) / `#FB7185` (dark).
- Greys: `#71717A` muted, borders `rgba(10,11,10,.08)` light / `rgba(255,255,255,.09)` dark.
- Fonts: **Inter** (UI, titles, -0.04em on big titles) + **JetBrains Mono** (every amount, tabular figures, labels in `[ BRACKETS ]`).
- Signature elements: (1) **the scan frame** — a statement page with a sweeping lime scan line and rows lighting up; (2) **the leak meter** — a big tabular counter "$214.37 / mo" that counts up, with a red down-arrow; (3) **ledger rows** — merchant · dotted leader · amount, with a recurring "↻ monthly" chip and a "last used" dot.

## Plans & quotas (owner answered "keep" — plans read live from Kwop, never hardcoded)
Tier = rank by price of Kwop's plans (`lib/quotas.ts`). Counted on the server per 30-day billing period.
| Tier | Kwop plan today | Scans / period | History | Hidden Fee Hunter | Goal tracker | Faceless Export | Compare over time | Custom rules |
|---|---|---|---|---|---|---|---|---|
| 0 free | — | 3 / day (device + IP + account), report locked | — | — | — | — | — | — |
| 1 | Starter $5/mo ($48/yr) | 10 | 3 months | locked ("Unlock with Pro") | yes | locked | locked | locked |
| 2 ★ | Pro $9/mo ($86/yr) — Most popular | 30 | 12 months | yes | yes | yes | locked | locked |
| 3 | Power $19/mo ($182/yr) | 100 | 36 months | yes | yes | yes | yes | yes |

## GROWTH build (Kwop Pro, Nov 18) — the growth machine
Full brief: `docs/GROWTH-SPEC.md` (key redacted). Its rules **replace** older rules on the same topics; the 13 method rules (no price on the landing page, one action "Find my leaks", value before price, one-tap sign-up, aha = watching the scan, paywall at the peak, price per day, checkout in the page, 3 climbing plans, phones first, everything real, zero dead ends, honest) still hold literally. Go-to-market plan: `GROWTH.md` (formats, creators, hooks, RPM rules, 30 days).

### Growth blueprint (made for Budgeto)
- **Interactive hero visual**: the hero stays the live drop zone (the product itself); right under the VSL, the **leak simulator** (`components/landing/calculator.tsx`): tap subscriptions you pay, the leak meter counts up, prices editable. Same component = the free tool `/tools/subscription-calculator`.
- **Story told by the scroll** (`components/landing/story.tsx`): sticky iPhone on computers whose screen changes through 4 steps (bank Statements → scan → leak report → notifications); on phones each step has its own phone under it.
- **Share**: every full result → `/s/<id>?i=<invite code>` (branded next/og image `app/s/[id]/opengraph-image.tsx`, totals only). Locked reports can't be shared (would leak the total).
- **Invites** (`/i/<code>` → cookie `bdg_inv` 30 d → landing banner): friend signs up → **+3 scans each**; friend pays → inviter **+10 scans** (`lib/growth.ts#REWARD`, table `rewards`, used only after the normal limit, `profiles.bonus_used`). Shown in Account → Invite friends, on the dashboard and right under the first result.
- **Creator program**: `/creators` (public, footer "Creators: get paid to post"), pay from `CREATOR_RATE` / `CREATOR_CAP` (default $1 / 1,000 views, $100 / video), form → `creator_applications` (3/day/IP, service role only). Creator links `?ref=<code>` → cookie `bdg_ref` → `profiles.source.ref`.
- **/admin** (only `OWNER_EMAIL`, everyone else 404, checked on the server): Numbers (7/30 days, from `events` + tables, test accounts `@budgeto-test.dev` left out), Creators (status new → accepted → active → stopped, code, sign-ups/payers per code, "Copy the welcome message", Monday payout table), Scripts, Messages (`lib/growth-content.ts`), Feedback (cancel reasons).
- **SEO**: `/for/<audience>` ×8 and `/vs/<competitor>` ×3 (`lib/pages-content.ts`, each with the live drop zone or the main button), `/tools/subscription-calculator`; JSON-LD SoftwareApplication + FAQPage; all in sitemap.xml.
- **Keep the people who came**: first ✕ on the paywall → one honest yearly offer (`/api/offer`, `profiles.offer_until` = real 30-min window, once per account; copy says the yearly price is always in the plans); second ✕ → locked report + sticky bar. Cancel → "why?" (4 one-tap reasons, `cancel_feedback`) → one answer → "Cancel anyway" one tap away. "What's new" card on the dashboard (`components/app/growth.tsx#NEWS`).
- **Emails** (`lib/email.ts`, Resend free plan): welcome with their result, "Your leak report is waiting" (after a paywall view, first within a day then after 24 h — the daily cron can't hit exactly 1 h), win-back 7 days after a cancel, weekly recap on Mondays. One Vercel cron a day (`vercel.json` → `/api/cron/daily`, `Authorization: Bearer $CRON_SECRET`). Each email once (`email_log`), one-click unsubscribe (`/api/unsubscribe`, HMAC). **No `RESEND_API_KEY` = skipped silently.** Resend needs a verified domain for `RESEND_FROM` to email anyone but the account owner.
- **Events to Kwop**: share, invite_sent, invite_signup, creator_apply, offer_view, offer_paid, cancel_reason (+ the earlier ones). `events` table keeps paywall views / payments (amount from the checkout opened for that ref) for /admin.
- Users can only update `name, answers, goal_*` on their profile (column grants): rewards, offer window and invite fields are server-only.

### Growth audit (Nov 18) — gaps found → fixed
- [x] GROWTH.md with web research (TikTok blocks the build machine: view counts marked as "not shown", owner checks on phone)
- [x] /creators + applications table + rate limit · [x] /admin owner-only with 4 tabs (+ Feedback)
- [x] ?ref= creator credit · [x] invite links + rewards counted on the server · [x] Share button carries the invite code
- [x] /for ×8, /vs ×3, /tools mini tool, JSON-LD, sitemap
- [x] yearly offer on first ✕ (real window, once) · [x] cancel reasons + one answer · [x] What's new
- [x] emails + daily cron + unsubscribe (live once `RESEND_API_KEY` + a verified sender domain exist)
- [x] interactive simulator + scroll story on the landing page · [x] footer links (creators, for, vs, tool)
- [x] e2e: funnel + offer sheet; invite friend path + creators form + /admin 404 (`tests/e2e.spec.ts`)
- [x] **LIVE (Nov 18)** at https://budgetoo-nine.vercel.app (commit 5167b50): live e2e green phone + computer (funnel + offer, invite path, creators form, /admin 404), cron registered (15:17 UTC daily), Vercel env `OWNER_EMAIL`, `CREATOR_RATE=1`, `CREATOR_CAP=100`, `CRON_SECRET` set by API; Kwop connect → "Connected to Kwop." Migration `20261118000000_growth.sql` applied to the live project (RLS on all 10 tables).
- [ ] Owner: Resend key + sender domain (asked) → add `RESEND_API_KEY` + `RESEND_FROM` in Vercel · [ ] owner: record VSL.md voice → `public/vsl.mp4`

## Rule 3b — "To make it yours" (Kwop upgrade, Dec 9)
Brief re-sent with one new rule (3b, now in `docs/GROWTH-SPEC.md`); everything else was already live. Gap found: `profiles.answers` existed but nothing asked anything → fixed:
- **Right after the first try** (try first), before the locked report, Kwop-style quiz (`components/funnel/quiz.tsx`: question types itself 18 ms/letter + caret, square ticks, answer line opens like a drawer, thin progress bar, "← Previous question", auto-next 1.3 s, Skip):
  1. "What would you do with the money you keep?" → An emergency fund / Paying off a credit card / A trip or something big / More room at the end of the month (asked once per person).
  2. "Do you still use {leak #1}?" → Yes, every week / Sometimes / Hardly ever / I forgot I had it (asked per merchant; skipped for bank fees).
- **After paying** (first full report in the scanner): "How much do you want to keep each month?" $25 / $50 / $100 / $200 → sets the savings goal (`/api/goal`); each option's line names the leaks that reach it.
- **What each answer changes**: goal → "[ For your goal · … ]" banner on the locked report (leak #1 × 12 toward the goal) and the full report (all leaks a year); use → verdict chip on that leak ("Keep it: you use it" / "Worth a look" / "Cancel candidate") and, for hardly/forgot, "How to stop it" shown in clear on the locked report; target → "To keep $X a month: cancel A, B and C" in the banner + goal tracker. Paywall quotes the goal: "[ For your goal: paying off a card ]".
- Storage: `lib/answers.ts` (zod schema, shared) → localStorage `bdg_answers` at once, `/api/answers` merges into `profiles.answers` when signed in, pushed again right after sign-up / Google (`auth-form.tsx`, `auth/done`). Accounts created before `QUIZ_SINCE` (2026-12-09) skip the quiz (existing users skip the new onboarding); their reports still show saved answers if any.
- e2e covers it (goal + "I forgot I had it" → banner, verdict, paywall quote; friend path uses Skip).
- **LIVE (Dec 9)**: deployed with `npx vercel --prod` from the session branch `claude/kwop-upgrade-gund9t` (head of that branch; the production branch `claude/budgeto-kwop-build-rrbe8d` was NOT pushed this session: merge this branch into it before the next Git deploy, or the next push there would ship code without rule 3b). Live e2e green phone + computer; Kwop connect with url + folder → "Connected to Kwop.". `.env.local` must be moved out of the folder during a CLI deploy (it holds local-only values like FREE_TRIES_PER_DAY=1000).
- **Supabase was paused (Dec 9)**: free-plan project went INACTIVE (live scans failed "We couldn't save your report"); restored by API (`POST /v1/projects/{ref}/restore`), data intact (75 accounts, all `@budgeto-test.dev`; 82 reports). Cause: the daily cron returned before any DB call when `RESEND_API_KEY` is missing → now does one tiny `profiles` read first (keep-alive).

## Architecture (what lives where)
- `lib/ai.ts` — the only AI entry point (Gemini `GEMINI_MODEL`, default `gemini-flash-latest`); falls back to the PDF text parser (`lib/pdf.ts` + `lib/engine.ts#parseStatementText`) for text PDFs when no key. Leak detection is deterministic in `lib/engine.ts#analyze` for both.
- The uploaded file is **never stored**; only `reports.result` (jsonb).
- Locked viewers get `lib/redact.ts#lock` (leak #1 only, never totals) — blur cannot be bypassed in the browser.
- `lib/kwop.ts` — plans (60 s cache), `getPlan(email)` (60 s cache, `fresh` after payment), checkout/confirm/cancel/event/connect.
- `lib/viewer.ts#getViewer` — user + plan + tier + limits, checked on the server for every paid feature.
- `proxy.ts` — Supabase session refresh, redirects (logged-in `/` → `/dashboard`, app pages need login), cookies `kwop_k` / `bdg_plan` / `bdg_src` (30 d), device id `bdg_dev`.
- Funnel UI: `components/funnel/{scanner,report,unlock,auth-form}.tsx`. Landing: `app/page.tsx` + `components/landing/*`. App: `app/(app)/*` + `components/app/*`.
- Sample statement for "Try a sample": `public/sample-statement.pdf` (regenerate with `node scripts/make-sample.mjs`; it is labelled as an example).
- Lint: `react-hooks/set-state-in-effect` is a warning on purpose (hydration-safe mount state).

## Status / to do
- [x] Steps 0–4, 6–9b code: build + lint clean (warnings only), e2e `tests/e2e.spec.ts` green 3× phone + 3× computer on the production build.
- [x] Verified locally on a real Supabase stack (Docker: `dockerd &` then `npx supabase start -x studio,imgproxy,edge-runtime,logflare,vector,supavisor,realtime,storage-api,postgres-meta`), real Kwop plans and a real Whop checkout created by Kwop.
- [x] Security pass: RLS (another user's rows unreadable / undeletable / unwritable), paid routes checked with getPlan() on the server, no KWOP_API / service key in `.next/static`, zod/regex validation on API routes, error.tsx + not-found.tsx.
- [x] Supabase project live (session 2, Nov 10): existing empty project `kerwcmgziheadbdmczew` (eu-north-1, "antonmaria399-web's Project") used instead of creating a new one; migration applied, RLS on all 5 tables, scan → locked report verified against it. Its host is allowed in the curly-lamp environment. New Supabase + Vercel tokens saved as network secrets and working.
- [x] Vercel: project **budgetoo** (team bufgeto, `prj_443G5HafVUqKOal5xosODNwF8eNB`), Git-linked to this repo, production branch `claude/budgeto-kwop-build-rrbe8d` (push = deploy). URL https://budgetoo-nine.vercel.app. Owner added `KWOP_API` (sensitive) in the Vercel UI; all other env vars set by API. Ids + `KWOP_CONNECT_SECRET` in gitignored `.env.production.local`.
- Kwop connect: `POST /api/kwop/connect` with `Authorization: Bearer $KWOP_CONNECT_SECRET` (server-side, so KWOP_API never leaves Vercel). `scripts/deploy.sh` is superseded by this flow.
- [x] Owner said yes: Supabase email confirmation off (`mailer_autoconfirm`), min password 8, site URL + redirect list set to the Vercel URL.
- [x] **ONLINE (Nov 10): https://budgetoo-nine.vercel.app** — live e2e green on phone + computer (real Kwop plans Starter $5 / Pro $9 / Power $19, real Whop checkout sheet). Kwop connect answered `ok` ("Connected to Kwop."); https://kwop.io/budgeto/app redirects to the app. No KWOP_API / service key in the public JS. KWOP_API on Vercel was pasted with a `/plans` suffix: `lib/kwop.ts` keeps only `https://kwop.io/api/v2/app/<key>`. Shape-only check: `POST /api/kwop/connect` with `x-connect-secret` + `x-check: 1`.
- Live test accounts: `e2e+…@budgeto-test.dev` (created by the e2e run). The extra Vercel project `budgeto` (a broken duplicate built on every push, budgeto-eight-rho.vercel.app) was deleted on Nov 10; only `budgetoo` remains.
- [x] **SEO / indexing (Nov 10)**: `lib/seo.ts` = one list of private paths (X-Robots-Tag noindex from `proxy.ts`, out of the sitemap); `app/sitemap.ts` is built from the `app/` page files (a new public page lands in it by itself); `app/robots.ts`; canonical on `/`, `/privacy`, `/terms`; other production hosts 301 to `NEXT_PUBLIC_SITE_URL`. IndexNow key `public/c7f91256286ab9d6a23b947eadb23e3d.txt`, `npm run indexnow` (in the cloud sandbox: `NODE_USE_ENV_PROXY=1`), `npm run deploy` = `vercel --prod` + IndexNow, `.github/workflows/indexnow.yml` on each push to the production branch (waits until `/api/version` serves that commit, then pings; Vercel sends no GitHub deployment events here). Deploy from the cloud: `.vercel/project.json` (orgId `team_htePfj0Dfe7lyOYyDzi7QTml`) then `npx vercel --prod --yes --token dummytoken0000` (proxy injects the real token).
- [x] **Gemini key (Nov 10)**: owner added `GEMINI_API_KEY` (Production, secret) in the Vercel UI. `gemini-flash-latest` answers 404 for this key, so `lib/ai.ts` lists the key's stable Flash/Flash-Lite models (newest first), keeps thinking low, retries busy (503) models in rounds (photos: 48 s budget; text PDFs: parsed instantly first, Gemini gets one quick 9 s try, else the parser result is used). Live photo scan verified: 36 txns, 13 leaks, 16 s. Owner enabled billing (prepaid credit, "Livello 1") on the same day: photo scan then passed first try, no 503s.
- [x] **Whop (Nov 10)**: business renamed "paradise" → "Budgeto". Whop support (Brady, ref esc_939oJdyRZcd3QW7T) set the custom 5% buyer fee to 0%: checkout total = plan price; paywall line back to "$X due today". Checkout embed gets `buyerEmail` + `lockBuyerEmail` (from `/api/checkout` → `email`). `<html translate="no">` because browser auto-translate crashed React. First real payment (owner, Starter, Google sign-in) unlocked the report; owner then cancelled → Kwop returned free immediately (Kwop answers status "free", no until; FAQ/terms/cancel copy now say "not charged again" instead of "keep access until period end"; `getPlan` honors a future `until` on a cancelled plan if Kwop ever returns one).
- [x] **Search engines (Nov 10)**: Google Search Console URL-prefix property `https://budgetoo-nine.vercel.app/` verified by the HTML tag in `app/layout.tsx` (`metadata.verification.google` — never remove it); sitemap.xml submitted. Bing Webmaster Tools: site + sitemap imported from GSC. URL-inspection "Request indexing" skipped (owner on a phone). Nov 13 check: Google and Bing both index `/` and `/privacy` (with the B favicon on Google); `/terms` not yet (low priority, re-sent by IndexNow on every deploy). If /terms is still missing in ~1 week, read the GSC "Page indexing" report. Nov 18 re-check: all live checks pass (200 https, http→308, sitemap 3 URLs, robots, noindex on private paths, per-page title/description/canonical), IndexNow 200, workflow runs green; owner asked to "Request indexing" for /terms.
- [x] **Sample never costs a free try (Nov 10)**: `/api/scan` reads the form first; `sample=1` skips the 3/day free limit and the `tries` insert, uses the text parser only (`scanStatement(..., { textOnly: true })`, no Gemini), capped at 20 sample reports/day/device. Marketing videos are made with a CDP screencast of the live site (390×844 @2x) + ffmpeg drawtext captions; output in gitignored `videos/`.
- [x] **Kwop funnel hygiene (Nov 11)**: `components/kwop-flow.tsx` loads kwop.io/flow.js only when `navigator.webdriver` is false, so e2e/screenshot/video scripts no longer count as visitors. Checkouts made by tests (`@budgeto-test.dev`) still appear in Kwop payments as "Not paid"; numbers before Nov 11 are inflated by tests. Kwop tip "show plans higher on the page" is ignored on purpose (spec rule: no prices on the landing page).
- [x] **Guarantee + statement name (Nov 11, owner approved)**: `lib/brand.ts` = `SUPPORT_EMAIL` budgetohelp@outlook.com (owner's Outlook), `REFUND_DAYS` 7, `STATEMENT_NAME` WHOP*BUDGETO (Whop custom descriptor set by owner). Shown on the paywall (green guarantee box under the CTA, statement line under the Whop chips), checkout sheet footer, paywall FAQ, landing FAQ, /terms. Refunds are done by the owner in Whop → Pagamenti. Apple Pay is ON in Whop payment methods but not in the embedded checkout: domain verification for budgetoo-nine.vercel.app asked to Kwop (owner email to Kamil).
- [x] **Google sign-in (Nov 10)**: Google Cloud project `budget-514320`, OAuth client "Client web 1" (redirect `https://kerwcmgziheadbdmczew.supabase.co/auth/v1/callback`), branding (home/privacy/terms, domain budgetoo-nine.vercel.app), app **published (In production)**. Supabase `external_google_*` set by API; Vercel `NEXT_PUBLIC_GOOGLE_ENABLED=1`. Live: "Continue with Google" opens Google sign-in. Google shows "continue to kerwcmgziheadbdmczew.supabase.co" (a Supabase custom domain, paid, would show the Budgeto domain).
- [x] Production branch fast-forwarded to this work (Nov 10); keep pushing to both `claude/budgeto-kwop-build-rrbe8d` (deploys) and the session branch.

## Local testing
- `.env.local`: local Supabase keys, `FREE_TRIES_PER_DAY=1000`, `DEV_PAID=email:planId,…` (fakes a paid plan, ignored in production). Test users power@ / starter@budgeto-test.dev, password `Leaks-are-bad-2026`.
- Behind the sandbox proxy, run Node with `NODE_USE_ENV_PROXY=1 NO_PROXY="localhost,127.0.0.1,$NO_PROXY"` so server fetches to Kwop work.
- Screens: `node scripts/slices.mjs / home 390 844`, `node scripts/funnel-shots.mjs 390 844`, `node scripts/app-shots.mjs power@budgeto-test.dev 390 844 [scans]`.
- E2E: `WHOP_STUB=1 npx playwright test --repeat-each=3` (stub only because cdn.whop.com is blocked in the sandbox).

## Kwop API (server only, `lib/kwop.ts`)
`KWOP_API` env var. GET plans · POST /checkout · POST /confirm · GET /plan?email · POST /cancel · POST /event · POST /connect. See `docs/BUILD-SPEC.md` §8. Never hardcode a price or plan id. Kwop tracked link `?k=` → cookie `kwop_k` (30 d) → `profiles.kwop_k` → sent as `k` on checkout.

## Verification loop
After every feature: run, screenshots 390×844 and 1440×900 via `scripts/shot.mjs`, look at them, zero console errors, fix ×3, commit. E2E: `tests/e2e.spec.ts` (landing → sample scan → locked → sign-up → paywall → checkout sheet opens → close → account).

## Environment notes (cloud build)
- Built in a Claude Code cloud session; browser logins replaced by tokens (Supabase access token, Vercel token).
